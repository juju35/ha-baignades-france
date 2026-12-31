"""Ministry bulletins, matching, outage and scope."""

from datetime import UTC, datetime
from unittest.mock import patch

import pytest
from homeassistant import config_entries

from custom_components.baignades_france.bulletin import enrich, match_site, off_season, parse_page
from custom_components.baignades_france.const import DOMAIN

from .test_reports import data

SITE = {"match": ("035", "Town", 2.0, 48.0), "name": "Lake"}
ROW = {
    "attributes": {
        "annee": 2026,
        "isite": "001234",
        "dptddass": "035",
        "lcom": "Town",
        "lsite": "Lake",
        "class_nat": "I",
        "dtdebsai": "2026-06-01 00:00:00",
        "dtfinsai": "2026-09-10 00:00:00",
    },
    "geometry": {"x": 2.0, "y": 48.0},
}
PAGE = """<a href="?site=035001234&plv=no&annee=2026">Print</a>
<td>Interdiction temporaire de baignades</td>
<td class="texte_titre_interdiction">Interdiction de baignade du 15/07/2026</td>
<td class="cadre_dotted fondBon"><strong>16/07/2026</strong><br>Bon</td>
<td class="cadre_dotted fondNon renseigné"><strong>17/07/2026</strong>Non renseigné</td>""".encode("latin1")


def test_bulletin():
    item = parse_page(PAGE, "035001234", 2026)
    assert item["results"] == [{"date": "2026-07-17", "grade": "pending"}, {"date": "2026-07-16", "grade": "good"}]
    assert item["notices"] == [{"date": "2026-07-15", "end": None}]
    with pytest.raises(ValueError):
        parse_page(PAGE, "035123456", 2026)
    with pytest.raises(ValueError):
        parse_page(PAGE, "035001234", 2025)


@pytest.mark.parametrize("features", [[], [ROW, ROW], [{**ROW, "geometry": {"x": 2, "y": 49}}]])
def test_ambiguous(features):
    with pytest.raises(ValueError):
        match_site(SITE, features, 2026)


async def test_partial():
    with (
        patch("custom_components.baignades_france.bulletin.directory", return_value=[ROW]) as fetch,
        patch("custom_components.baignades_france.bulletin.download", side_effect=[PAGE, TimeoutError]),
    ):
        first, second = await enrich(None, [SITE, SITE], datetime(2026, 12, 30, tzinfo=UTC))
        fetch.assert_awaited_once()
        assert first["bulletin"]["season"] is False
        assert first["bulletin"]["flagged"]
        assert second["bulletin"]["flagged"] and second["bulletin"]["partial"]
        assert not second["bulletin"]["results"]
    with patch("custom_components.baignades_france.bulletin.directory", side_effect=TimeoutError):
        result = await enrich(None, [SITE], datetime(2026, 7, 17, tzinfo=UTC))
        assert result[0]["bulletin"] == {"unavailable": True}


async def test_winter():
    """Before the map of the year, the last season is shown, and asked for less often."""
    asked = []

    async def directory(session, dept, year):
        asked.append(year)
        return [ROW] if year == 2026 else []

    with (
        patch("custom_components.baignades_france.bulletin.directory", side_effect=directory),
        patch("custom_components.baignades_france.bulletin.download", return_value=PAGE),
    ):
        sites = await enrich(None, [SITE, SITE], datetime(2027, 1, 2, tzinfo=UTC))
        assert asked == [2027, 2026]
        assert sites[0]["bulletin"]["season"] is False
        assert "annee=2026" in sites[0]["bulletin"]["url"]
        assert sites[0]["bulletin"]["results"][0]["date"] == "2026-07-17"
        assert off_season(sites)
        summer = await enrich(None, [SITE], datetime(2026, 7, 17, tzinfo=UTC))
        assert not off_season(summer)
    assert not off_season([])
    assert not off_season([{"bulletin": {"unavailable": True}}])


async def test_toggle(hass, enable_custom_integrations):
    hass.config.latitude = 48
    hass.config.longitude = 2
    with (
        patch("custom_components.baignades_france.coordinator.read_csv", side_effect=data() * 2),
        patch("custom_components.baignades_france.bulletin.directory", side_effect=TimeoutError) as fetch,
    ):
        flow = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
        result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"bulletins": True})
        await hass.async_block_till_done()
        entry = result["result"]

        def site():
            return hass.states.get("sensor.baignades_france").attributes["sites"][0]

        assert "match" not in site() and site()["bulletin"]["unavailable"]
        await entry.runtime_data.async_refresh()
        fetch.assert_awaited_once()
        options = await hass.config_entries.options.async_init(entry.entry_id)
        await hass.config_entries.options.async_configure(options["flow_id"], {"bulletins": False})
        await hass.async_block_till_done()
        assert "bulletin" not in site()
        assert await hass.config_entries.async_unload(entry.entry_id)
