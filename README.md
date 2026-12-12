# MMM-DHT-Sensor

This is a module for [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror).

This module gets data from DHT11, DHT22 and AM2302 sensors.

![](MMM-DHT-Sensor.png)

### Icons

The thermometer shows how warm it is relative to `relativeScale`, using [Lucide](https://lucide.dev)'s `thermometer-snowflake` / `thermometer-sun` and matching level icons (plus Lucide's `droplet` for humidity):

![](screenshots/icons.png)

| Icon | Temperature |
| --- | --- |
| snowflake | below 0 °C |
| 1 bar | 0 – 25% of `relativeScale` |
| 2 bars | 25 – 50% |
| 3 bars | 50 – 75% |
| 4 bars | 75 – 100% |
| sun | above `relativeScale` |

## Installation

The module uses [node-dht-sensor](https://github.com/momenso/node-dht-sensor), a native module that is compiled during installation.

### Raspberry Pi 1 – 4

`node-dht-sensor` includes the [bcm2835](http://www.airspayce.com/mikem/bcm2835/) library it needs, so no extra system packages are required:

```bash
cd ~/MagicMirror/modules
git clone https://github.com/ryck/MMM-DHT-Sensor
cd MMM-DHT-Sensor
npm ci --omit=dev
```

### Raspberry Pi 5 (and other boards with libgpiod)

The Pi 5 can't use bcm2835. Install the `libgpiod` headers first and build with `libgpiod`:

```bash
sudo apt-get update
sudo apt-get install -y libgpiod-dev pkg-config
cd ~/MagicMirror/modules
git clone https://github.com/ryck/MMM-DHT-Sensor
cd MMM-DHT-Sensor
npm ci --omit=dev --use_libgpiod=true
```

## Update

```bash
cd ~/MagicMirror/modules/MMM-DHT-Sensor
git pull
npm ci --omit=dev   # add --use_libgpiod=true on a Raspberry Pi 5
```

## Config

The entry in `config.js` can include the following options:

| Option                     | Description |
| -------------------------- | ----------- |
| `sensorPin`                | **Required** This is the GPIO pin the sensor is connected to. **Note:** This is not the hardware pin number.<br><br>**Type:** `integer` |
| `sensorType`               | **Required** This is the sensor type. It should work for DHT11, DHT22 and AM2302 sensors<br><br>**Type:** `integer`<br> **Possible values:** `11` for DHT11 or `22` for DHT22 / AM2302 |
| `units`                    | What units to use.<br><br>**Type:** `string`<br>**Possible values:** `metric` = Celsius, `imperial` = Fahrenheit <br> **Default value:** `config.units` (from your MagicMirror² config) |
| `updateInterval`           | How often the sensor data is updated. (Milliseconds)<br><br>**Type:** `integer`<br>**Default value:** `60 * 60 * 1000` (1 hour) |
| `relativeScale`            | Temperature (in °C) at which the thermometer icon shows 4 bars; above it the icon becomes a sun. See [Icons](#icons).<br><br>**Type:** `integer`<br>**Default value:** `30` |
| `temperatureOffset`        | Fixed correction added to the temperature, in °C (e.g. `-3` if the sensor is warmed by the mirror's electronics).<br><br>**Type:** `number`<br>**Default value:** `0` |
| `temperatureOffsetPercent` | Percentage correction applied to the temperature.<br><br>**Type:** `number`<br>**Default value:** `0` |
| `humidityOffset`           | Fixed correction added to the humidity, in %.<br><br>**Type:** `number`<br>**Default value:** `0` |
| `humidityOffsetPercent`    | Percentage correction applied to the humidity (e.g. `-5` if the sensor reads 5% too high).<br><br>**Type:** `number`<br>**Default value:** `0` |
| `initialLoadDelay`         | The initial delay before the first reading. (Milliseconds) <br><br>**Type:** `integer`<br>**Default value:** `0` |
| `animationSpeed`           | Speed of the update animation. (Milliseconds) <br><br>**Type:** `integer`<br>**Possible values:** `0` - `5000` <br> **Default value:** `1000` (1 second) |
| `debug`                    | Show debug information. <br><br> **Possible values:** `true` or `false` <br> **Default value:** `false` |

Offsets are applied as `raw * (1 + offsetPercent / 100) + offset`, before converting to Fahrenheit.

Here is an example of an entry in `config.js`

```js
{
	module: "MMM-DHT-Sensor",
	position: "top_right",
	header: "Upstairs",
	config: {
		sensorPin: 2,
		sensorType: 22,
		updateInterval: 60 * 60 * 1000,
		units: "metric",
		relativeScale: 35,
		temperatureOffset: 0,
		humidityOffset: 0,
	}
},
```

You can add the module more than once (e.g. one per sensor on different GPIO pins); each instance shows its own sensor.

## Notes

- A good resource to know the GPIO/Hardware pin number is [pinout.xyz](https://pinout.xyz/).

## Notifications

This module sends the following notifications after each reading, which the default `weather` module shows as indoor values:

- **INDOOR_TEMPERATURE** (number) Temperature in the module's `units` (°C for `metric`, °F for `imperial`)
- **INDOOR_HUMIDITY** (number) Relative humidity (%)

## Troubleshooting

If the module shows **"node-dht-sensor could not be loaded"**, or you get an error like this:

```
The module '.../MMM-DHT-Sensor/node_modules/node-dht-sensor/build/Release/node_dht_sensor.node'
was compiled against a different Node.js version using
NODE_MODULE_VERSION 48. This version of Node.js requires
NODE_MODULE_VERSION 53.
```

the native module was built for a different Node.js / Electron version. Rebuild it for MagicMirror²'s Electron.

Raspberry Pi 1 – 4:

```bash
cd ~/MagicMirror/modules/MMM-DHT-Sensor
npm install
npm run rebuild
```

Raspberry Pi 5 (keep the `libgpiod` backend for both steps; without it the rebuild falls back to bcm2835, which doesn't work on a Pi 5):

```bash
cd ~/MagicMirror/modules/MMM-DHT-Sensor
npm_config_use_libgpiod=true npm install
npm_config_use_libgpiod=true npm run rebuild
```

If the module shows **"Sensor read failed"**, check the wiring, `sensorPin` (GPIO number, not the physical pin) and `sensorType`.

## Dependencies

- [node-dht-sensor](https://github.com/momenso/node-dht-sensor) (installed via `npm ci`)

## Thanks To...

- [Prasanth Sasikumar](https://github.com/prasanthsasikumar) for the [MMM-Temperature-Humidity](https://github.com/prasanthsasikumar/MMM-Temperature-Humidity) module, which I used as reference.
- [Nick Wootton](https://github.com/nwootton) for the [MMM-UKLiveBusStopInfo](https://github.com/nwootton/MMM-UKLiveBusStopInfo) module, which I used as reference.
- [Nigel Daniels](https://github.com/nigel-daniels/) for the [MMM-Tube-Status](https://github.com/nigel-daniels/MMM-Tube-Status) module, which I used as reference.
- [Lucide](https://lucide.dev) for the `droplet`, `thermometer-snowflake` and `thermometer-sun` icons and the thermometer used by the level icons (ISC License).
- [Michael Teeuw](https://github.com/MichMich) for the [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror/) framework that made this module possible.
