from ml.scoring import score_predictions


def test_high_score_is_critical():
    result = score_predictions({"Pneumothorax": 0.91})

    assert result["top_finding"] == "Pneumothorax"
    assert result["priority_tier"] == "CRITICAL"
    assert 75 <= result["urgency_score"] <= 100


def test_moderate_score_is_medium():
    result = score_predictions({"Pneumothorax": 0.50})

    assert result["top_finding"] == "Pneumothorax"
    assert result["priority_tier"] == "MEDIUM"
    assert 40 <= result["urgency_score"] < 75


def test_low_score_remains_low():
    result = score_predictions({"Pneumothorax": 0.10})

    assert result["top_finding"] == "No prioritized finding"
    assert result["priority_tier"] == "LOW"
    assert result["urgency_score"] < 40