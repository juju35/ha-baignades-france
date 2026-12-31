"""One bounded comparison sensor."""

from homeassistant.components.sensor import SensorEntity
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([BathingSites(entry.runtime_data)])


class BathingSites(CoordinatorEntity, SensorEntity):
    _attr_unique_id = DOMAIN
    _attr_name = "Baignades France"
    _attr_icon = "mdi:waves"
    _unrecorded_attributes = frozenset({"sites"})

    @property
    def native_value(self):
        return len(self.coordinator.data)

    @property
    def extra_state_attributes(self):
        return {"sites": self.coordinator.data, "report_year": self.coordinator.report_year}
