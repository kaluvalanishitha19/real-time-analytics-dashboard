"""Business logic for aggregating metrics from PostgreSQL."""

from datetime import date, datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import ActivityLog, Metric, TrafficSource, UserActivity
from app.schemas import (
    ActivityLogItem,
    KPICard,
    MetricsSummaryResponse,
    RecentActivityResponse,
    TrafficSourceItem,
    TrafficSourcesResponse,
    TrendDataPoint,
    TrendsResponse,
)
from app.utils.date_helpers import (
    calc_change_percent,
    parse_date_range,
    previous_period,
    trend_from_change,
)


async def _aggregate_metrics(
    db: AsyncSession, start: date, end: date
) -> dict[str, float]:
    """Sum/average daily metrics rows within a date range."""
    result = await db.execute(
        select(
            func.coalesce(func.sum(Metric.revenue), 0).label("revenue"),
            func.coalesce(func.sum(Metric.orders_count), 0).label("orders"),
            func.coalesce(func.avg(Metric.active_users), 0).label("active_users"),
            func.coalesce(func.avg(Metric.conversion_rate), 0).label("conversion_rate"),
            func.coalesce(func.avg(Metric.avg_order_value), 0).label("avg_order_value"),
            func.coalesce(func.sum(Metric.pending_requests), 0).label("pending_requests"),
        ).where(Metric.date >= start, Metric.date <= end)
    )
    row = result.one()
    return {
        "revenue": float(row.revenue or 0),
        "orders": float(row.orders or 0),
        "active_users": float(row.active_users or 0),
        "conversion_rate": float(row.conversion_rate or 0),
        "avg_order_value": float(row.avg_order_value or 0),
        "pending_requests": float(row.pending_requests or 0),
    }


async def get_metrics_summary(
    db: AsyncSession,
    range_param: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
) -> MetricsSummaryResponse:
    start, end = parse_date_range(range_param, start_date, end_date)
    prev_start, prev_end = previous_period(start, end)

    current = await _aggregate_metrics(db, start, end)
    previous = await _aggregate_metrics(db, prev_start, prev_end)

    now = datetime.now(timezone.utc)

    kpi_definitions = [
        ("Total Revenue", "revenue", "${:,.2f}"),
        ("Active Users", "active_users", "{:,.0f}"),
        ("Orders Today", "orders", "{:,.0f}"),
        ("Conversion Rate", "conversion_rate", "{:.2f}%"),
        ("Average Order Value", "avg_order_value", "${:,.2f}"),
        ("Pending Requests", "pending_requests", "{:,.0f}"),
    ]

    kpis: list[KPICard] = []
    for name, key, _fmt in kpi_definitions:
        curr_val = current[key]
        prev_val = previous[key]
        change = calc_change_percent(curr_val, prev_val)
        kpis.append(
            KPICard(
                name=name,
                value=round(curr_val, 2),
                change_percent=change,
                trend=trend_from_change(change),
                last_updated=now,
            )
        )

    return MetricsSummaryResponse(kpis=kpis, start_date=start, end_date=end)


async def get_metrics_trends(
    db: AsyncSession,
    range_param: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
) -> TrendsResponse:
    start, end = parse_date_range(range_param, start_date, end_date)

    result = await db.execute(
        select(Metric)
        .where(Metric.date >= start, Metric.date <= end)
        .order_by(Metric.date.asc())
    )
    metrics = result.scalars().all()

    data_points = [
        TrendDataPoint(
            date=m.date,
            revenue=float(m.revenue),
            orders=m.orders_count,
            active_users=m.active_users,
            conversion_rate=float(m.conversion_rate),
        )
        for m in metrics
    ]

    return TrendsResponse(
        revenue_trend=data_points,
        orders_by_day=data_points,
        active_users_over_time=data_points,
        start_date=start,
        end_date=end,
    )


async def get_traffic_sources(
    db: AsyncSession,
    range_param: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
) -> TrafficSourcesResponse:
    start, end = parse_date_range(range_param, start_date, end_date)

    result = await db.execute(
        select(
            TrafficSource.source_name,
            func.sum(TrafficSource.visit_count).label("total_visits"),
        )
        .where(TrafficSource.date >= start, TrafficSource.date <= end)
        .group_by(TrafficSource.source_name)
        .order_by(func.sum(TrafficSource.visit_count).desc())
    )
    rows = result.all()
    grand_total = sum(row.total_visits for row in rows) or 1

    sources = [
        TrafficSourceItem(
            source_name=row.source_name,
            visit_count=int(row.total_visits),
            percentage=round((row.total_visits / grand_total) * 100, 2),
        )
        for row in rows
    ]

    return TrafficSourcesResponse(sources=sources, start_date=start, end_date=end)


async def get_recent_activity(
    db: AsyncSession,
    range_param: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    limit: int = 20,
) -> RecentActivityResponse:
    start, end = parse_date_range(range_param, start_date, end_date)

    result = await db.execute(
        select(ActivityLog)
        .where(
            func.date(ActivityLog.created_at) >= start,
            func.date(ActivityLog.created_at) <= end,
        )
        .order_by(ActivityLog.created_at.desc())
        .limit(limit)
    )
    logs = result.scalars().all()

    return RecentActivityResponse(
        activities=[ActivityLogItem.model_validate(log) for log in logs],
        start_date=start,
        end_date=end,
    )


async def get_export_rows(
    db: AsyncSession,
    range_param: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
) -> list[dict]:
    """Return flat rows for CSV export."""
    start, end = parse_date_range(range_param, start_date, end_date)

    result = await db.execute(
        select(Metric)
        .where(Metric.date >= start, Metric.date <= end)
        .order_by(Metric.date.asc())
    )
    metrics = result.scalars().all()

    # Top traffic source per day for the export "source" column
    traffic_result = await db.execute(
        select(TrafficSource)
        .where(TrafficSource.date >= start, TrafficSource.date <= end)
        .order_by(TrafficSource.date.asc(), TrafficSource.visit_count.desc())
    )
    traffic_rows = traffic_result.scalars().all()
    top_source_by_date: dict[date, str] = {}
    for row in traffic_rows:
        if row.date not in top_source_by_date:
            top_source_by_date[row.date] = row.source_name

    return [
        {
            "date": m.date.isoformat(),
            "revenue": float(m.revenue),
            "orders": m.orders_count,
            "active_users": m.active_users,
            "conversion_rate": float(m.conversion_rate),
            "source": top_source_by_date.get(m.date, "N/A"),
        }
        for m in metrics
    ]


async def get_latest_snapshot(db: AsyncSession) -> dict:
    """Fetch the most recent daily metrics row for WebSocket baseline."""
    result = await db.execute(
        select(Metric).order_by(Metric.date.desc()).limit(1)
    )
    metric = result.scalar_one_or_none()
    if not metric:
        return {
            "total_revenue": 0,
            "active_users": 0,
            "orders_today": 0,
            "conversion_rate": 0,
            "avg_order_value": 0,
            "pending_requests": 0,
        }
    return {
        "total_revenue": float(metric.revenue),
        "active_users": metric.active_users,
        "orders_today": metric.orders_count,
        "conversion_rate": float(metric.conversion_rate),
        "avg_order_value": float(metric.avg_order_value),
        "pending_requests": metric.pending_requests,
    }
