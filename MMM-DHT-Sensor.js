/* MagicMirror²
 * Module: MMM-DHT-Sensor
 *
 * By Ricardo Gonzalez https://github.com/ryck/MMM-DHT-Sensor
 * MIT Licensed.
 */

/* Icons from Lucide (https://lucide.dev): `droplet`, `thermometer-snowflake` and
 * `thermometer-sun` are Lucide's; the level icons reuse their thermometer with graduated
 * bars added for this module.
 * Lucide is ISC licensed:
 *
 * Copyright (c) 2026 Lucide Icons and Contributors
 *
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 *
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */
const ICONS = {
	"thermometer-snowflake":
		'<path d="m10 20-1.25-2.5L6 18" /><path d="M10 4 8.75 6.5 6 6" /><path d="M10.585 15H10" /><path d="M2 12h6.5L10 9" /><path d="M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" /><path d="m4 10 1.5 2L4 14" /><path d="m7 21 3-6-1.5-3" /><path d="m7 3 3 6h2" />',
	"thermometer-quarter":
		'<path d="M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" /><path d="M8 17H10" />',
	"thermometer-half":
		'<path d="M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" /><path d="M8 17H10" /><path d="M6 13H10" />',
	"thermometer-three-quarters":
		'<path d="M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" /><path d="M8 17H10" /><path d="M6 13H10" /><path d="M4 9H10" />',
	"thermometer-full":
		'<path d="M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" /><path d="M8 17H10" /><path d="M6 13H10" /><path d="M4 9H10" /><path d="M2 5H10" />',
	"thermometer-sun":
		'<path d="M12 2v2" /><path d="M12 8a4 4 0 0 0-1.645 7.647" /><path d="M2 12h2" /><path d="M20 14.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z" /><path d="m4.93 4.93 1.41 1.41" /><path d="m6.34 17.66-1.41 1.41" />',
	"droplet":
		'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7" />',
};

