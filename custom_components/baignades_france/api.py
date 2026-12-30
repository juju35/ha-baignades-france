"""Read the French Ministry of Health annual reports. Never infer today's opening status."""

import csv
import io
import math
from datetime import datetime
from heapq import nsmallest

BASE = "https://static.data.gouv.fr/resources/donnees-de-rapportage-de-la-saison-balneaire-1/"
FILES = (
    "20260709-082704/liste-des-sites-de-baignade-saison-2026-opendata-v1.csv",
    "20260625-080706/saison-balneaire-2025-resultats-danalyses.csv",
    "20260625-080717/saison-balneaire-2025-informations-sur-la-saison.csv",
)


async def read_csv(session, path):
    return await download(session, BASE + path, limit=8 * 1024 * 1024, timeout=40)


async def download(session, url, *, limit, timeout=10, params=None):
    """Bound even chunked or compressed responses."""
    data = bytearray()
    async with session.get(url, params=params, timeout=timeout, allow_redirects=False) as response:
        if response.status != 200:
            raise ValueError("Unexpected report status")
        async for part in response.content.iter_chunked(65536):
            if len(data) + len(part) > limit:
                raise ValueError("Report too large")
            data.extend(part)
    return data


def rows(data, width, column):
    reader = csv.reader(io.StringIO(data.decode("latin1")), delimiter=";")
    header = next(reader, [])
    if len(header) != width or header[4] != column or not header[3].startswith("Code unique"):
        raise ValueError("Unknown report format")
    for row in reader:
        if len(row) == width and row[3]:
            yield row


def distance(lat, lon, row):
    """Haversine distance, kilometres."""
    y, x = (math.radians(float(v.replace(",", "."))) for v in (row[12], row[11]))
    a, b = map(math.radians, (lat, lon))
    if not abs(y) <= math.pi / 2 or not abs(x) <= math.pi:
        raise ValueError("Invalid coordinates")
    h = math.sin((y - a) / 2) ** 2 + math.cos(a) * math.cos(y) * math.sin((x - b) / 2) ** 2
    return 12742 * math.asin(math.sqrt(min(1, h)))


def date(value):
    return datetime.strptime(value, "%d/%m/%Y").date().isoformat()


def measurement(value, status):
    if not value.isdecimal():
        return None
    return ("≤" if status == "Limite de détection" else "") + value


def compare(files, lat, lon, *, lookup=False):
    """Join by official identifiers, including a renamed site's previous code."""
    candidates = []
    for row in rows(files[0], 13, "Précédent code unique d'identification du site de baignade"):
        try:
            km = distance(lat, lon, row)
        except ValueError:
            continue
        if km <= 100:
            candidates.append((km, row))
    sites = {}
    aliases = {}
    for km, row in nsmallest(5, candidates):
        key = row[3]
        sites[key] = {"id": key, "name": row[6][:100], "km": round(km, 1), "samples": [], "closures": []}
        if lookup:
            sites[key]["match"] = (row[2], row[8], float(row[11].replace(",", ".")), float(row[12].replace(",", ".")))
        aliases[row[4] or key] = key
    for row in rows(files[1], 11, "Date du prélèvement"):
        if (site := sites.get(aliases.get(row[3], row[3]))) and row[4] and row[9] != "Prélèvement manquant":
            site["samples"].append(
                {"date": date(row[4]), "enterococci": measurement(row[5], row[7]), "ecoli": measurement(row[6], row[8])}
            )
    for row in rows(files[2], 9, "Type d'événement"):
        if (site := sites.get(aliases.get(row[3], row[3]))) and row[4].startswith("Interdiction ") and row[5]:
            site["closures"].append({"date": date(row[5]), "end": date(row[6]) if row[6] else None})
    for site in sites.values():
        for field in ("samples", "closures"):
            site[field] = sorted(site[field], key=lambda item: item["date"], reverse=True)[:5]
    return list(sites.values())
