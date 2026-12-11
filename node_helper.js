/* MagicMirror²
 * Module: MMM-DHT-Sensor
 *
 * By Ricardo Gonzalez https://github.com/ryck/MMM-DHT-Sensor
 * MIT Licensed.
 */

const NodeHelper = require("node_helper");
const Log = require("logger");
let sensor;
let loadError;

try {
	sensor = require("node-dht-sensor");
} catch (error) {
	loadError = error;
	Log.error("MMM-DHT-Sensor: Failed to load node-dht-sensor", error.message);
}

module.exports = NodeHelper.create({
	start: function () {
		Log.log("MMM-DHT-Sensor helper started ...");
		if (!sensor) {
			Log.warn("MMM-DHT-Sensor: node-dht-sensor module unavailable; see the README (npm run rebuild).");
		}
	},
	/**
	 * readSensor()
	 * Reads the sensor and sends the reading (or the reason it failed) back to the module.
	 */
	readSensor: function ({ identifier, sensorPin, sensorType }) {
		const reply = (result) =>
			this.sendSocketNotification("SENSOR_DATA", Object.assign({ identifier }, result));

		if (!sensor) {
			reply({ error: `node-dht-sensor could not be loaded (${loadError?.message.split("\n")[0]}). Try npm run rebuild.` });
			return;
		}

		if (typeof sensorPin !== "number" || typeof sensorType !== "number") {
			Log.warn("MMM-DHT-Sensor: Invalid sensor configuration", { sensorPin, sensorType });
			reply({ error: "Invalid configuration: sensorPin and sensorType must be numbers" });
			return;
		}

		sensor.read(sensorType, sensorPin, (err, temperature, humidity) => {
			if (err) {
				Log.error(`MMM-DHT-Sensor: Sensor read failed (pin ${sensorPin}, type ${sensorType}):`, err.message);
				reply({ error: `Sensor read failed: ${err.message}` });
				return;
			}
			reply({ temperature, humidity });
		});
	},

	//Subclass socketNotificationReceived received.
	socketNotificationReceived: function (notification, payload) {
		if (notification === "GET_SENSOR_DATA") {
			this.readSensor(payload);
		}
	},
});
