/*
 * Better Thermostat TRV Card
 *
 * Umschließt die originale "better-thermostat-normal-climate-card" und zeigt
 * darunter je Heizkörperthermostat Temperatur und Ventilposition an.
 * Alle Optionen der Originalkarte werden unverändert durchgereicht.
 */
const CARD_VERSION = "2026.12.0";
const BASE_CARD = "better-thermostat-normal-climate-card";
const CARD = "better-thermostat-trv-card";

// Reihenfolge = Priorität: gemeldete Position vor Heizanforderung vor Vorgabe.
const VALVE_PATTERNS = [
  /^sensor\..*_(ventilstatus|ventilposition|ventiloffnung|valve_position|valve_state|position)$/,
  /^sensor\..*_pi_heating_demand$/,
  /^number\..*_valve_opening_degree$/,
];

// Better Thermostat liefert manche Attribute als Objekt, andere als JSON-Text.
function asObject(value) {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" ? value : {};
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function findTrvs(attributes) {
  const ids = ["calibrator_health", "valve_method", "calibration_balance", "batteries"]
    .flatMap((key) => Object.keys(asObject(attributes[key])))
    .filter((id) => id.startsWith("climate."));
  return [...new Set(ids)].map((entity) => ({ entity }));
}

function findValveEntity(hass, climateId) {
  const deviceId = hass.entities?.[climateId]?.device_id;
  if (!deviceId) return undefined;
  const ids = Object.keys(hass.entities).filter(
    (id) => hass.entities[id].device_id === deviceId && hass.states[id],
  );
  for (const pattern of VALVE_PATTERNS) {
    const match = ids.find((id) => pattern.test(id));
    if (match) return match;
  }
  return undefined;
}

function readTrv(hass, btAttributes, trv) {
  const climate = hass.states[trv.entity];
  const valveEntity = trv.valve ?? findValveEntity(hass, trv.entity);
  const friendlyName = climate?.attributes.friendly_name ?? trv.entity;
  return {
    entity: trv.entity,
    valveEntity,
    name: trv.name ?? (friendlyName.replace(/^thermostat\s+/i, "") || friendlyName),
    temperature: toNumber(
      trv.temperature
        ? hass.states[trv.temperature]?.state
        : climate?.attributes.current_temperature,
    ),
    // Ohne passende Entität: der Wert, den Better Thermostat vorgibt.
    valve: valveEntity
      ? toNumber(hass.states[valveEntity]?.state)
      : toNumber(asObject(btAttributes.calibration_balance)[trv.entity]?.["valve%"]),
  };
}

class BetterThermostatTrvCard extends HTMLElement {
  static async getConfigElement() {
    await customElements.whenDefined(BASE_CARD);
    return customElements.get(BASE_CARD).getConfigElement();
  }

  static async getStubConfig(hass) {
    await customElements.whenDefined(BASE_CARD);
    const stub = await customElements.get(BASE_CARD).getStubConfig(hass);
    return { ...stub, type: `custom:${CARD}` };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        ha-card {
          height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .base { flex: 1; min-height: 0; }
        .base > * {
          --ha-card-background: transparent;
          --ha-card-border-width: 0;
          --ha-card-box-shadow: none;
          --ha-card-backdrop-filter: none;
        }
        .trvs {
          flex: none;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 8px;
          padding: 0 24px 12px;
        }
        .trvs:empty { display: none; }
        .trv { text-align: center; min-width: 0; }
        .name {
          font-size: 12px;
          line-height: 16px;
          color: var(--secondary-text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .values {
          display: flex;
          justify-content: center;
          gap: 12px;
          --mdc-icon-size: 16px;
        }
        button {
          all: unset;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          font-size: 14px;
          line-height: 24px;
          white-space: nowrap;
          color: var(--primary-text-color);
        }
        button:focus-visible { outline: 2px solid var(--primary-color); border-radius: 4px; }
        .open ha-icon { color: var(--state-climate-heat-color, #ff8100); }
      </style>
      <ha-card><div class="base"></div><div class="trvs"></div></ha-card>`;
    this._trvs = this.shadowRoot.querySelector(".trvs");
  }

  setConfig(config) {
    if (!config.entity?.startsWith("climate.")) {
      throw new Error("Bitte eine climate-Entität von Better Thermostat angeben");
    }
    if (config.trvs !== undefined && !Array.isArray(config.trvs)) {
      throw new Error("trvs muss eine Liste sein");
    }
    const { trvs, ...baseConfig } = config;
    this._config = config;
    this._manualTrvs = trvs?.map((trv) =>
      typeof trv === "string" ? { entity: trv } : trv,
    );
    this._baseConfig = { ...baseConfig, type: `custom:${BASE_CARD}` };
    this._rendered = undefined;
    if (this._base) this._base.setConfig(this._baseConfig);
    else this._createBase();
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._base) this._base.hass = hass;
    this._update();
  }

  set preview(preview) {
    this._preview = preview;
    if (this._base) this._base.preview = preview;
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 12, rows: 7, min_columns: 6, min_rows: 5 };
  }

  async _createBase() {
    // Die Originalkarte ist eine eigene Ressource und kann später laden.
    await customElements.whenDefined(BASE_CARD);
    if (this._base) return;
    this._base = document.createElement(BASE_CARD);
    this._base.setConfig(this._baseConfig);
    if (this._preview !== undefined) this._base.preview = this._preview;
    if (this._hass) this._base.hass = this._hass;
    this.shadowRoot.querySelector(".base").append(this._base);
  }

  _update() {
    if (!this._hass || !this._config) return;
    const attributes = this._hass.states[this._config.entity]?.attributes ?? {};
    const rows = (this._manualTrvs ?? findTrvs(attributes)).map((trv) =>
      readTrv(this._hass, attributes, trv),
    );
    const language = this._hass.locale?.language;
    // hass ändert sich bei jeder Entität im System: nur bei neuen Werten zeichnen.
    const key = JSON.stringify([language, rows]);
    if (key === this._rendered) return;
    this._rendered = key;
    this._trvs.replaceChildren(...rows.map((row) => this._renderTrv(row, language)));
  }

  _renderTrv(row, language) {
    const format = (value, digits, unit) =>
      value === undefined
        ? "–"
        : `${value.toLocaleString(language, {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
          })} ${unit}`;
    const unit = this._hass.config?.unit_system?.temperature ?? "°C";

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = name.title = row.name;

    const values = document.createElement("div");
    values.className = "values";
    values.append(
      this._renderValue("mdi:thermometer", format(row.temperature, 1, unit), row.entity,
        `${row.name}: Temperatur`),
      this._renderValue("mdi:valve", format(row.valve, 0, "%"), row.valveEntity ?? row.entity,
        `${row.name}: Ventil`, row.valve > 0),
    );

    const trv = document.createElement("div");
    trv.className = "trv";
    trv.append(name, values);
    return trv;
  }

  _renderValue(iconName, text, entityId, label, open = false) {
    const icon = document.createElement("ha-icon");
    icon.setAttribute("icon", iconName);
    const button = document.createElement("button");
    button.classList.toggle("open", open);
    button.setAttribute("aria-label", `${label} ${text}`);
    button.append(icon, text);
    button.addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId },
          bubbles: true,
          composed: true,
        }),
      ),
    );
    return button;
  }
}

if (!customElements.get(CARD)) {
  console.info(`Better Thermostat TRV Card ${CARD_VERSION}`);
  customElements.define(CARD, BetterThermostatTrvCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: CARD,
    name: "Better Thermostat TRV Card",
    description:
      "Better-Thermostat-Karte mit Temperatur und Ventilposition der Heizkörperthermostate",
  });
}
