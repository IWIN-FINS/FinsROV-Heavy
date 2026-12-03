<p align="right"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

<p align="center">
  <img src="media/finsrov-heavy-hero.png" alt="FinsROV-Heavy open-frame remotely operated vehicle" width="100%">
</p>

<h1 align="center">FinsROV-Heavy</h1>

<p align="center">
  <strong>Open-Source 8-Thruster ROV Platform for Teleoperation & Underwater Robotics Research</strong>
</p>

<p align="center">
  <a href="https://iwin-fins.github.io/FinsROV-Heavy/"><strong>Interactive 3D Viewer</strong></a> ·
  <a href="docs/README.md">Build Guide</a> ·
  <a href="#hardware--cad">Hardware & BOM</a> ·
  <a href="#firmware--software">Firmware & Software</a> ·
  <a href="#paper--citation">Paper & Citation</a>
</p>

---

**FinsROV-Heavy** is an open-frame remotely operated vehicle (ROV) developed by the **IWIN-FINS Lab**. Equipped with 4 horizontal and 4 vertical thrusters, a **RoboMaster Type A** motion controller, and an onboard **NVIDIA Jetson Orin NX**, it provides a reproducible hardware and software platform for both joystick teleoperation and underwater state-estimation / inertial odometry research.

To make replication straightforward, this repository combines **illustrated step-by-step documentation** with **interactive 3D Gaussian Splatting (3DGS) reconstructions** of the assembled vehicle and electronics enclosure, allowing builders to inspect real-world component placement and wiring directly in the browser.

## System Overview

### Key Specifications

| Subsystem | Configuration |
| --- | --- |
| **Propulsion** | 8× HYDROCEAN `MOT-P75-170` underwater thrusters (4 horizontal vectored + 4 vertical; 4 CW + 4 CCW) |
| **ESCs** | 2× 4-in-1 BLHeli_32 brushless ESCs (bidirectional DShot, 30.5 mm mounting) + custom ESC adapter PCBs |
| **Motion Controller** | DJI RoboMaster Development Board Type A (`STM32F427IIH6`) |
| **Onboard Computer** | NVIDIA Jetson Orin NX on DM-Orin-NX-CB-V2.1 carrier board |
| **Sensors** | WHEELTEC `H30` IMU (UART7) · 4× `PCM300Y` RS-485 pressure sensors (UART8, 115200 bps) · SUBLAB stereo USB camera |
| **Lighting & Tether** | 3× subsea LED lights (3 independent PWM channels) · Power-Line Carrier (PLC) Ethernet tether |
| **Power System** | 6S Li-ion battery pack (`16.8–25.2 V`) + custom `LM5069` soft-start & overcurrent protection board (`EC-07`) |
| **Enclosures & Frame** | Open aluminum sheet-metal frame + PVC buoyancy blocks + 115-series acrylic electronics tube & aluminum battery tube |

### System Architecture

```mermaid
flowchart LR
    PC["Surface PC<br/>(Joystick / Telemetry / Video)"]
    PLC["PLC Ethernet Tether<br/>192.168.0.1 ↔ 192.168.0.2"]
    NX["Jetson Orin NX<br/>Video Stream + Control Bridge"]
    CAM["Stereo USB Camera"]
    MCU["RoboMaster Type A<br/>STM32F427"]
    ESC["2× 4-in-1 ESCs<br/>DShot"]
    THR["8× P75 Thrusters<br/>M1–M8"]
    IMU["H30 IMU<br/>UART7 · 921600"]
    PRS["4× Pressure Sensors<br/>UART8 · RS-485 · 115200"]
    LGT["3× Subsea Lights<br/>Independent PWM"]
    PWR["6S Battery → LM5069 Power Board"]

    PC <--> PLC <--> NX
    CAM --> NX
    NX <-->|"UART3"| MCU
    MCU --> ESC --> THR
    IMU --> MCU
    PRS <-->|"20P Terminal"| MCU
    MCU -->|"18P Terminal"| LGT
    PWR -.->|"6S / 12V / 5V"| NX & MCU & ESC & LGT
```

## Interactive 3D Hardware & Wiring Explorer

Inspect the actual assembled robot and internal electronics layout before cutting a single wire. Our web viewer renders **3D Gaussian Splatting (`.spz`)** captures of the real hardware and links key components directly to their corresponding wiring and setup guides.