Module.register("MMM-DHT-Sensor", {
	defaults: {
		updateInterval: 60 * 60 * 1000, // Every hour.
		initialLoadDelay: 0, // No delay/
		animationSpeed: 1000, // One second.
		units: config.units, // Celsius
		relativeScale: 30,
		debug: false,
		sensorPin: 2,
		sensorType: 22,
		temperatureOffset: 0,
		temperatureOffsetPercent: 0,
		humidityOffset: 0,
		humidityOffsetPercent: 0,
	},

	start: function () {
		this.temperature = null;
		this.celsius = null;
		this.humidity = null;
		this.error = null;
		this.loaded = false;
		this.updateTimer = null;
		Log.info(`Starting module: ${this.name}`);
		this.scheduleUpdate(this.config.initialLoadDelay);
	},

	getStyles: () => ["MMM-DHT-Sensor.css"],

	//Define header for module.
	getHeader: function () {
		return this.data.header;
	},

	// updateSensorData
	updateSensorData: function () {
		if (this.config.debug) {
			Log.info("sendSocketNotification: GET_SENSOR_DATA");
		}
		this.sendSocketNotification("GET_SENSOR_DATA", {
			identifier: this.identifier,
			sensorPin: this.config.sensorPin,
			sensorType: this.config.sensorType,
		});
	},

	/* scheduleUpdate()
	 * Schedule next update.
	 * argument delay number - Milliseconds before next update. If empty, this.config.updateInterval is used.
	 */
	scheduleUpdate: function (delay) {
		const nextLoad =
			typeof delay === "number" && delay >= 0
				? delay
				: this.config.updateInterval;
		clearTimeout(this.updateTimer);
		this.updateTimer = setTimeout(() => {
			this.updateSensorData();
		}, nextLoad);
	},

	processSensorData: function (data) {
		if (typeof data === "undefined" || data === null) {
			return;
		}

		if (this.config.debug) {
			Log.info(data);
		}

		// Show why there is no reading instead of silently keeping old values
		this.loaded = true;
		if (data.error) {
			this.error = data.error;
			this.temperature = null;
			this.celsius = null;
			this.humidity = null;
			this.updateDom(this.config.animationSpeed);
			return;
		}

		const rawTemp = Number.parseFloat(data.temperature);
		const rawHumidity = Number.parseFloat(data.humidity);
		if (Number.isNaN(rawTemp) || Number.isNaN(rawHumidity)) {
			Log.warn("MMM-DHT-Sensor: Invalid sensor payload", data);
			this.error = "Invalid sensor reading";
			this.temperature = null;
			this.celsius = null;
			this.humidity = null;
			this.updateDom(this.config.animationSpeed);
			return;
		}
		this.error = null;

		const roundToTwo = (value) => Math.round(value * 100) / 100;
		const celsius = roundToTwo(rawTemp * (1 + this.config.temperatureOffsetPercent / 100) + this.config.temperatureOffset);
		const humidity = roundToTwo(rawHumidity * (1 + this.config.humidityOffsetPercent / 100) + this.config.humidityOffset);
		this.celsius = celsius;
		this.temperature =
			this.config.units === "imperial"
				? roundToTwo((celsius * 9) / 5 + 32)
				: celsius;
		this.humidity = humidity;

		if (this.temperature !== null) {
			this.sendNotification("INDOOR_TEMPERATURE", this.temperature);
		}
		if (this.humidity !== null) {
			this.sendNotification("INDOOR_HUMIDITY", this.humidity);
		}
		this.updateDom(this.config.animationSpeed);
	},

	// Icons get their own column so the thermometer and the droplet line up
	createIconCell: function (name) {
		const cell = document.createElement("td");
		cell.className = "icon";
		cell.appendChild(this.createIcon(name));
		return cell;
	},

	createIcon: function (name) {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("class", `lucide lucide-${name}`);
		svg.setAttribute("viewBox", "0 0 24 24");
		svg.setAttribute("fill", "none");
		svg.setAttribute("stroke", "currentColor");
		svg.setAttribute("stroke-width", "2");
		svg.setAttribute("stroke-linecap", "round");
		svg.setAttribute("stroke-linejoin", "round");
		svg.setAttribute("aria-hidden", "true");
		svg.innerHTML = ICONS[name]; // static markup from the table above
		return svg;
	},

	// Override dom generator.
	getDom: function () {
		const wrapper = document.createElement("div");

		if (this.config.sensorPin === "") {
			wrapper.textContent = "Please set the GPIO pin number.";
			wrapper.className = "small";
			return wrapper;
		}

		if (this.config.sensorType === "") {
			wrapper.textContent = "Please set the sensor type (11 / 22).";
			wrapper.className = "small";
			return wrapper;
		}

		if (!this.loaded) {
			wrapper.textContent = "Loading sensor data...";
			wrapper.className = "small";
			return wrapper;
		}

		// Start building table.
		const dataTable = document.createElement("table");
		dataTable.className = "small";

		const tempRow = document.createElement("tr");
		const humidRow = document.createElement("tr");

		if (this.temperature != null && this.humidity != null) {
			const temperatureCell = document.createElement("td");
			temperatureCell.className = "data temperature ";

			// Get a 40C ratio value to set the thermometer icon scale.
			// Use °C so the icon level doesn't depend on the display units (°F was always "full")
			const temperatureRatio = this.celsius / this.config.relativeScale;

			let degreeLabel = "";
			switch (this.config.units) {
				case "metric":
					degreeLabel = "C";
					break;
				case "imperial":
					degreeLabel = "F";
					break;
				case "default":
					degreeLabel = "C";
					break;
			}
			// Thermometer icon: snowflake below 0°C, 1-4 bars up to relativeScale, sun above it
			let level = "sun";
			if (temperatureRatio < 0) {
				level = "snowflake";
			} else if (temperatureRatio < 0.25) {
				level = "quarter";
			} else if (temperatureRatio < 0.5) {
				level = "half";
			} else if (temperatureRatio < 0.75) {
				level = "three-quarters";
			} else if (temperatureRatio <= 1) {
				level = "full";
			}
			if (this.config.debug) {
				Log.info(`thermometer-${level} ${this.temperature} - ${temperatureRatio}`);
			}
			temperatureCell.className += `thermometer-${level}`;
			temperatureCell.textContent = `${this.temperature} ${degreeLabel}`;
			tempRow.append(this.createIconCell(`thermometer-${level}`), temperatureCell);

			const humidityCell = document.createElement("td");
			humidityCell.className = "data humidity";
			humidityCell.textContent = `${this.humidity} %`;
			humidRow.append(this.createIconCell("droplet"), humidityCell);

			dataTable.appendChild(tempRow);
			dataTable.appendChild(humidRow);
		} else {
			const row1 = document.createElement("tr");
			dataTable.appendChild(row1);

			const messageCell = document.createElement("td");
			messageCell.textContent = this.error || "No data returned";
			messageCell.className = "bright";
			row1.appendChild(messageCell);
		}
		wrapper.appendChild(dataTable);
		return wrapper;
	},

	socketNotificationReceived: function (notification, payload) {
		if (notification === "SENSOR_DATA" && payload.identifier === this.identifier) {
			this.processSensorData(payload);
			this.scheduleUpdate(this.config.updateInterval);
			if (this.config.debug) {
				Log.info("socketNotificationReceived: SENSOR_DATA");
			}
		}
	},
});
