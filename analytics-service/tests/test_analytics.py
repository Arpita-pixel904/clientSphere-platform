from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_weighted_forecast_calculation():
    payload = {
        "opportunities": [
            {
                "id": "d1",
                "title": "Won Deal",
                "amount": 100000,
                "stage": "CLOSED_WON",
                "probability": 100,
                "owner_id": "u1",
                "cycle_days": 10,
            },
            {
                "id": "d2",
                "title": "Negotiation Deal",
                "amount": 200000,
                "stage": "NEGOTIATION",
                "probability": 75,
                "owner_id": "u1",
                "cycle_days": 20,
            },
            {
                "id": "d3",
                "title": "Lost Deal",
                "amount": 50000,
                "stage": "CLOSED_LOST",
                "probability": 0,
                "owner_id": "u2",
                "cycle_days": 30,
            },
        ]
    }
    res = client.post("/analytics/forecast", json=payload)
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["closed_won_revenue"] == 100000.0
    assert data["weighted_open_forecast"] == 150000.0
    assert data["projected_total_revenue"] == 250000.0
    assert data["best_case_revenue"] == 300000.0


def test_velocity_and_empty_pipeline_safety():
    empty_res = client.post("/analytics/velocity", json={"opportunities": []})
    assert empty_res.status_code == 200
    assert empty_res.json()["data"]["win_rate_pct"] == 0.0
    assert empty_res.json()["data"]["daily_pipeline_velocity"] == 0.0

    default_res = client.get("/analytics/velocity")
    assert default_res.status_code == 200
    assert default_res.json()["data"]["win_rate_pct"] == 50.0


def test_funnel_and_leaderboard():
    funnel_res = client.get("/analytics/funnel")
    assert funnel_res.status_code == 200
    assert funnel_res.json()["data"]["total_deals"] == 5

    lb_res = client.get("/analytics/leaderboard")
    assert lb_res.status_code == 200
    leaders = lb_res.json()["data"]
    assert leaders[0]["owner_id"] == "usr-1"
    assert leaders[0]["won_revenue"] == 420000.0