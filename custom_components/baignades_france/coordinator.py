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

from .api import YEAR, compare, editions, read_csv
from .bulletin import enrich, off_season
from .const import DOMAIN

WEEK = timedelta(days=7)
IN_SEASON = timedelta(minutes=30)
OFF_SEASON = timedelta(hours=12)


class BathingCoordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        self.bulletins = entry.options.get("bulletins", False)
        self.report_year = YEAR
        self._directory = None
        self._refresh_at = 0
        self._next_request = 0
        super().__init__(
            hass,
            logging.getLogger(__name__),
            name=DOMAIN,
            config_entry=entry,
            update_interval=IN_SEASON if self.bulletins else WEEK,
            always_update=False,
        )

    async def _read_reports(self, session):
        """The latest edition published or, when it cannot be read, the one this version knows."""
        config = self.hass.config
        choices = await editions(session)
        for year, paths in choices:
            try:
                files = [await read_csv(session, path) for path in paths]
                return year, await self.hass.async_add_executor_job(
                    partial(compare, files, config.latitude, config.longitude, lookup=self.bulletins)
                )
            except (ClientError, TimeoutError, ValueError, IndexError, csv.Error):
                if paths == choices[-1][1]:
                    raise

    async def _async_update_data(self):
        session = async_get_clientsession(self.hass)
        if self._directory is None or monotonic() >= self._refresh_at:
            try:
                self.report_year, self._directory = await self._read_reports(session)
                self._refresh_at = monotonic() + WEEK.total_seconds() - 60
            except (ClientError, TimeoutError, ValueError, IndexError, csv.Error) as err:
                if self._directory is None:
                    raise UpdateFailed("Cannot load annual bathing water reports") from err
                self._refresh_at = monotonic() + 3600
        if not self.bulletins:
            return self._directory
        if self.data is not None and monotonic() < self._next_request:
            return self.data
        reports = await enrich(session, self._directory, dt_util.now())
        self._next_request = monotonic() + 300
        self.update_interval = OFF_SEASON if off_season(reports) else IN_SEASON
        return [{key: value for key, value in site.items() if key != "match"} for site in reports]
