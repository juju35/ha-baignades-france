"""Installation, duplicate prevention, sensor state and reload."""

from unittest.mock import patch

from homeassistant import config_entries

from custom_components.baignades_france.const import DOMAIN, VERSION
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
        assert await async_get_config_entry_diagnostics(hass, entry) == {"version": VERSION, "success": True}
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_new_edition(hass, enable_custom_integrations, known_edition):
    """A new edition that cannot be read leaves the one this version knows, with its year."""
    hass.config.latitude = 48
    hass.config.longitude = 2
    for files, year in (([b"new columns", *data()[1:], *data()], 2025), (data(), 2026)):
        known_edition.return_value = [(2026, ("a", "b", "c")), (2025, ("d", "e", "f"))]
        with patch("custom_components.baignades_france.coordinator.read_csv", side_effect=files):
            flow = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
            created = await hass.config_entries.flow.async_configure(flow["flow_id"], {})
            await hass.async_block_till_done()
        state = hass.states.get("sensor.baignades_france")
        assert (state.state, state.attributes["report_year"]) == ("1", year)
        await hass.config_entries.async_remove(created["result"].entry_id)
