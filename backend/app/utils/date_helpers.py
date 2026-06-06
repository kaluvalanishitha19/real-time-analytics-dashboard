"""Date range parsing utilities for API query parameters."""

from datetime import date, timedelta
from typing import Optional


class InvalidDateRangeError(ValueError):
    """Raised when start_date is after end_date or custom range is incomplete."""


def parse_date_range(
    range_param: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
) -> tuple[date, date]:
    """
    Convert query parameters into an inclusive (start_date, end_date) tuple.

    Supported presets:
    - today: current day only
    - 7d: last 7 days including today
    - 30d: last 30 days including today
    - custom: requires both start_date and end_date
    """
    today = date.today()
    preset = (range_param or "7d").lower()

    if preset == "today":
        return today, today
    if preset == "7d":
        return today - timedelta(days=6), today
    if preset == "30d":
        return today - timedelta(days=29), today
    if preset == "custom":
        if not start_date or not end_date:
            raise InvalidDateRangeError(
                "Custom range requires both start_date and end_date query parameters."
            )
        if start_date > end_date:
            raise InvalidDateRangeError("start_date must be on or before end_date.")
        return start_date, end_date

    # Default fallback
    return today - timedelta(days=6), today


def previous_period(start: date, end: date) -> tuple[date, date]:
    """Return the comparison period immediately before the given range."""
    span_days = (end - start).days + 1
    prev_end = start - timedelta(days=1)
    prev_start = prev_end - timedelta(days=span_days - 1)
    return prev_start, prev_end


def calc_change_percent(current: float, previous: float) -> float:
    """Calculate percentage change; returns 0 when previous value is zero."""
    if previous == 0:
        return 0.0 if current == 0 else 100.0
    return round(((current - previous) / previous) * 100, 2)


def trend_from_change(change_percent: float) -> str:
    if change_percent > 0:
        return "up"
    if change_percent < 0:
        return "down"
    return "neutral"
