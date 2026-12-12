# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [2.1.1] - 2026-12-11

### Fixed

- An invalid reading after a good one kept showing the old values instead of "Invalid sensor reading".
- README: Raspberry Pi 5 rebuild steps now keep the `libgpiod` backend (`npm_config_use_libgpiod=true`) for both `npm install` and `npm run rebuild`.

## [2.1.0] - 2026-12-11

### Added

- `temperatureOffset`, `temperatureOffsetPercent`, `humidityOffset` and `humidityOffsetPercent` options to correct readings from sensors warmed by the mirror's electronics ([#38](https://github.com/ryck/MMM-DHT-Sensor/pull/38), thanks [@Aldarande](https://github.com/Aldarande)).
- [Lucide](https://lucide.dev) icons instead of Font Awesome (bundled SVG, ISC License): `thermometer-snowflake` below 0 °C, a thermometer with 1–4 graduated bars up to `relativeScale`, `thermometer-sun` above it, and `droplet` for humidity. The thermometer and droplet are aligned in their own column. The module no longer loads `font-awesome.css`.
- ESLint setup (`node --run lint`), CHANGELOG and CODE_OF_CONDUCT.

### Fixed

- Errors are shown instead of "Loading sensor data..." forever (or silently stale values): a failed read shows "Sensor read failed: …", and a missing native module shows "node-dht-sensor could not be loaded …".
- Several instances (e.g. sensors on different GPIO pins) no longer receive each other's readings.
- With `units: "imperial"` the thermometer icon was always full; its level is now based on °C.
- The first reading no longer happens twice, and `initialLoadDelay` now works.

### Changed

- `node-dht-sensor` is pinned to `^0.5.6` instead of `latest` (it now bundles bcm2835 and supports the Raspberry Pi 5 via libgpiod); `@electron/rebuild` updated to 4.2.
- `node-dht-sensor`'s native build script is approved in `allowScripts`, so newer npm versions build it during install.
- README: new install instructions (no manual bcm2835 build; Raspberry Pi 5 / libgpiod), Update and Troubleshooting sections, all options documented, notifications are in the module's units, fixed credits and links, MagicMirror² branding.
- `package.json`: `type`, keywords and description.
- Helper logs through MagicMirror²'s logger.
- Styles are scoped to the module (`.MMM-DHT-Sensor .data`).
- README screenshot updated.

## [2.0.1] - 2026-02-17

### Changed

- Replaced the deprecated `electron-rebuild` dev dependency with `@electron/rebuild`.

[2.1.1]: https://github.com/ryck/MMM-DHT-Sensor/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/ryck/MMM-DHT-Sensor/compare/a58a020...v2.1.0
[2.0.1]: https://github.com/ryck/MMM-DHT-Sensor/commit/a58a020
