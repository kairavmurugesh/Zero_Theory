"""Pneumothorax urgency scoring for Triax."""

from typing import Mapping


WARNING_THRESHOLD = 0.35
CRITICAL_THRESHOLD = 0.75


def _clamp(value: float) -> float:
    return max(0.0, min(float(value), 1.0))


def score_predictions(model_scores: Mapping[str, float]) -> dict:
    """Convert a Pneumothorax model score into queue priority."""

    confidence = _clamp(model_scores.get("Pneumothorax", 0.0))

    if confidence < WARNING_THRESHOLD:
        urgency_score = 39.0 * (confidence / WARNING_THRESHOLD)
        priority_tier = "LOW"
        top_finding = "No prioritized finding"
        ai_summary = (
            "No supported critical finding exceeded the prioritization "
            "threshold. Retained in the routine review queue."
        )
    else:
        evidence = (
            (confidence - WARNING_THRESHOLD)
            / (1.0 - WARNING_THRESHOLD)
        )

        urgency_score = 40.0 + 60.0 * evidence**0.8
        top_finding = "Pneumothorax"

        if (
            confidence >= CRITICAL_THRESHOLD
            and urgency_score >= 75.0
        ):
            priority_tier = "CRITICAL"
            ai_summary = (
                f"Pneumothorax flagged ({confidence:.0%} model score). "
                "Prioritized for immediate radiologist review."
            )
        else:
            priority_tier = "MEDIUM"
            ai_summary = (
                f"Potential Pneumothorax flagged "
                f"({confidence:.0%} model score). "
                "Prioritized for earlier radiologist review."
            )

    return {
        "top_finding": top_finding,
        "confidence": round(confidence, 4),
        "urgency_score": round(urgency_score, 1),
        "priority_tier": priority_tier,
        "ai_summary": ai_summary,
    }