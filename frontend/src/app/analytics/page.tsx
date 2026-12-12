"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/apiClient";

interface ForecastData {
  closed_won_revenue: number;
  open_pipeline_total: number;
  weighted_open_forecast: number;
  projected_total_revenue: number;
  best_case_revenue: number;
  committed_revenue: number;
}

interface VelocityData {
  win_rate_pct: number;
  average_won_deal_size: number;
  average_sales_cycle_days: number;
  daily_pipeline_velocity: number;
}

interface LeaderItem {
  owner_id: string;
  owner_name: string;
  team_id: string;
  won_revenue: number;
  weighted_pipeline: number;
  won_count: number;
}

const FALLBACK_FORECAST: ForecastData = {
  closed_won_revenue: 420000,
  open_pipeline_total: 3340000,
  weighted_open_forecast: 2072000,
  projected_total_revenue: 2492000,
  best_case_revenue: 3760000,
  committed_revenue: 2270000,
};

const FALLBACK_VELOCITY: VelocityData = {
  win_rate_pct: 50,
  average_won_deal_size: 420000,
  average_sales_cycle_days: 18,
  daily_pipeline_velocity: 35000,
};

const FALLBACK_LEADERS: LeaderItem[] = [
  {
    owner_id: "usr-1",
    owner_name: "Arpita Gupta",
    team_id: "team-west",
    won_revenue: 420000,
    weighted_pipeline: 1387500,
    won_count: 1,
  },
  {
    owner_id: "usr-2",
    owner_name: "Kabir Verma",
    team_id: "team-south",
    won_revenue: 0,
    weighted_pipeline: 684500,
    won_count: 0,
  },
];

export default function AnalyticsPage() {
  const [forecast, setForecast] = useState<ForecastData>(FALLBACK_FORECAST);
  const [velocity, setVelocity] = useState<VelocityData>(FALLBACK_VELOCITY);
  const [leaders, setLeaders] = useState<LeaderItem[]>(FALLBACK_LEADERS);
  const [serviceStatus, setServiceStatus] = useState("Fallback Snapshot");

  useEffect(() => {
    Promise.all([
      apiRequest<{ data: ForecastData }>("/analytics/forecast", {}, true),
      apiRequest<{ data: VelocityData }>("/analytics/velocity", {}, true),
      apiRequest<{ data: LeaderItem[] }>("/analytics/leaderboard", {}, true),
    ])
      .then(([fRes, vRes, lRes]) => {
        setForecast(fRes.data);
        setVelocity(vRes.data);
        setLeaders(lRes.data);
        setServiceStatus("FastAPI Live (:8000)");
      })
      .catch(() => {
        setServiceStatus("Fallback Snapshot (Start FastAPI on :8000 for live metrics)");
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pipeline Analytics & Revenue Forecast</h1>
          <p className="text-sm text-slate-500">Powered by Python FastAPI Forecasting Microservice</p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium border border-indigo-200">
          {serviceStatus}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Weighted Open Forecast</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            ₹{(forecast.weighted_open_forecast / 100000).toFixed(2)} L
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Committed Revenue (&gt;=70%)</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            ₹{(forecast.committed_revenue / 100000).toFixed(2)} L
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Win Rate</p>
          <p className="text-2xl font-bold mt-1">{velocity.win_rate_pct}%</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Daily Pipeline Velocity</p>
          <p className="text-2xl font-bold mt-1">₹{velocity.daily_pipeline_velocity.toLocaleString("en-IN")}/day</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-base font-bold">Sales Rep & Team Leaderboard</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="p-3">Representative</th>
              <th className="p-3">Team</th>
              <th className="p-3">Closed Won</th>
              <th className="p-3">Weighted Open Pipeline</th>
            </tr>
          </thead>
          <tbody>
            {leaders.map((l) => (
              <tr key={l.owner_id} className="border-b border-slate-100">
                <td className="p-3 font-semibold">{l.owner_name}</td>
                <td className="p-3 text-slate-600">{l.team_id}</td>
                <td className="p-3 font-bold text-emerald-600">₹{l.won_revenue.toLocaleString("en-IN")}</td>
                <td className="p-3 text-indigo-600 font-medium">
                  ₹{l.weighted_pipeline.toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}