from collections import defaultdict
from typing import Dict, List
from .models import OpportunityRecord

STAGE_ORDER = [
    "PROSPECTING",
    "QUALIFICATION",
    "PROPOSAL",
    "NEGOTIATION",
    "CLOSED_WON",
]

DEFAULT_SAMPLE_DEALS: List[OpportunityRecord] = [
    OpportunityRecord(
        id="op-401",
        title="Enterprise CRM Rollout (120 Seats)",
        amount=1850000,
        stage="NEGOTIATION",
        probability=75,
        owner_id="usr-1",
        owner_name="Arpita Gupta",
        team_id="team-west",
        cycle_days=28,
        expected_close="2026-12-28",
    ),
    OpportunityRecord(
        id="op-402",
        title="South Region Cloud Migration",
        amount=950000,
        stage="PROPOSAL",
        probability=55,
        owner_id="usr-2",
        owner_name="Kabir Verma",
        team_id="team-south",
        cycle_days=21,
        expected_close="2027-01-15",
    ),
    OpportunityRecord(
        id="op-403",
        title="Support Desk Integration",
        amount=540000,
        stage="QUALIFICATION",
        probability=30,
        owner_id="usr-2",
        owner_name="Kabir Verma",
        team_id="team-south",
        cycle_days=14,
        expected_close="2027-01-25",
    ),
    OpportunityRecord(
        id="op-404",
        title="Annual Analytics Add-on",
        amount=420000,
        stage="CLOSED_WON",
        probability=100,
        owner_id="usr-1",
        owner_name="Arpita Gupta",
        team_id="team-west",
        cycle_days=18,
        expected_close="2026-12-05",
    ),
    OpportunityRecord(
        id="op-405",
        title="Legacy ERP Connector",
        amount=310000,
        stage="CLOSED_LOST",
        probability=0,
        owner_id="usr-1",
        owner_name="Arpita Gupta",
        team_id="team-west",
        cycle_days=35,
        expected_close="2026-12-02",
    ),
]


def compute_funnel(deals: List[OpportunityRecord]) -> Dict:
    stage_counts = {stage: 0 for stage in STAGE_ORDER}
    stage_amounts = {stage: 0.0 for stage in STAGE_ORDER}

    for deal in deals:
        if deal.stage in stage_counts:
            stage_counts[deal.stage] += 1
            stage_amounts[deal.stage] += deal.amount

    # Cumulative progression count (deals that reached at least stage i)
    cumulative = {}
    running = 0
    for stage in reversed(STAGE_ORDER):
        running += stage_counts[stage]
        cumulative[stage] = running

    stages_breakdown = []
    lowest_conversion = 101.0
    bottleneck_stage = None

    for idx, stage in enumerate(STAGE_ORDER):
        reached = cumulative[stage]
        prev_reached = cumulative[STAGE_ORDER[idx - 1]] if idx > 0 else reached
        conversion_pct = round((reached / prev_reached) * 100, 2) if prev_reached > 0 else 0.0

        if idx > 0 and prev_reached > 0 and conversion_pct < lowest_conversion:
            lowest_conversion = conversion_pct
            bottleneck_stage = stage

        stages_breakdown.append(
            {
                "stage": stage,
                "active_count": stage_counts[stage],
                "cumulative_reached": reached,
                "stage_amount": round(stage_amounts[stage], 2),
                "conversion_from_prev_pct": conversion_pct,
            }
        )

    return {
        "total_deals": len(deals),
        "bottleneck_stage": bottleneck_stage,
        "stages": stages_breakdown,
    }


def compute_forecast(deals: List[OpportunityRecord]) -> Dict:
    closed_won = sum(d.amount for d in deals if d.stage == "CLOSED_WON")
    open_deals = [d for d in deals if d.stage not in ("CLOSED_WON", "CLOSED_LOST")]

    open_pipeline = sum(d.amount for d in open_deals)
    weighted_open = sum(d.amount * (d.probability / 100.0) for d in open_deals)
    committed_open = sum(d.amount for d in open_deals if d.probability >= 70)

    return {
        "closed_won_revenue": round(closed_won, 2),
        "open_pipeline_total": round(open_pipeline, 2),
        "weighted_open_forecast": round(weighted_open, 2),
        "projected_total_revenue": round(closed_won + weighted_open, 2),
        "best_case_revenue": round(closed_won + open_pipeline, 2),
        "committed_revenue": round(closed_won + committed_open, 2),
    }


def compute_velocity(deals: List[OpportunityRecord]) -> Dict:
    won_deals = [d for d in deals if d.stage == "CLOSED_WON"]
    lost_deals = [d for d in deals if d.stage == "CLOSED_LOST"]
    closed_total = len(won_deals) + len(lost_deals)

    win_rate_pct = round((len(won_deals) / closed_total) * 100, 2) if closed_total > 0 else 0.0
    avg_deal_size = (
        round(sum(d.amount for d in won_deals) / len(won_deals), 2) if won_deals else 0.0
    )
    avg_cycle_days = (
        round(sum(d.cycle_days for d in won_deals) / len(won_deals), 2) if won_deals else 0.0
    )

    # Sales Velocity = (Number of Qualified/Open Opportunities * Avg Deal Size * Win Rate) / Avg Cycle Days
    open_count = len([d for d in deals if d.stage not in ("CLOSED_WON", "CLOSED_LOST")])
    daily_velocity = (
        round((open_count * avg_deal_size * (win_rate_pct / 100.0)) / avg_cycle_days, 2)
        if avg_cycle_days > 0
        else 0.0
    )

    return {
        "won_deals_count": len(won_deals),
        "lost_deals_count": len(lost_deals),
        "win_rate_pct": win_rate_pct,
        "average_won_deal_size": avg_deal_size,
        "average_sales_cycle_days": avg_cycle_days,
        "daily_pipeline_velocity": daily_velocity,
    }


def compute_leaderboard(deals: List[OpportunityRecord]) -> List[Dict]:
    by_owner = defaultdict(
        lambda: {
            "owner_id": "",
            "owner_name": "",
            "team_id": "",
            "won_revenue": 0.0,
            "weighted_pipeline": 0.0,
            "won_count": 0,
            "total_deals": 0,
        }
    )

    for d in deals:
        entry = by_owner[d.owner_id]
        entry["owner_id"] = d.owner_id
        entry["owner_name"] = d.owner_name or d.owner_id
        entry["team_id"] = d.team_id or "unassigned"
        entry["total_deals"] += 1

        if d.stage == "CLOSED_WON":
            entry["won_revenue"] += d.amount
            entry["won_count"] += 1
        elif d.stage != "CLOSED_LOST":
            entry["weighted_pipeline"] += d.amount * (d.probability / 100.0)

    leaderboard = []
    for item in by_owner.values():
        item["won_revenue"] = round(item["won_revenue"], 2)
        item["weighted_pipeline"] = round(item["weighted_pipeline"], 2)
        leaderboard.append(item)

    leaderboard.sort(key=lambda x: (x["won_revenue"], x["weighted_pipeline"]), reverse=True)
    return leaderboard