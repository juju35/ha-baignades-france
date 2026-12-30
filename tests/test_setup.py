"""Installation, duplicate prevention, sensor state and reload."""

from unittest.mock import patch

from homeassistant import config_entries

from custom_components.baignades_france.const import DOMAIN
from custom_components.baignades_france.diagnostics import async_get_config_entry_diagnostics

from .test_reports import data


async def test_flow(hass, enable_custom_integrations):
    hass.config.latitude = 48
    hass.config.longitude = 2

    async def start():
        return await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})

    with patch("custom_components.baignades_france.coordinator.read_csv", side_effect=data()):
        result = await start()
        created = await hass.config_entries.flow.async_configure(result["flow_id"], {})
        await hass.async_block_till_done()
        entry = created["result"]
        assert (await start())["reason"] == "already_configured"
        state = hass.states.get("sensor.baignades_france")
        assert state.state == "1"
        assert state.attributes["sites"][0]["name"] == "Lake"
        assert await async_get_config_entry_diagnostics(hass, entry) == {"version": "1.0.0", "success": True}
        assert await hass.config_entries.async_unload(entry.entry_id)
