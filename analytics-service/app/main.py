from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .engine import (
    DEFAULT_SAMPLE_DEALS,
    compute_forecast,
    compute_funnel,
    compute_leaderboard,
    compute_velocity,
)
from .models import AnalyticsPayload

app = FastAPI(
    title="ClientSphere Sales Analytics & Forecasting Service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "clientsphere-analytics"}


@app.get("/analytics/funnel")
def get_default_funnel():
    return {"data": compute_funnel(DEFAULT_SAMPLE_DEALS)}


@app.post("/analytics/funnel")
def post_custom_funnel(payload: AnalyticsPayload):
    return {"data": compute_funnel(payload.opportunities)}


@app.get("/analytics/forecast")
def get_default_forecast():
    return {"data": compute_forecast(DEFAULT_SAMPLE_DEALS)}


@app.post("/analytics/forecast")
def post_custom_forecast(payload: AnalyticsPayload):
    return {"data": compute_forecast(payload.opportunities)}


@app.get("/analytics/velocity")
def get_default_velocity():
    return {"data": compute_velocity(DEFAULT_SAMPLE_DEALS)}


@app.post("/analytics/velocity")
def post_custom_velocity(payload: AnalyticsPayload):
    return {"data": compute_velocity(payload.opportunities)}


@app.get("/analytics/leaderboard")
def get_default_leaderboard():
    return {"data": compute_leaderboard(DEFAULT_SAMPLE_DEALS)}


@app.post("/analytics/leaderboard")
def post_custom_leaderboard(payload: AnalyticsPayload):
    return {"data": compute_leaderboard(payload.opportunities)}