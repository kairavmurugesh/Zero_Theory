import asyncio
from pathlib import Path


async def screen_xray(
    image_path: str,
    heatmap_output_path: str
) -> dict:
    """
    Temporary mock response.
    Replace this implementation with Kairav's real ML integration.
    """

    await asyncio.sleep(1.5)

    heatmap_path = Path(heatmap_output_path)
    heatmap_path.parent.mkdir(parents=True, exist_ok=True)

    # Placeholder heatmap file for integration testing.
    heatmap_path.write_bytes(b"")

    return {
        "top_finding": "Pneumothorax",
        "confidence": 0.91,
        "urgency_score": 92,
        "priority_tier": "CRITICAL",
        "ai_summary": "Pneumothorax detected. Requires urgent radiologist review.",
        "heatmap_path": str(heatmap_path),
        "all_findings": [
            {
                "finding": "Pneumothorax",
                "confidence": 0.91
            },
            {
                "finding": "Effusion",
                "confidence": 0.64
            },
            {
                "finding": "Edema",
                "confidence": 0.42
            }
        ]
    }