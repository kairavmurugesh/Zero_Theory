from ml.scoring import score_predictions


def test_high_pneumothorax_is_critical():
    result = score_predictions({
        "Pneumothorax": 0.91,
        "Effusion": 0.10,
    })

    assert result["top_finding"] == "Pneumothorax"
    assert result["priority_tier"] == "CRITICAL"
    assert 75 <= result["urgency_score"] <= 100


def test_moderate_pneumothorax_is_medium():
    result = score_predictions({
        "Pneumothorax": 0.50,
        "Effusion": 0.10,
    })

    assert result["top_finding"] == "Pneumothorax"
    assert result["priority_tier"] == "MEDIUM"


def test_effusion_does_not_become_critical():
    result = score_predictions({
        "Pneumothorax": 0.05,
        "Effusion": 0.95,
    })

    assert result["top_finding"] == "Effusion"
    assert result["priority_tier"] == "MEDIUM"
    assert result["urgency_score"] <= 74


def test_low_probabilities_remain_low():
    result = score_predictions({
        "Pneumothorax": 0.10,
        "Effusion": 0.10,
    })

    assert result["top_finding"] == "No prioritized finding"
    assert result["priority_tier"] == "LOW"
