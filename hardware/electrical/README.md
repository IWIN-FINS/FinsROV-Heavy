<p align="right"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

# Electrical Wiring & Interface Documentation

[Project Home](../../README.md) · [Build Guide](../../docs/README.md) · [Interactive 3D Enclosure View ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)

This directory contains the wiring diagrams, connector tables, battery/BMS documentation, and annotated hardware photos for FinsROV-Heavy. Pair these tables with the **[Interactive 3D Enclosure Explorer](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)** to inspect real harness routing inside the electronics tube.

## Recommended Starting Guides

- **[Motor & ESC Grouping](../../docs/build/motor-identification.zh-CN.md)** — M1–M8 physical numbering across frame, end cap, adapter board, and dual 4-in-1 ESCs.
- **[Terminal Block Layout (18P / 20P)](../../docs/build/terminal-identification.zh-CN.md)** — Upper 18P lighting & NX 6S distribution vs. lower 20P 12 V pressure sensors, PLC, and CAN.
- **[Pressure Sensor RS-485 Modbus Setup](../../docs/build/05-pressure-sensors.zh-CN.md)** — `115200 / 8N1` register map and address setup (`1–4`).

## Wiring Tables, Diagrams & Component Photos

| Document | Contents |
| --- | --- |
| [System Wiring Overview](system-wiring.zh-CN.md) · [PDF Diagrams](diagrams/system-wiring.pdf?raw=true) | Full system power & signal diagrams, MCU GPIO mapping, harness & terminal CSV/XLSX tables |
| [Electronics Enclosure Interfaces](equipment-wiring.zh-CN.md) · [PDF Diagrams](diagrams/equipment-wiring.pdf?raw=true) | Motor-side (`J-M01`–`J-M08`) and signal-side bulkhead connector definitions |
| [Battery Enclosure Wiring](battery-wiring.zh-CN.md) · [BMS CAN Protocol](battery-can.zh-CN.md) | 6S battery pack specs, main power & charging/CAN bulkhead layout, BMS CAN decoding |
| **Annotated Device Photos** | [Motor & ESC](references/motor-esc/README.zh-CN.md) · [Jetson NX](references/nx-wiring/README.zh-CN.md) · [IMU](references/imu/README.zh-CN.md) · [PLC](references/plc/README.zh-CN.md) · [RS-485](references/rs485/README.zh-CN.md) · [Pressure](references/pressure-rs485/README.zh-CN.md) · [Lighting](references/lighting/README.zh-CN.md) · [Power Distribution](references/power-distribution/README.zh-CN.md) |
