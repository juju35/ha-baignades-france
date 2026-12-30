"""One shared report per installation."""

import csv
import logging
from datetime import timedelta

from aiohttp import ClientError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import FILES, compare, read_csv
from .const import DOMAIN


class BathingCoordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        super().__init__(
            hass,
            logging.getLogger(__name__),
            name=DOMAIN,
            config_entry=entry,
            update_interval=timedelta(days=7),
            always_update=False,
        )

    async def _async_update_data(self):
        try:
            session = async_get_clientsession(self.hass)
            files = [await read_csv(session, path) for path in FILES]
            config = self.hass.config
            return await self.hass.async_add_executor_job(compare, files, config.latitude, config.longitude)
        except (ClientError, TimeoutError, ValueError, csv.Error) as err:
            raise UpdateFailed("Cannot load annual bathing water reports") from err
