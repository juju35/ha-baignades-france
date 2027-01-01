# ha-baignades-france

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-baignades-france/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-baignades-france/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-baignades-france/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-baignades-france/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-baignades-france/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-baignades-france/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-baignades-france)](https://github.com/juju35/ha-baignades-france/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-baignades-france/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/custom_components/baignades_france/brand/icon.png" alt="Baignades France" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-baignades-france">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Compare nearby bathing sites in France and open a site to inspect sample dates and reported closures. Enable the Ministry feed to see this season’s published results and reported bans. **Neither a good sample nor a missing warning confirms permission to swim.** Check local notices and lifeguard instructions before swimming.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-baignades-france&category=integration)

| Card | Type | View |
|---|---|---|
| Baignades France | `custom:baignades-card` | Nearby sites and individual records |
| Baignades France Mini | `custom:baignades-mini-card` | Collapsible summary and the same detail view |

<p><img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/comparison.png" width="310" alt="Site comparison"> <img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/history.png" width="310" alt="Site history"></p>

## Features

### Baignades France
Select a site to review its five most recent published samples and up to five reported closure periods. The site list and the historical reports are the latest editions published by the Ministry. Optional Ministry bulletins appear above them, with their own dates. Missing records are shown explicitly. A past closure does not indicate a current ban.

The grade badge describes the sample. A separate dated warning identifies a reported ban. The lighthouse shows a red flag only for an in-season restriction on the official map. A grey flag does not confirm that swimming is permitted.

### Baignades France Mini
Use the round button at the top right of the beach hut header to browse sites. Click outside to collapse it.

## Prerequisites

Home Assistant 2025.8 or later, an internet connection and a configured home location within 100 km of a listed site to see results.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-baignades-france&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-baignades-france` — Type: **Integration**
3. Open **Baignades France** and click **Install**
4. Restart Home Assistant

The integration loads the dashboard cards automatically. Refresh the browser after restarting Home Assistant.


### Manual

1. Download `baignades_france.zip` from the [latest release](https://github.com/juju35/ha-baignades-france/releases/latest) (the repository alone does not hold the built cards)
2. Unzip it into `/config/custom_components/baignades_france/`
3. Restart Home Assistant
<!-- ha-marketplace:exclude-end -->

## Configuration

Open **Settings → Devices & services → Add integration → Baignades France**. The comparison uses Home Assistant’s location locally. The national data service receives no home coordinates. **All users who can read the sensor see site names and distances, which can reveal the approximate location of your home.** Consider this before confirming setup.

### Ministry bulletins (optional)

Select **Ministry bulletins** during setup or open **Settings → Devices & services → Baignades France → Configure**. The option is off by default. It queries the [Ministry map](https://baignades.sante.gouv.fr/baignades/navigMap.do?idCarte=fra) and up to five official site pages every 30 minutes during the bathing season, and every 12 hours once all of them are closed for the season. Before the map of a new year is published, the card shows the last season. Requests include department and public site identifiers. They can reveal the approximate area to the provider. Home coordinates are never sent.

Select a site to see its official page, the time the source was checked, individual sample dates and any reported bans. **Checked** means the integration fetched the page or map at this time. The authority may have updated it much earlier. This service is polled and has no guaranteed publication delay. Local orders may be absent or lifted before the page changes.

- **Not reported** means the Ministry has listed a sample without a grade. Earlier results remain in the detail view.
- **Ban reported** describes a published notice. An omitted end date does not establish that the ban is still in force. The red flag appears only for a map restriction during the published season.
- **Outside season** keeps the dated notice visible without a current alert. **Unavailable** means a source or match failed. A map warning can still appear when the detail page fails.

### Dashboard cards

```yaml
type: custom:baignades-card
entity: sensor.baignades_france
```

```yaml
type: custom:baignades-mini-card
entity: sensor.baignades_france
```

| Option | Default | Editor | Applies to |
|---|---|---|---|
| `entity` | First visible Baignades France sensor | Visual or YAML | both |
| `title` | Localized heading | Visual or YAML | both |
| `animations` | `true` | Visual or YAML. The flag flies, the boat rocks and the water shimmers. `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them | both |
| `illustration_theme` | Home Assistant theme | Visual or YAML, `auto`, `day` or `night` | both |

### Entities and diagnostics

The sensor counts up to five sites within 100 km. Its attributes hold the report year and nearby records. With bulletins enabled, each site also has a `bulletin` object. Inspect `checked`, `season`, `flagged`, `results` and `notices` together. A failed lookup returns `unavailable`. A failed detail page sets `partial`. Distances are straight-line kilometres. No actions, events or custom repairs are registered. Diagnostics contain the version and update success only.

## Screenshots

### Comparison

<img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/comparison.png" width="340" alt="comparison">
<img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/comparison-dark.png" width="340" alt="comparison-dark">

### History

<img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/history.png" width="340" alt="history">
<img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/history-dark.png" width="340" alt="history-dark">

### Mini

<img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/mini.png" width="340" alt="mini">
<img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/mini-dark.png" width="340" alt="mini-dark">

### Animations

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/seaside.gif" alt="the flag flies, the boat rocks and the water shimmers, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-baignades-france/main/screenshots/seaside-dark.gif" alt="the flag flies, the boat rocks and the water shimmers, dark" width="380"> |

## How it works

The historical comparison reads three [French Ministry of Health reports](https://www.data.gouv.fr/datasets/donnees-de-rapportage-de-la-saison-balneaire-1) at setup and weekly. The data.gouv.fr catalogue tells which editions are the latest. If it does not answer, or if a new file has another format, the integration reads the 2026 site list and the 2025 reports. The optional feed follows the calendar year for sites in the directory. Coverage depends on the public map and page format. A unique match requires the same department, town, site name and nearby site coordinates. An unavailable source is reported as unavailable. A missing sample or an empty closure list tells you nothing about current swimming conditions.

Sites are matched by current and previous identifiers. E. coli and intestinal enterococci (ENT) are reported per 100 mL. The ≤ symbol marks the laboratory detection limit. A dash indicates a missing value.

To debug:

```yaml
logger:
  logs:
    custom_components.baignades_france: debug
```

## Development

```bash
npm ci
npx playwright install chromium
npm test
npm run split
npm run screenshots
python scripts/check_screenshots.py
python -m pip install -r requirements_test.txt
python -m pytest
```

The Python integration lives in `custom_components/baignades_france`. The build assembles the modules in `src/baignades-card` into the frontend. The release splits the languages, minifies the JavaScript with esbuild and adds precompressed copies to the archive. The Screenshots workflow renders English mock data in both themes and commits the results on the PR branch.

### Releasing

1. Align the version in `manifest.json`, `const.py` and `BAIGNADES_CARD_VERSION` in `src/baignades-card/core.js`.
2. Document the version and date in the [changelog](https://github.com/juju35/ha-baignades-france/blob/main/CHANGELOG.md).
3. After merge, the owner runs the Release workflow manually.

## Translations

The integration and the cards follow the language of Home Assistant.

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-baignades-france/blob/main/LICENSE)

Dashboard glyphs from [Material Design Icons](https://pictogrammers.com/library/mdi/) by Pictogrammers are distributed under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
