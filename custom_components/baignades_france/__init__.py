"""Baignades France."""

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform

from .const import DOMAIN, VERSION
from .coordinator import BathingCoordinator


async def async_setup(hass, config):
    url = f"/{DOMAIN}/frontend"
    await hass.http.async_register_static_paths([StaticPathConfig(url, str(Path(__file__).parent / "frontend"), False)])
    add_extra_js_url(hass, f"{url}/baignades-card.js?v={VERSION}")
    return True


async def async_setup_entry(hass, entry):
    coordinator = BathingCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, [Platform.SENSOR])
    return True


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, [Platform.SENSOR])
