"""Weekly directory and optional Ministry bulletins."""

import csv
import logging
from datetime import timedelta
from functools import partial
from time import monotonic

from aiohttp import ClientError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import FILES, compare, read_csv
from .bulletin import enrich
from .const import DOMAIN

WEEK = timedelta(days=7)


class BathingCoordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        self.bulletins = entry.options.get("bulletins", False)
        self._directory = None
        self._refresh_at = 0
        self._next_request = 0
        super().__init__(
            hass,
            logging.getLogger(__name__),
            name=DOMAIN,
            config_entry=entry,
            update_interval=timedelta(minutes=30) if self.bulletins else WEEK,
            always_update=False,
        )

    async def _async_update_data(self):
        session = async_get_clientsession(self.hass)
        if self._directory is None or monotonic() >= self._refresh_at:
            try:
                files = [await read_csv(session, path) for path in FILES]
                config = self.hass.config
                self._directory = await self.hass.async_add_executor_job(
                    partial(compare, files, config.latitude, config.longitude, lookup=self.bulletins)
                )
                self._refresh_at = monotonic() + WEEK.total_seconds() - 60
            except (ClientError, TimeoutError, ValueError, csv.Error) as err:
                if self._directory is None:
                    raise UpdateFailed("Cannot load annual bathing water reports") from err
                self._refresh_at = monotonic() + 3600
        if not self.bulletins:
            return self._directory
        if self.data is not None and monotonic() < self._next_request:
            return self.data
        reports = await enrich(session, self._directory, dt_util.now())
        self._next_request = monotonic() + 300
        return [{key: value for key, value in site.items() if key != "match"} for site in reports]
