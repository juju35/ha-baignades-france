"""Read the Ministry's public map and dated bathing-site bulletins.

The map flag is a publication, not evidence that an order remains in force.
Never infer permission from its absence or from an individual water sample.
"""

import asyncio
import json
import re
from datetime import date
from html.parser import HTMLParser
from urllib.parse import urlencode

from aiohttp import ClientError

from .api import date as parse_day
from .api import download

MAP = "https://sigmas.social.gouv.fr/server/rest/services/baignades/"
PAGE = "https://baignades.sante.gouv.fr/baignades/consultSite.do"
OVERSEAS = {"971": "gua", "972": "mar", "973": "guy", "974": "reu", "976": "may"}
GRADES = {"Bon": "good", "Moyen": "fair", "Mauvais": "poor", "Non renseigné": "pending"}
ERRORS = (AttributeError, ValueError, TypeError, KeyError, TimeoutError, ClientError, RecursionError)


class BulletinParser(HTMLParser):
    """Only sample cells and ban headings. Ignore the legend and free text."""

    def __init__(self):
        super().__init__()
        self.kind = None
        self.content = []
        self.samples = []
        self.bans = []

    def handle_starttag(self, tag, attrs):
        if tag != "td":
            return
        classes = (dict(attrs).get("class") or "").split()
        self.kind = None
        if "texte_titre_interdiction" in classes:
            self.kind = "ban"
        elif "cadre_dotted" in classes and any(c.startswith("fond") for c in classes):
            self.kind = "sample"
        self.content = []

    def handle_data(self, data):
        if self.kind:
            self.content.append(data)

    def handle_endtag(self, tag):
        if tag != "td" or not self.kind:
            return
        text = " ".join(" ".join(self.content).split())
        days = re.findall(r"\b[0-9]{2}/[0-9]{2}/[0-9]{4}\b", text)
        if days and self.kind == "ban" and text.startswith("Interdiction de baignade"):
            self.bans.append({"date": parse_day(days[0]), "end": parse_day(days[1]) if len(days) > 1 else None})
        elif days and self.kind == "sample":
            grade = text.partition(days[0])[2].strip()
            if grade in GRADES:
                self.samples.append({"date": parse_day(days[0]), "grade": GRADES[grade]})
        self.kind = None


def parse_page(data, code, year):
    text = data.decode("latin1")
    if f"site={code}&plv=no&annee={year}" not in text:
        raise ValueError("Site or season mismatch")
    parser = BulletinParser()
    parser.feed(text)
    parser.close()
    if not parser.samples and not parser.bans:
        raise ValueError("No readable bulletin")
    samples = [r for r in parser.samples if r["date"].startswith(f"{year}-")]
    return {
        "results": sorted(samples, key=lambda r: r["date"], reverse=True)[:5],
        "notices": sorted(parser.bans, key=lambda r: r["date"], reverse=True)[:5],
    }


def match_site(site, features, year):
    """Require a unique match on department, commune, name and public coordinates."""
    dept, town, x, y = site["match"]
    matches = []
    for feature in features:
        a = feature["attributes"]
        point = feature["geometry"]
        if (a["dptddass"], a["annee"]) != (dept, year):
            continue
        if (
            a["lsite"].strip().casefold() != site["name"].strip().casefold()
            or a["lcom"].strip().casefold() != town.strip().casefold()
        ):
            continue
        if abs(point["x"] - x) < 0.0005 and abs(point["y"] - y) < 0.0005 and re.fullmatch(r"[0-9]{6}", a["isite"]):
            matches.append(a)
    if len(matches) != 1:
        raise ValueError("Ambiguous or missing site")
    return matches[0]


async def directory(session, dept, year):
    if not re.fullmatch(r"[0-9]{3}|02[AB]", dept):
        raise ValueError("Invalid department")
    region = OVERSEAS.get(dept, "fra")
    url = f"{MAP}{region}_vue_baignade/MapServer/5/query"
    params = {
        "where": f"annee={year} AND dptddass='{dept}'",
        "f": "json",
        "outSR": "4326",
        "outFields": "lsite,lcom,dptddass,isite,annee,class_nat,dtdebsai,dtfinsai",
    }
    payload = json.loads(await download(session, url, params=params, limit=1024 * 1024))
    if payload.get("exceededTransferLimit") or not isinstance(payload.get("features"), list):
        raise ValueError("Incomplete map")
    return payload["features"]


async def latest_directory(session, dept, year):
    """The sites of this year or, before its map is published, those of the season before."""
    for season in (year, year - 1):
        if features := await directory(session, dept, season):
            return season, features
    return year, []


async def bulletin(session, site, features, today, year):
    dept = site["match"][0]
    a = match_site(site, features, year)
    code = dept + a["isite"]
    params = {"dptddass": dept, "plv": "no", "idCarte": OVERSEAS.get(dept, "fra"), "annee": year, "site": code}
    url = PAGE + "?" + urlencode(params)
    item = {"url": url, "flagged": a.get("class_nat") == "I", "season": None, "results": [], "notices": []}
    if a.get("dtdebsai") and a.get("dtfinsai"):
        start = date.fromisoformat(a["dtdebsai"][:10])
        end = date.fromisoformat(a["dtfinsai"][:10])
        item["season"] = start <= today <= end
    try:
        data = await download(session, url, limit=512 * 1024)
        item.update(await asyncio.to_thread(parse_page, data, code, year))
    except ERRORS:
        item["partial"] = True
    return item


async def enrich(session, sites, now):
    """Share one map request per department. Fail independently and never carry stale alerts forward."""
    maps = {}
    output = []
    for site in sites:
        dept = site["match"][0]
        if dept not in maps:
            try:
                maps[dept] = await latest_directory(session, dept, now.year)
            except ERRORS:
                maps[dept] = (now.year, [])
        try:
            year, features = maps[dept]
            item = await bulletin(session, site, features, now.date(), year)
            item["checked"] = now.isoformat(timespec="minutes")
        except ERRORS:
            item = {"unavailable": True}
        output.append({**site, "bulletin": item})
    return output


def off_season(sites):
    """Every site answered, and none is open for bathing: nothing new is published before the next season."""
    return bool(sites) and all(site["bulletin"].get("season") is False for site in sites)
