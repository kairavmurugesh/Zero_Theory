"""Urgency scoring for Triax chest X-ray queue prioritization."""

from dataclasses import dataclass
from typing import Mapping


@dataclass(frozen=True)
class FindingPolicy:
    warning_threshold: float
    critical_threshold: float | None
    severity_weight: float
    maximum_score: float


FINDING_POLICIES = {
    "Pneumothorax": FindingPolicy(
        warning_threshold=0.35,
        critical_threshold=0.75,
        severity_weight=1.0,
        maximum_score=100.0,
    ),
    "Effusion": FindingPolicy(
        warning_threshold=0.40,
        critical_threshold=None,
        severity_weight=0.85,
        maximum_score=74.0,
    ),
}


def _clamp(value: float, minimum: float, maximum: float) -> float:
    return max(minimum, min(value, maximum))


def _calculate_finding_score(
    probability: float,
    policy: FindingPolicy,
) -> float:
    probability = _clamp(float(probability), 0.0, 1.0)

    if probability < policy.warning_threshold:
        score = (
            39.0
            * (probability / policy.warning_threshold)
            * policy.severity_weight
        )
    else:
        evidence = (
            (probability - policy.warning_threshold)
            / (1.0 - policy.warning_threshold)
        )
        score = (40.0 + 60.0 * evidence**0.8) * policy.severity_weight

    return min(score, policy.maximum_score)


def score_predictions(probabilities: Mapping[str, float]) -> dict:
    """Convert pathology probabilities into queue-prioritization data."""

    candidates = []

    for finding, policy in FINDING_POLICIES.items():
        probability = _clamp(float(probabilities.get(finding, 0.0)), 0.0, 1.0)
        urgency = _calculate_finding_score(probability, policy)
        candidates.append((finding, probability, urgency, policy))

    finding, confidence, urgency_score, policy = max(
        candidates,
        key=lambda candidate: candidate[2],
    )

    if confidence < policy.warning_threshold:
        priority_tier = "LOW"
        top_finding = "No prioritized finding"
        ai_summary = (
            "No supported critical finding exceeded the prioritization "
            "threshold. Retained in the routine review queue."
        )
    elif (
        policy.critical_threshold is not None
        and confidence >= policy.critical_threshold
        and urgency_score >= 75.0
    ):
        priority_tier = "CRITICAL"
        top_finding = finding
        ai_summary = (
            f"{finding} flagged ({confidence:.0%} model score). "
            "Prioritized for immediate radiologist review."
        )
    elif urgency_score >= 40.0:
        priority_tier = "MEDIUM"
        top_finding = finding
        ai_summary = (
            f"Potential {finding} flagged ({confidence:.0%} model score). "
            "Prioritized for earlier radiologist review."
        )
    else:
        priority_tier = "LOW"
        top_finding = finding
        ai_summary = (
            f"Low-priority {finding} model signal ({confidence:.0%}). "
            "Retained in the routine review queue."
        )

    return {
        "top_finding": top_finding,
        "confidence": round(confidence, 4),
        "urgency_score": round(urgency_score, 1),
        "priority_tier": priority_tier,
        "ai_summary": ai_summary,
    }
