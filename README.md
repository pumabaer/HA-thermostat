# Better Thermostat TRV Card

[![Release](https://img.shields.io/github/v/release/pumabaer/HA-thermostat)](https://github.com/pumabaer/HA-thermostat/releases)

Erweitert die Klimakarte von [Better Thermostat](https://github.com/KartoffelToby/better_thermostat)
um **Temperatur und Ventilposition jedes Heizkörperthermostats** – für einen oder mehrere Heizkörper pro Raum.

![Vorschau mit Beispielwerten](images/preview.png)

## Funktionen

- **Originalkarte bleibt erhalten:** Bedienung, Aussehen und alle Optionen sind unverändert, die neuen Werte stehen darunter.
- **Automatische Erkennung:** Die Thermostate eines Raums werden aus der Better-Thermostat-Entität gelesen.
- **Ventil auf einen Blick:** Das Symbol ist farbig, sobald das Ventil geöffnet ist.
- **Details per Tipp:** Ein Tipp auf einen Wert öffnet die zugehörige Entität.
- **Keine Helfer nötig:** Es müssen keine zusätzlichen Sensoren angelegt werden.

## Voraussetzungen

- [Better Thermostat](https://github.com/KartoffelToby/better_thermostat)
- [Better Thermostat UI Card](https://github.com/KartoffelToby/better-thermostat-ui-card) (getestet mit 3.4.0)

## Installation

### Marketplace / HACS

1. `https://github.com/pumabaer/HA-thermostat` als benutzerdefiniertes Repository vom Typ *Dashboard* hinzufügen.
2. **Better Thermostat TRV Card** installieren.
3. Den Browser neu laden.

### Manuell

1. `better-thermostat-trv-card.js` aus dem Ordner `dist` nach `/config/www/` kopieren.
2. `/local/better-thermostat-trv-card.js?v=1` als Dashboard-Ressource vom Typ *JavaScript-Modul* eintragen.
   Nach einem Update die Zahl hinter `v=` erhöhen, damit der Browser die neue Version lädt.

## Konfiguration

In einer vorhandenen Better-Thermostat-Karte genügt es, den `type` zu ändern und eine Zeile mehr Höhe zu geben:

```yaml
type: custom:better-thermostat-trv-card
entity: climate.wohnzimmer
name: Wohnzimmer
grid_options:
  columns: 12
  rows: 7
```

### Optionen

Zusätzlich zu allen Optionen der Originalkarte:

| Option | Bedeutung | Standard |
|---|---|---|
| `trvs` | Liste der angezeigten Thermostate | automatisch erkannt |
| `trvs[].entity` | Klima-Entität des Thermostats | erforderlich |
| `trvs[].name` | Angezeigter Name | Name der Entität ohne „Thermostat“ |
| `trvs[].temperature` | Sensor für die Temperatur | `current_temperature` des Thermostats |
| `trvs[].valve` | Entität für die Ventilposition in % | automatisch erkannt |

```yaml
type: custom:better-thermostat-trv-card
entity: climate.wohnzimmer
trvs:
  - entity: climate.thermostat_links
    name: Links
  - entity: climate.thermostat_rechts
    name: Rechts
    valve: sensor.thermostat_rechts_ventil
```

### Erkennung der Ventilposition

Gesucht wird unter den Entitäten desselben Geräts, in dieser Reihenfolge:

1. gemeldete Position, z. B. `sensor.*_valve_position` oder `sensor.*_ventilstatus`
2. Heizanforderung: `sensor.*_pi_heating_demand`
3. eingestellte Öffnung: `number.*_valve_opening_degree`

Ist keine davon vorhanden, zeigt die Karte den von Better Thermostat vorgegebenen Wert.

## Häufige Fragen

**Warum zeigen Thermostat und Raum dieselbe Temperatur?**
Die Karte zeigt, was das Thermostat meldet. Nutzt es einen externen Raumfühler, meldet es dessen Wert zurück
und nicht die eigene Messung am Heizkörper. Das betrifft z. B. den Sonoff TRVZB mit der Einstellung `remote_temperature`.

**Warum steht dort „–“?**
Die Entität ist nicht verfügbar oder liefert keinen Zahlenwert.

## Danke

Diese Karte baut auf der [Better Thermostat UI Card](https://github.com/KartoffelToby/better-thermostat-ui-card)
von [KartoffelToby](https://github.com/KartoffelToby) auf und benötigt sie zur Anzeige.
