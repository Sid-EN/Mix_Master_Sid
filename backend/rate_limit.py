"""
rate_limit.py — 速率限制

以 FastAPI 相依項實作：路由比對完成後才執行，因此每個端點都確實經過檢查。
先前使用的 slowapi 中介層是自行走訪 app.routes 尋找處理函式，找不到就放行；
新版 FastAPI 的子路由結構它認不得，整個 /api/v1 曾在沒有任何錯誤的情況下失去保護。

計數存於記憶體，重新啟動即歸零，多個程序之間也不共用。
"""
import hmac

from fastapi import HTTPException, Request, Response, status
from limits import parse
from limits.storage import MemoryStorage
from limits.strategies import FixedWindowRateLimiter

from .config import get_settings


def client_ip(request: Request) -> str:
    """
    判斷請求來自哪個使用者。

    部署後使用者不會直接連到本服務，中間隔著前端主機與平台的負載平衡器；
    以連線來源計數會把所有人算成同一個，一人用量過大就連累全部。

    X-Forwarded-For 不能直接採信：平台只會在後面附加，不會移除使用者
    自己填的內容，照抄第一個位址等於讓人任意更換身分來繞過限制。
    """
    settings = get_settings()

    # 由自家前端轉送（frontend/proxy.ts）：密鑰相符才採信它回報的位址
    sent = request.headers.get("x-proxy-secret", "")
    if settings.proxy_secret and hmac.compare_digest(sent.encode(), settings.proxy_secret.encode()):
        forwarded = request.headers.get("x-client-ip")
        if forwarded:
            return forwarded

    # 直接連上本服務：採用平台寫入、使用者無法覆蓋的標頭
    if settings.client_ip_header:
        address = request.headers.get(settings.client_ip_header)
        if address:
            return address

    return request.client.host if request.client else "unknown"


class RateLimit:
    """每位使用者對每個端點的次數上限，例如 Depends(RateLimit("10/minute"))。"""

    def __init__(self, spec: str) -> None:
        self._spec = spec
        self._item = parse(spec)
        self._limiter = FixedWindowRateLimiter(MemoryStorage())

    async def __call__(self, request: Request, response: Response) -> None:
        # RATE_LIMIT_ENABLED=false 供開發與自動化測試使用，
        # 否則固定次數的測試會因限流而隨機失敗
        if not get_settings().rate_limit_enabled:
            return

        key = (client_ip(request), request.scope["route"].path)
        allowed = self._limiter.hit(self._item, *key)
        reset_at, remaining = self._limiter.get_window_stats(self._item, *key)
        headers = {
            "X-RateLimit-Limit": str(self._item.amount),
            "X-RateLimit-Remaining": str(remaining),
            "X-RateLimit-Reset": str(int(reset_at)),
        }
        if not allowed:
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                f"請求過於頻繁，請稍後再試（限制：{self._spec}）",
                headers,
            )
        response.headers.update(headers)
