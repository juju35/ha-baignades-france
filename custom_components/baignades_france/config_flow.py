"""Opt-in for the public site requests."""

import voluptuous as vol
from homeassistant.config_entries import ConfigFlow, OptionsFlowWithReload
from homeassistant.core import callback

from .const import DOMAIN


def schema(enabled):
    return vol.Schema({vol.Optional("bulletins", default=enabled): bool})


class BaignadesConfigFlow(ConfigFlow, domain=DOMAIN):
    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return BaignadesOptions()

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is None:
            return self.async_show_form(step_id="user", data_schema=schema(False))
        return self.async_create_entry(title="Baignades France", data={}, options=user_input)


class BaignadesOptions(OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        if user_input is None:
            return self.async_show_form(
                step_id="init", data_schema=schema(self.config_entry.options.get("bulletins", False))
            )
        return self.async_create_entry(data=user_input)
