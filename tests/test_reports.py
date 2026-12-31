"""Public data contract, limits and translations."""

import json
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

from custom_components.baignades_france.api import BASE, FILES, YEAR, compare, editions, newest, read_csv


def data():
    return [
        s.encode("latin1")
        for s in (
            "a;b;c;Code unique;Précédent code unique d'identification du site de baignade;f;g;h;i;j;k;l;m\n"
            "2026;;;new;old;;Lake;;;;;2,1;48\n2026;;;far;;;Far;;;;;5;45\n",
            "a;b;c;Code unique;Date du prélèvement;f;g;h;i;j;k\n"
            "2025;;;old;01/06/2025;10;20;;;;\n2025;;;old;02/07/2025;15;33;Limite de détection;;;\n",
            "a;b;c;Code unique;Type d'événement;f;g;h;i\n"
            "2025;;;old;Saison balnéaire;01/06/2025;30/08/2025;;\n"
            "2025;;;old;Interdiction sanitaire;02/07/2025;03/07/2025;;\n",
        )
    ]


def test_join():
    (site,) = compare(data(), 48, 2)
    assert site["km"] == 7.4
    assert site["samples"][0] == {"date": "2025-07-02", "enterococci": "≤15", "ecoli": "33"}
    assert site["closures"] == [{"date": "2025-07-02", "end": "2025-07-03"}]
    assert compare(data(), 20, 40) == []


def test_schema():
    with pytest.raises(ValueError):
        compare([b"html"], 0, 0)


async def test_limit():
    session = MagicMock()
    response = MagicMock(status=200)
    session.get.return_value.__aenter__.return_value = response
    response.content.iter_chunked.return_value.__aiter__.return_value = [b"x" * 65536] * 129
    with pytest.raises(ValueError, match="too large"):
        await read_csv(session, "example")


def test_translations():
    def keys(d):
        return {k: keys(v) for k, v in d.items()} if isinstance(d, dict) else bool(d)

    folder = Path("custom_components/baignades_france/translations")
    files = list(folder.glob("*.json"))
    assert len(files) == 22
    assert all(keys(json.loads(p.read_text())) == keys(json.loads((folder / "en.json").read_text())) for p in files)


def resource(title, path):
    return {"title": title, "url": path if "://" in path else BASE + path}


CATALOGUE = {
    "resources": [
        resource("saison-balneaire-2026-liste-des-sites-de-baignade.csv", FILES[0]),
        resource("Saison balnéaire 2025_résultats d'analyses.csv", FILES[1]),
        resource("Saison balnéaire 2025_informations sur la saison.csv", FILES[2]),
        resource("Saison balnéaire 2025_caractéristiques des sites de baignade.csv", "1/other.csv"),
        resource("saison-balneaire-2025-liste-des-sites-de-baignade.csv", "1/sites-2025.csv"),
        resource("saison-balneaire-2024-resultats-danalyses.csv", "1/samples-2024.csv"),
        resource("saison-balneaire-2024-informations-sur-la-saison.csv", "1/seasons-2024.csv"),
    ]
}


def test_newest_edition():
    """The titles of today, then those of a season published in part, then whole."""
    assert newest(CATALOGUE) == (YEAR, FILES)
    samples = resource("saison-balneaire-2026-resultats-danalyses.csv", "2/samples.csv")
    partly = {"resources": [samples, *CATALOGUE["resources"]]}
    assert newest(partly) == (YEAR, FILES)
    seasons = resource("Saison balnéaire 2026_informations sur la saison.csv", "2/seasons.csv")
    whole = {"resources": [seasons, *partly["resources"]]}
    assert newest(whole) == (2026, (FILES[0], "2/samples.csv", "2/seasons.csv"))
    elsewhere = resource("saison-balneaire-2027-liste-des-sites-de-baignade.csv", "https://example.com/a.csv")
    assert newest({"resources": [elsewhere, *CATALOGUE["resources"]]}) == (YEAR, FILES)


@pytest.mark.parametrize(
    "answer", [TimeoutError(), b"html", b"[]", b'{"resources": []}', json.dumps(CATALOGUE).encode()]
)
async def test_known_edition(answer):
    """The edition of this version is read when the catalogue says nothing else."""
    with patch("custom_components.baignades_france.api.download", side_effect=[answer]):
        assert await editions(None) == [(YEAR, FILES)]
