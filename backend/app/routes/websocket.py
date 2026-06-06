"""WebSocket endpoint for real-time metric updates."""

import asyncio
import json
import random
from datetime import datetime, timezone

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.database import AsyncSessionLocal
from app.services.metrics_service import get_latest_snapshot
from app.utils.date_helpers import calc_change_percent

router = APIRouter(tags=["websocket"])

# Track active connections for optional broadcast patterns
active_connections: list[WebSocket] = []


def _simulate_live_update(baseline: dict) -> dict:
    """
    Simulate small metric fluctuations on top of the latest DB snapshot.
    In production this would reflect real event streams (Kafka, Redis, etc.).
    """
    revenue = baseline["total_revenue"] * random.uniform(0.995, 1.015)
    users = max(0, int(baseline["active_users"] * random.uniform(0.97, 1.05)))
    orders = max(0, int(baseline["orders_today"] * random.uniform(0.98, 1.04)))
    conversion = max(0, baseline["conversion_rate"] * random.uniform(0.98, 1.03))
    aov = max(0, baseline["avg_order_value"] * random.uniform(0.99, 1.02))
    pending = max(0, int(baseline["pending_requests"] + random.randint(-3, 5)))

    prev = baseline
    return {
        "type": "metric_update",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "total_revenue": round(revenue, 2),
        "active_users": users,
        "orders_today": orders,
        "conversion_rate": round(conversion, 2),
        "avg_order_value": round(aov, 2),
        "pending_requests": pending,
        "revenue_change_percent": calc_change_percent(revenue, prev["total_revenue"]),
        "users_change_percent": calc_change_percent(users, prev["active_users"]),
        "orders_change_percent": calc_change_percent(orders, prev["orders_today"]),
        "conversion_change_percent": calc_change_percent(conversion, prev["conversion_rate"]),
        "aov_change_percent": calc_change_percent(aov, prev["avg_order_value"]),
        "pending_change_percent": calc_change_percent(pending, prev["pending_requests"]),
    }


@router.websocket("/ws/metrics")
async def websocket_metrics(websocket: WebSocket):
    """
    Push simulated metric updates every 3 seconds.
    Clients receive JSON payloads to refresh KPI cards and charts live.
    """
    await websocket.accept()
    active_connections.append(websocket)

    try:
        async with AsyncSessionLocal() as db:
            baseline = await get_latest_snapshot(db)

        while True:
            update = _simulate_live_update(baseline)
            # Drift baseline slightly so trends evolve over time
            baseline = {
                "total_revenue": update["total_revenue"],
                "active_users": update["active_users"],
                "orders_today": update["orders_today"],
                "conversion_rate": update["conversion_rate"],
                "avg_order_value": update["avg_order_value"],
                "pending_requests": update["pending_requests"],
            }
            await websocket.send_text(json.dumps(update))
            await asyncio.sleep(3)
    except WebSocketDisconnect:
        pass
    except Exception:
        # Client disconnected or connection error
        pass
    finally:
        if websocket in active_connections:
            active_connections.remove(websocket)