| Vehicle Assembly (`#/robot`) | Electronics Enclosure (`#/equipment`) |
| :---: | :---: |
| [<img src="web/public/media/robot-poster.jpg" alt="3D Gaussian Splatting preview of the FinsROV-Heavy vehicle" height="260">](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) | [<img src="web/public/media/equipment-poster.jpg" alt="3D Gaussian Splatting preview of the electronics enclosure" height="260">](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| [Open Vehicle 3D View ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) | [Open Electronics Enclosure 3D View ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |

> **Launch directly:** [Online 3D Viewer](https://iwin-fins.github.io/FinsROV-Heavy/) · [Guided Wiring Tasks](https://iwin-fins.github.io/FinsROV-Heavy/#/wiring) · [Local Viewer Setup (`web/`)](web/README.zh-CN.md)

## Build Roadmap

Follow these stages to replicate FinsROV-Heavy from scratch:

1. **Order Parts & Fabricate Hardware** — Review the CAD assemblies and BOMs, fabricate the CNC end caps, sheet-metal frame plates, buoyancy blocks, FDM mounts, and custom PCBs.
2. **Assemble Frame & Enclosures** — Build the open frame, mount buoyancy blocks and thrusters, and stack the internal electronics brackets.
3. **Wire the Electronics Enclosure** — Use the [3D Explorer](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) alongside the [motor/ESC guide](docs/build/motor-identification.zh-CN.md) and [terminal block guide](docs/build/terminal-identification.zh-CN.md) to label and route all harnesses.
4. **Flash Firmware & Configure Sensors** — Build and flash the default `SUB` firmware onto RoboMaster A, and set the four pressure sensors to Modbus addresses `1–4` at `115200` bps ([guide](docs/build/05-pressure-sensors.zh-CN.md)).
5. **Set Up Jetson & Run** — Configure the direct Ethernet link (`192.168.0.1` ↔ `192.168.0.2`) and start the control bridge and H.264 video stream ([guide](docs/build/06-jetson.zh-CN.md)).

➡️ **Start here:** [Full Build Documentation (`docs/`)](docs/README.md) · [中文复刻教程目录](docs/README.zh-CN.md)

## Hardware & CAD

### Complete Assemblies & BOMs

| Assembly | 3D CAD (STEP) | Bill of Materials |
| --- | --- | --- |
| **Vehicle Body** — frame, enclosures, thrusters, buoyancy blocks, camera, lights, sensors | [Download STEP · 9.7 MiB](hardware/cad/主体装配.step?raw=true) | [Preview CSV](hardware/bom/BOM.csv) · [Download Excel](hardware/bom/BOM.xlsx?raw=true) |
| **Electronics Enclosure** — MCU, Jetson Orin NX, power board, ESCs, connectors, internal mounts | [Download ZIP · 26.2 MiB](hardware/cad/舱内装配.step.zip?raw=true) | [Preview CSV](hardware/bom/BOM-electronics.csv) · [Download Excel](hardware/bom/BOM-electronics.xlsx?raw=true) |

> [!NOTE]
> Both BOM spreadsheets are currently written in Chinese. Quantities in `BOM.csv` are per vehicle, and quantities in `BOM-electronics.csv` are per electronics enclosure. Rows `REF-01`–`REF-04` in the electronics BOM cross-reference enclosure parts already counted in `BOM.csv`—do not double-order them.

### Mechanical Parts, PCBs & Wiring

- **Mechanical Fabrication (`hardware/mechanical/`)**: [Mechanical File Index](hardware/mechanical/README.md) · [All 65 Part Models](hardware/mechanical/FILES.md) — CNC aluminum end caps, 6 mm sheet-metal frame plates (`V2`), custom buoyancy blocks, and FDM-printed mounts indexed by BOM ID.
- **Power Protection Board (`EC-07`, LM5069)**: [EasyEDA Open-Source Project](https://oshwhub.com/gan_ju/lm5069-dian-yuan-huan-qi-dong-yu-guo-liu-bao-hu-ban) · [Gerber Fabrication ZIP](hardware/pcb/PowerBoard.zip?raw=true) · [Board Guide & Interactive BOM](docs/build/03-power-board.zh-CN.md)
  > [!IMPORTANT]
  > **`R12` is removed in the final EDA design** — leave `R12` unpopulated during assembly even if it appears in the earlier interactive BOM export.
- **ESC Adapter PCBs (`EC-08` / `EC-09`)**: [All PCB Files](hardware/pcb/README.md) · [ESC Adapter Fabrication Archives](hardware/pcb/esc-adapter/README.zh-CN.md)
- **Electrical Wiring (`hardware/electrical/`)**: [Wiring Documentation](hardware/electrical/README.md) · [Motor & ESC Grouping](docs/build/motor-identification.zh-CN.md) · [Terminal Block Layout](docs/build/terminal-identification.zh-CN.md)
  - **Upper 18P terminal block**: 3× subsea lights + NX 6S power distribution, with 3 independent PWM channels (do not short PWM lines together).
  - **Lower 20P terminal block**: 4× RS-485 pressure sensors (`115200 / 8N1`, powered by 12 V from RoboMaster A), plus PLC and battery CAN pairs.

## Firmware & Software

### Recommended Default Stack (Joystick Teleoperation)

For standard ROV builds and joystick operation, use the **SUB** software stack:

| Layer | Directory / Guide | Role |
| --- | --- | --- |
| **Embedded Firmware** | [`firmware/SUB/`](firmware/SUB/) · [Firmware Guide](firmware/README.md) | Default STM32F427 firmware with joystick control, attitude/depth hold, and light control |
| **Jetson Scripts** | [`software/jetson/`](software/jetson/README.md) | `V5StreamerNX.py` (UDP ↔ UART control/telemetry bridge) & `GStreamerTest.py` (H.264/RTP camera stream) |
| **Network & Setup** | [`docs/build/06-jetson.zh-CN.md`](docs/build/06-jetson.zh-CN.md) | Static Ethernet setup (`192.168.0.1` / `192.168.0.2`), serial & camera checks, systemd autostart |

Quick clone & build (Windows, with CMake 3.21+, Ninja, and Arm Compiler 6 on `PATH` in an ASCII path without spaces):

```powershell
git clone --recurse-submodules https://github.com/IWIN-FINS/FinsROV-Heavy.git
cd FinsROV-Heavy
cmake -S firmware/SUB -B build/SUB -G Ninja
cmake --build build/SUB --target Robomaster_A --parallel
```

### Research & Experimental Configurations

In addition to the default SUB stack, this repository includes two optional firmware/software configurations for research:

| Configuration | Location | Description |
| --- | --- | --- |
| **Inertial Odometry Firmware** | [`firmware/inertial-odometry/`](firmware/inertial-odometry/) | High-rate telemetry (IMU, 4× depth, 8× thruster RPM & throttle, battery voltage, timestamps) for underwater odometry experiments (`USART3 @ 460800`) |
| **MAVLink 2 Integration Stack** | [`firmware/integrated/`](firmware/integrated/) · [`docs/software/pc-nx-mcu.zh-CN.md`](docs/software/pc-nx-mcu.zh-CN.md) | Experimental `fins_bridge` + integrated MCU build paired with [NXTelemetryMonitor (`5ebe00e`)](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188) for multimode/trajectory control development |

> [!TIP]
> The default **SUB** stack and the experimental **MAVLink 2** stack use different serial/UDP protocols—always pair matching firmware, Jetson scripts, and ground-station software.

## Repository Structure

```text
FinsROV-Heavy/
├── docs/          # Illustrated build guides, sensor/network setup & vendor manuals
├── hardware/      # STEP assemblies, BOMs, 65 mechanical part models, PCBs & wiring docs
├── firmware/      # STM32F427 embedded firmware (SUB default, inertial-odometry, integrated)
├── software/      # Jetson Orin NX control bridge, GStreamer video scripts & systemd units
├── protocol/      # MAVLink dialect definitions & test vectors for the integrated stack
├── web/           # Interactive 3D Gaussian Splatting (3DGS) viewer source & GitHub Pages site
└── media/         # Project showcase imagery
```

## Paper & Citation

FinsROV-Heavy serves as the open-source experimental platform for our underwater inertial odometry research at the **IWIN-FINS Lab**.

<!-- Replace the placeholder entries below with the published paper title, authors, venue/arXiv link, and BibTeX -->
> **Paper:** *[Paper Title — Link / arXiv / DOI to be added]*

```bibtex
@article{finsrov_heavy_2026,
  title   = {TODO: Add Paper Title},
  author  = {TODO: Add Authors},
  journal = {TODO: Venue / arXiv},
  year    = {2026}
}
```

## License

- **Hardware designs, documentation, host scripts & web viewer:** [MIT License](LICENSE)
- **Embedded firmware (`FineSUB`):** MPL-2.0 License (see [Firmware Licensing](firmware/README.md#license) and third-party notices in each source directory)
