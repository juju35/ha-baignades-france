"""Public data contract, limits and translations."""

import json
from pathlib import Path
from unittest.mock import MagicMock

import pytest

from custom_components.baignades_france.api import compare, read_csv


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
