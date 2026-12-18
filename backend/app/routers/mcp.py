"""Swiggy MCP adapter endpoints."""

from fastapi import APIRouter

from app.services.swiggy_mcp_adapter import mcp_adapter

router = APIRouter(prefix="/mcp", tags=["Swiggy MCP Adapter"])


@router.get("/status")
def get_mcp_status() -> dict:
    """Return Swiggy MCP adapter status and documented limitations."""
    return mcp_adapter.get_status()


@router.get("/verify-order/{order_id}")
def verify_order_via_mcp(order_id: str) -> dict:
    """Verify an order ID via the Swiggy MCP adapter (clearly labelled simulated)."""
    return mcp_adapter.verify_order(order_id)
