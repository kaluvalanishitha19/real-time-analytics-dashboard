"""REST API routes for dashboard metrics."""

import csv
import io
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import (
    MetricsSummaryResponse,
    RecentActivityResponse,
    TrafficSourcesResponse,
    TrendsResponse,
)
from app.services.metrics_service import (
    get_export_rows,
    get_metrics_summary,
    get_metrics_trends,
    get_recent_activity,
    get_traffic_sources,
)
from app.utils.date_helpers import InvalidDateRangeError, parse_date_range

router = APIRouter(prefix="/api/metrics", tags=["metrics"])


def _handle_date_error(exc: InvalidDateRangeError) -> HTTPException:
    return HTTPException(status_code=400, detail=str(exc))


@router.get("/summary", response_model=MetricsSummaryResponse)
async def metrics_summary(
    range: Optional[str] = Query(default="7d", description="today | 7d | 30d | custom"),
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Return KPI summary cards with period-over-period change."""
    try:
        return await get_metrics_summary(db, range, start_date, end_date)
    except InvalidDateRangeError as exc:
        raise _handle_date_error(exc) from exc


@router.get("/trends", response_model=TrendsResponse)
async def metrics_trends(
    range: Optional[str] = Query(default="7d"),
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Return time-series data for revenue, orders, and active users charts."""
    try:
        return await get_metrics_trends(db, range, start_date, end_date)
    except InvalidDateRangeError as exc:
        raise _handle_date_error(exc) from exc


@router.get("/traffic-sources", response_model=TrafficSourcesResponse)
async def traffic_sources(
    range: Optional[str] = Query(default="7d"),
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Return aggregated traffic source breakdown for pie chart."""
    try:
        return await get_traffic_sources(db, range, start_date, end_date)
    except InvalidDateRangeError as exc:
        raise _handle_date_error(exc) from exc


@router.get("/recent-activity", response_model=RecentActivityResponse)
async def recent_activity(
    range: Optional[str] = Query(default="7d"),
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Return recent activity log entries for the dashboard table."""
    try:
        return await get_recent_activity(db, range, start_date, end_date)
    except InvalidDateRangeError as exc:
        raise _handle_date_error(exc) from exc


@router.get("/export")
async def export_metrics_csv(
    range: Optional[str] = Query(default="7d"),
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Export filtered dashboard data as a downloadable CSV file."""
    try:
        rows = await get_export_rows(db, range, start_date, end_date)
    except InvalidDateRangeError as exc:
        raise _handle_date_error(exc) from exc

    if not rows:
        raise HTTPException(status_code=404, detail="No data available for export.")

    output = io.StringIO()
    writer = csv.DictWriter(
        output,
        fieldnames=[
            "date",
            "revenue",
            "orders",
            "active_users",
            "conversion_rate",
            "source",
        ],
    )
    writer.writeheader()
    writer.writerows(rows)
    output.seek(0)

    export_start, _ = parse_date_range(range, start_date, end_date)
    filename = f"analytics_export_{export_start.isoformat()}.csv"
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
