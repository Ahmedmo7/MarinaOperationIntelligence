"""Data models for DockMaster workflows."""
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class Charge(BaseModel):
    id: str
    kind: str = Field(..., description="parts, labor, misc, sublet")
    amount: float
    start_date: str
    end_date: Optional[str] = None
    billed: bool = False


class Operation(BaseModel):
    id: str
    operation_code: str
    status: str = Field(..., description="open, complete, closed")
    charges: List[Charge] = Field(default_factory=list)
    gl_account_present: bool = True
    description: Optional[str] = None


class Invoice(BaseModel):
    id: str
    work_order_id: str
    created_at: str
    charge_ids: List[str]
    total: float


class Estimate(BaseModel):
    id: str
    customer_id: str
    boat_id: str
    status: str = Field(..., description="draft, approved, rejected")
    approved_at: Optional[str] = None
    operations: List[Operation] = Field(default_factory=list)
    total_amount: float


class WorkOrder(BaseModel):
    id: str
    source_estimate_id: Optional[str] = None
    status: str = Field(..., description="open, complete, closed")
    order_type: str = Field(..., description="retail, internal, warranty, etc")
    operations: List[Operation] = Field(default_factory=list)
    invoices: List[Invoice] = Field(default_factory=list)
    created_at: str


class Scenario(BaseModel):
    scenario_id: str
    description: str
    estimates: List[Estimate] = Field(default_factory=list)
    work_orders: List[WorkOrder] = Field(default_factory=list)


class Issue(BaseModel):
    issue_id: str
    title: str
    severity: str = Field(..., description="high, medium, low")
    evidence: List[str]
    recommended_action: str
    suggested_screen_path: str


class LLMExplanation(BaseModel):
    issue_id: str
    what: str
    why_it_matters: str
    next_steps: List[str]
    dockmaster_path: str
    confidence: str = Field(..., description="low, medium, high")


class LLMResponse(BaseModel):
    summary: str
    issues: List[LLMExplanation]
