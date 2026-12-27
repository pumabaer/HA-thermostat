# Better Thermostat TRV Card

<img src="images/icon.png" alt="Better Thermostat TRV Card" height="80">

**[English](#english) · [Deutsch](#deutsch)**

---

## English

Extends the climate card of [Better Thermostat](https://github.com/KartoffelToby/better_thermostat) with the
**temperature and valve position of every radiator thermostat (TRV)** – for one or more radiators per room.

<img src="images/preview.png" width="450" alt="Better Thermostat TRV Card">

### What the card shows

- **The original card**, unchanged: operation, appearance and all options stay the same.
- **Temperature and valve position** of each radiator thermostat below it. The valve icon is coloured while the valve is open.
- **Details on tap:** tapping a value opens the entity behind it.

The thermostats of a room are detected automatically, no additional helpers or sensors are needed.

### Installation

Requires the [Better Thermostat UI Card](https://github.com/KartoffelToby/better-thermostat-ui-card) (tested with 3.4.0).

<!-- ha-marketplace:exclude-start -->

[![Open in the Marketplace of your Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=pumabaer&repository=HA-thermostat&category=plugin)

The Marketplace needs a connection to GitHub as long as this repository is not in the catalog.

**Marketplace / HACS:** add `https://github.com/pumabaer/HA-thermostat` as a custom repository (type *Dashboard*) and install it.

**Manual:** copy `dist/better-thermostat-trv-card.js` to `/config/www/` and add it as a dashboard resource (`/local/better-thermostat-trv-card.js`, *JavaScript module*).

<!-- ha-marketplace:exclude-end -->

### Configuration

Add the card via *Add card → Better Thermostat TRV Card* and set it up in the familiar editor of the original card.

For an existing Better Thermostat card, changing the `type` and adding one row of height is enough:

```yaml
type: custom:better-thermostat-trv-card
entity: climate.living_room
name: Living room
grid_options:
  columns: 12
  rows: 7
```

#### Options

All options of the original card, plus (YAML only):

| Option | Meaning |
|---|---|
| `trvs` | List of the thermostats shown (default: detected automatically) |
| `trvs[].entity` | Climate entity of the thermostat (required) |
| `trvs[].name` | Displayed name (default: name of the entity without "Thermostat" in front) |
| `trvs[].temperature` | Sensor for the temperature (default: current temperature of the thermostat) |
| `trvs[].valve` | Entity for the valve position in % (default: detected automatically) |

```yaml
trvs:
  - entity: climate.thermostat_left
    name: Left
  - entity: climate.thermostat_right
    name: Right
    valve: sensor.thermostat_right_valve
```

#### Valve position

The card searches the entities of the same device in this order:

1. reported position, e.g. `sensor.*_valve_position`
2. heating demand: `sensor.*_pi_heating_demand`
3. configured opening: `number.*_valve_opening_degree`

If there is none, the value requested by Better Thermostat is shown.

### Notes

- The card shows the temperature the thermostat reports. If the thermostat uses an external room sensor, it may report
  that value instead of its own measurement (e.g. Sonoff TRVZB with `remote_temperature`).
- "–" means that the entity is unavailable or has no numeric value.

### Versions

Version numbers follow the Home Assistant scheme **year.month.patch**. Every version is a GitHub release.

### Thanks

Many thanks to **[KartoffelToby](https://github.com/KartoffelToby)** for Better Thermostat and the
[Better Thermostat UI Card](https://github.com/KartoffelToby/better-thermostat-ui-card) this card builds on.

### License

[MIT](LICENSE)

---

## Deutsch

Erweitert die Klimakarte von [Better Thermostat](https://github.com/KartoffelToby/better_thermostat) um
**Temperatur und Ventilposition jedes Heizkörperthermostats** – für einen oder mehrere Heizkörper pro Raum.

<img src="images/preview.png" width="450" alt="Better Thermostat TRV Card">

### Was die Karte zeigt

- **Die Originalkarte**, unverändert: Bedienung, Aussehen und alle Optionen bleiben gleich.
- **Temperatur und Ventilposition** jedes Heizkörperthermostats darunter. Das Ventilsymbol ist farbig, solange das Ventil geöffnet ist.
- **Details per Tipp:** Tippen auf einen Wert öffnet die zugehörige Entität.

Die Thermostate eines Raums werden automatisch erkannt, zusätzliche Helfer oder Sensoren sind nicht nötig.

### Installation

Benötigt die [Better Thermostat UI Card](https://github.com/KartoffelToby/better-thermostat-ui-card) (getestet mit 3.4.0).

<!-- ha-marketplace:exclude-start -->

[![Im Marketplace deines Home Assistant öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=pumabaer&repository=HA-thermostat&category=plugin)

Der Marketplace braucht eine Verbindung zu GitHub, solange dieses Repository nicht im Katalog steht.

**Marketplace / HACS:** `https://github.com/pumabaer/HA-thermostat` als benutzerdefiniertes Repository (Typ *Dashboard*) hinzufügen und installieren.

**Manuell:** `dist/better-thermostat-trv-card.js` nach `/config/www/` kopieren und als Dashboard-Ressource (`/local/better-thermostat-trv-card.js`, *JavaScript-Modul*) eintragen.

<!-- ha-marketplace:exclude-end -->

### Konfiguration

Die Karte über *Karte hinzufügen → Better Thermostat TRV Card* einfügen und im gewohnten Editor der Originalkarte einrichten.

Bei einer vorhandenen Better-Thermostat-Karte genügt es, den `type` zu ändern und eine Zeile mehr Höhe zu geben:

```yaml
type: custom:better-thermostat-trv-card
entity: climate.wohnzimmer
name: Wohnzimmer
grid_options:
  columns: 12
  rows: 7
```

#### Optionen

Alle Optionen der Originalkarte, zusätzlich (nur per YAML):

| Option | Bedeutung |
|---|---|
| `trvs` | Liste der angezeigten Thermostate (Standard: automatisch erkannt) |
| `trvs[].entity` | Klima-Entität des Thermostats (erforderlich) |
| `trvs[].name` | Angezeigter Name (Standard: Name der Entität ohne vorangestelltes „Thermostat“) |
| `trvs[].temperature` | Sensor für die Temperatur (Standard: aktuelle Temperatur des Thermostats) |
| `trvs[].valve` | Entität für die Ventilposition in % (Standard: automatisch erkannt) |

```yaml
trvs:
  - entity: climate.thermostat_links
    name: Links
  - entity: climate.thermostat_rechts
    name: Rechts
    valve: sensor.thermostat_rechts_ventil
```

#### Ventilposition

Die Karte sucht unter den Entitäten desselben Geräts, in dieser Reihenfolge:

1. gemeldete Position, z. B. `sensor.*_valve_position` oder `sensor.*_ventilstatus`
2. Heizanforderung: `sensor.*_pi_heating_demand`
3. eingestellte Öffnung: `number.*_valve_opening_degree`

Ist keine davon vorhanden, wird der von Better Thermostat vorgegebene Wert angezeigt.

### Hinweise

- Die Karte zeigt die Temperatur, die das Thermostat meldet. Nutzt es einen externen Raumfühler, kann es dessen Wert
  statt der eigenen Messung melden (z. B. Sonoff TRVZB mit `remote_temperature`).
- „–“ bedeutet, dass die Entität nicht verfügbar ist oder keinen Zahlenwert liefert.

### Versionen

Die Versionsnummer folgt dem Schema von Home Assistant: **Jahr.Monat.Patch**. Jede Version ist ein GitHub-Release.

### Danke

Ein großes Dankeschön an **[KartoffelToby](https://github.com/KartoffelToby)** für Better Thermostat und die
[Better Thermostat UI Card](https://github.com/KartoffelToby/better-thermostat-ui-card), auf der diese Karte aufbaut.

### Lizenz

[MIT](LICENSE)
