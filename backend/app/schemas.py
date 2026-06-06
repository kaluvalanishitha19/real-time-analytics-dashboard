"""Pydantic schemas for API request/response validation."""

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class DateRangeQuery(BaseModel):
    """Shared query parameters for date-filtered endpoints."""

    range: Optional[str] = Field(
        default="7d",
        description="Preset range: today | 7d | 30d | custom",
    )
    start_date: Optional[date] = None
    end_date: Optional[date] = None


class KPICard(BaseModel):
    name: str
    value: float
    change_percent: float
    trend: str  # "up" | "down" | "neutral"
    last_updated: datetime


class MetricsSummaryResponse(BaseModel):
    kpis: list[KPICard]
    start_date: date
    end_date: date


class TrendDataPoint(BaseModel):
    date: date
    revenue: float
    orders: int
    active_users: int
    conversion_rate: float


class TrendsResponse(BaseModel):
    revenue_trend: list[TrendDataPoint]
    orders_by_day: list[TrendDataPoint]
    active_users_over_time: list[TrendDataPoint]
    start_date: date
    end_date: date


class TrafficSourceItem(BaseModel):
    source_name: str
    visit_count: int
    percentage: float


class TrafficSourcesResponse(BaseModel):
    sources: list[TrafficSourceItem]
    start_date: date
    end_date: date


class ActivityLogItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_type: str
    description: str
    created_at: datetime


class RecentActivityResponse(BaseModel):
    activities: list[ActivityLogItem]
    start_date: date
    end_date: date


class ExportRow(BaseModel):
    date: date
    revenue: float
    orders: int
    active_users: int
    conversion_rate: float
    source: Optional[str] = None


class WebSocketMetricUpdate(BaseModel):
    """Payload broadcast to connected WebSocket clients."""

    type: str = "metric_update"
    timestamp: datetime
    total_revenue: float
    active_users: int
    orders_today: int
    conversion_rate: float
    avg_order_value: float
    pending_requests: int
    revenue_change_percent: float
    users_change_percent: float
    orders_change_percent: float
    conversion_change_percent: float
    aov_change_percent: float
    pending_change_percent: float
