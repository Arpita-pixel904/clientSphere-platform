from typing import List, Literal, Optional
from pydantic import BaseModel, Field

DealStage = Literal[
    "PROSPECTING",
    "QUALIFICATION",
    "PROPOSAL",
    "NEGOTIATION",
    "CLOSED_WON",
    "CLOSED_LOST",
]


class OpportunityRecord(BaseModel):
    id: str
    title: str
    amount: float = Field(ge=0)
    stage: DealStage
    probability: int = Field(ge=0, le=100)
    owner_id: str
    owner_name: Optional[str] = None
    team_id: Optional[str] = "team-west"
    cycle_days: int = Field(default=24, ge=1)
    expected_close: Optional[str] = None


class AnalyticsPayload(BaseModel):
    opportunities: List[OpportunityRecord] = Field(default_factory=list)