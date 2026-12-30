"""No coordinates, names or nearby site identifiers."""

from .const import VERSION


async def async_get_config_entry_diagnostics(hass, entry):
    return {"version": VERSION, "success": entry.runtime_data.last_update_success}
