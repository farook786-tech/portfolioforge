import time
from collections import defaultdict
from typing import Dict, List
from fastapi import Request, HTTPException, status
from app.config import settings

class InMemoryRateLimiter:
    """
    In-memory sliding window rate limiter per client IP.
    Protects expensive AI & parsing endpoints from spam and unexpected API charges.
    """
    def __init__(self):
        # Maps key (e.g. "ip:endpoint_tag") -> list of timestamps [float]
        self._records: Dict[str, List[float]] = defaultdict(list)
        self._last_cleanup = time.time()

    def _get_client_ip(self, request: Request) -> str:
        """Extracts client IP, respecting X-Forwarded-For when behind a proxy."""
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            # First IP in list is the client
            return forwarded.split(",")[0].strip()
        if request.client and request.client.host:
            return request.client.host
        return "127.0.0.1"

    def _cleanup_old_records(self, now: float, window_seconds: int = 60):
        """Periodically purges stale timestamps to keep memory usage minimal."""
        if now - self._last_cleanup > 120:
            threshold = now - window_seconds
            keys_to_delete = []
            for k, timestamps in self._records.items():
                self._records[k] = [t for t in timestamps if t > threshold]
                if not self._records[k]:
                    keys_to_delete.append(k)
            for k in keys_to_delete:
                del self._records[k]
            self._last_cleanup = now

    def check_rate_limit(self, request: Request, endpoint_tag: str, max_requests: int = 10, window_seconds: int = 60):
        """
        Enforces a maximum number of requests per window_seconds for the client IP.
        Raises HTTP 429 if the limit is exceeded.
        """
        if not getattr(settings, "ENABLE_RATE_LIMITS", True):
            return

        ip = self._get_client_ip(request)
        key = f"{ip}:{endpoint_tag}"
        now = time.time()
        
        self._cleanup_old_records(now, window_seconds)

        threshold = now - window_seconds
        valid_timestamps = [t for t in self._records[key] if t > threshold]
        
        if len(valid_timestamps) >= max_requests:
            retry_after = int(window_seconds - (now - valid_timestamps[0])) + 1
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Rate limit exceeded for {endpoint_tag}. Please try again in {retry_after} seconds.",
                headers={"Retry-After": str(max(1, retry_after))}
            )

        valid_timestamps.append(now)
        self._records[key] = valid_timestamps

limiter = InMemoryRateLimiter()
