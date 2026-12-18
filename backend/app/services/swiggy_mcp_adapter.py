"""Modular Swiggy MCP Integration Adapter.

No live Swiggy MCP server is connected in this development environment.
All operations are clearly labelled as simulated_adapter responses and never
claim to be live Swiggy production operations.
"""

from datetime import datetime, timezone
from typing import Any


class SwiggyMCPAdapter:
    """Adapter interface for Swiggy MCP capabilities."""

    def __init__(self, live_mcp_available: bool = False) -> None:
        self.live_mcp_available = live_mcp_available
        self.mode = "live_mcp" if live_mcp_available else "simulated_adapter"

    def get_status(self) -> dict[str, Any]:
        """Return current MCP adapter connectivity and capability status."""
        return {
            "live_mcp_available": self.live_mcp_available,
            "mode": self.mode,
            "simulated": not self.live_mcp_available,
            "limitation": (
                "No live Swiggy MCP server is connected in this environment; "
                "using clearly labelled simulated adapter responses."
            ),
            "capabilities": [
                "verify_order_context (simulated)",
                "sync_restaurant_metadata (simulated)",
            ],
            "checked_at": datetime.now(timezone.utc).isoformat(),
        }

    def verify_order(self, order_id: str) -> dict[str, Any]:
        """Simulate verifying an order ID against Swiggy order context."""
        return {
            "order_id": order_id.upper(),
            "simulated": True,
            "mode": self.mode,
            "order_found": order_id.upper().startswith("SWG-"),
            "disclaimer": "Simulated adapter response — not a live Swiggy order lookup.",
        }


mcp_adapter = SwiggyMCPAdapter(live_mcp_available=False)
