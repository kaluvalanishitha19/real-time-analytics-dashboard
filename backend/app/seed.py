"""
Seed script – populates PostgreSQL with sample analytics data.

Run from the backend directory:
    python -m app.seed
"""

import asyncio
import random
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import delete, func, select

from app.database import AsyncSessionLocal, engine
from app.models import ActivityLog, Metric, Order, TrafficSource, UserActivity


TRAFFIC_SOURCES = ["Organic Search", "Direct", "Social Media", "Email", "Paid Ads", "Referral"]

EVENT_TYPES = [
    ("order", "New order placed"),
    ("user", "User signed up"),
    ("conversion", "Conversion recorded"),
    ("alert", "High traffic alert"),
    ("export", "Dashboard data exported"),
]


async def seed_if_empty() -> None:
    """Seed sample data only when the metrics table has no rows."""
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(func.count()).select_from(Metric))
        count = result.scalar_one()
        if count == 0:
            await _populate_sample_data(db)


async def seed() -> None:
    """Clear existing data and insert 30 days of sample analytics."""
    async with AsyncSessionLocal() as db:
        # Clear tables in dependency-safe order
        await db.execute(delete(ActivityLog))
        await db.execute(delete(TrafficSource))
        await db.execute(delete(UserActivity))
        await db.execute(delete(Order))
        await db.execute(delete(Metric))
        await db.commit()

        await _populate_sample_data(db)


async def _populate_sample_data(db) -> None:
    today = date.today()
    random.seed(42)

    for day_offset in range(30, -1, -1):
        current_date = today - timedelta(days=day_offset)
        base_revenue = 8000 + random.randint(0, 4000) + (30 - day_offset) * 120
        orders_count = random.randint(80, 180)
        active_users = random.randint(900, 2200)
        conversion_rate = round(random.uniform(2.1, 4.8), 2)
        avg_order_value = round(base_revenue / max(orders_count, 1), 2)
        pending = random.randint(5, 35)

        db.add(
            Metric(
                date=current_date,
                revenue=base_revenue,
                orders_count=orders_count,
                active_users=active_users,
                conversion_rate=conversion_rate,
                avg_order_value=avg_order_value,
                pending_requests=pending,
            )
        )

        # Hourly active user snapshots (every 4 hours)
        for hour in range(0, 24, 4):
            recorded_at = datetime.combine(
                current_date,
                datetime.min.time(),
                tzinfo=timezone.utc,
            ) + timedelta(hours=hour)
            db.add(
                UserActivity(
                    recorded_at=recorded_at,
                    active_users=max(50, active_users // 24 + random.randint(-20, 40)),
                )
            )

        # Traffic sources for the day
        remaining = active_users * 3
        for i, source in enumerate(TRAFFIC_SOURCES):
            if i == len(TRAFFIC_SOURCES) - 1:
                visits = remaining
            else:
                visits = random.randint(50, remaining // 2)
                remaining -= visits
            db.add(
                TrafficSource(
                    date=current_date,
                    source_name=source,
                    visit_count=max(visits, 10),
                )
            )

        # Sample orders
        for _ in range(random.randint(3, 8)):
            db.add(
                Order(
                    order_date=datetime.combine(
                        current_date,
                        datetime.min.time(),
                        tzinfo=timezone.utc,
                    )
                    + timedelta(hours=random.randint(0, 23), minutes=random.randint(0, 59)),
                    amount=round(random.uniform(25, 350), 2),
                    status=random.choice(["completed", "pending", "completed", "completed"]),
                    user_id=random.randint(1000, 9999),
                )
            )

        # Activity logs
        for _ in range(random.randint(2, 5)):
            event_type, desc = random.choice(EVENT_TYPES)
            db.add(
                ActivityLog(
                    event_type=event_type,
                    description=f"{desc} on {current_date.isoformat()}",
                    metadata_json={"day_offset": day_offset},
                    created_at=datetime.combine(
                        current_date,
                        datetime.min.time(),
                        tzinfo=timezone.utc,
                    )
                    + timedelta(hours=random.randint(8, 20)),
                )
            )

    await db.commit()
    print("✅ Database seeded successfully with 31 days of analytics data.")


async def main() -> None:
    async with engine.begin() as conn:
        from app.database import Base

        await conn.run_sync(Base.metadata.create_all)
    await seed()
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
