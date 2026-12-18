# Swiggy MCP Integration & Adapter Documentation

## Environment Inspection

During Layer 9 development, the available toolset in the development environment was inspected. No live Swiggy MCP server or Swiggy MCP tools are connected or authorized in this environment.

## Modular Integration Adapter

To keep FoodTrust ready for live Swiggy MCP integration without fabricating live operations:

1. **Adapter (`backend/app/services/swiggy_mcp_adapter.py`)**: Defines `SwiggyMCPAdapter` with methods for:
   - `get_status()` — reports `live_mcp_available: False` and `mode: "simulated_adapter"`.
   - `verify_order(order_id)` — clearly labelled simulated order-context lookup for complaint verification.
   - `sync_restaurant_metadata(restaurant_slug)` — clearly labelled simulated restaurant metadata sync.
2. **Transparency**: Every response includes `"simulated": True` and an explicit disclaimer that operations are simulated until a live Swiggy MCP server is connected.
