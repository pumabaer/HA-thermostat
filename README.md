# HA-thermostat

Lovelace-Karte für [Better Thermostat](https://github.com/KartoffelToby/better_thermostat).
Sie zeigt die originale Karte unverändert an und ergänzt darunter je
Heizkörperthermostat **Temperatur** und **Ventilposition**. Es werden keine
zusätzlichen Helfer oder Sensoren benötigt.

Voraussetzung: [better-thermostat-ui-card](https://github.com/KartoffelToby/better-thermostat-ui-card)
ist installiert (getestet mit 3.4.0).

## Installation

1. `dist/better-thermostat-trv-card.js` nach `/config/www/` kopieren.
2. Unter Einstellungen → Dashboards → Ressourcen hinzufügen:
   `/local/better-thermostat-trv-card.js?v=1`, Typ „JavaScript-Modul“.
   Nach jeder Änderung der Datei `v` hochzählen, sonst bleibt die alte Version im Cache.
3. In der bestehenden Karte den `type` ändern und eine Zeile mehr Höhe geben:

```yaml
type: custom:better-thermostat-trv-card
entity: climate.wohnzimmer
grid_options:
  columns: 12
  rows: 7
# alle übrigen Optionen der Originalkarte bleiben unverändert
```

## Thermostate

Die Thermostate werden aus den Attributen der Better-Thermostat-Entität gelesen,
die Ventilposition aus einer Entität desselben Geräts (`*_ventilstatus`,
`*_valve_position`, `*_pi_heating_demand`, `*_valve_opening_degree` u. a.).
Gibt es keine, wird der von Better Thermostat vorgegebene Wert angezeigt.

Bei Bedarf lässt sich alles von Hand festlegen:

```yaml
trvs:
  - entity: climate.thermostat_links
    name: Links                              # optional
    temperature: sensor.heizkoerper_links    # optional
    valve: sensor.thermostat_links_ventil    # optional
```

## Hinweis zur Temperatur

Angezeigt wird, was das Thermostat meldet. Bekommt es die Raumtemperatur von einem
externen Fühler (Sonoff TRVZB mit `temperature_sensor_select: remote_temperature`),
meldet es diesen Wert zurück und nicht die am Heizkörper gemessene Temperatur.
