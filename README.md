<p align="right"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

![Front-left view of FinsROV-Heavy, with the camera between the yellow buoyancy blocks and thrusters inside the open frame.](media/finsrov-heavy-hero.png)

# FinsROV-Heavy

FinsROV-Heavy is the open-frame remotely operated vehicle (ROV) used in our underwater inertial odometry experiments. Four horizontal and four vertical thrusters provide propulsion. A RoboMaster Type A controller sends time-stamped IMU readings, depth readings from four pressure sensors, and measured thruster speeds to an onboard Jetson Orin NX.

## Reproduction tasks

The [task index](docs/README.md) covers model lookup, disconnected motor identification, terminal-row identification, pressure Modbus operations and Ethernet checks. Each task states its conditions. [Interactive model website](https://iwin-fins.github.io/FinsROV-Heavy/) · [Website documentation](web/README.zh-CN.md)

## Hardware files

| Assembly | CAD model | Bill of materials |
| --- | --- | --- |
| **Vehicle body** — frame, enclosures, thrusters, buoyancy blocks, camera, lights and external sensors | [Download STEP · 9.7 MiB](hardware/cad/主体装配.step?raw=true) | [Preview CSV](hardware/bom/BOM.csv) · [Download Excel](hardware/bom/BOM.xlsx?raw=true) |
| **Electronics enclosure** — controller, onboard computer, power distribution, speed controllers, connectors and mounting hardware | [Download zipped STEP · 26.2 MiB](hardware/cad/舱内装配.step.zip?raw=true) | [Preview CSV](hardware/bom/BOM-electronics.csv) · [Download Excel](hardware/bom/BOM-electronics.xlsx?raw=true) |

Both bills of materials (BOMs) are in Chinese. The body BOM lists quantities per vehicle, and the electronics BOM lists quantities per enclosure.

### Fabrication drawings and part models

[Mechanical file index](hardware/mechanical/README.md) · [All 65 source files](hardware/mechanical/FILES.md)

Find CNC end caps, frame plates, buoyancy blocks, FDM mounts and internal mounting parts by BOM ID. The index records matching models and the revision history of the archived files.

### Electrical evidence

[Electrical archives](hardware/electrical/README.md) preserve source records. The author confirmed the upper 18-position lighting row, lower 20-position pressure row and default pressure communication at 115200. See the [Modbus task](docs/build/05-pressure-sensors.zh-CN.md). Logical records are not physical connector pinout instructions.

### Power protection board (EC-07)

The LM5069 board provides soft start and overcurrent protection. The author confirms that R12 was removed from the final EDA design. The repository preserves a fabrication ZIP and a historical interactive BOM that still lists R12. The historical export is presented as a design archive.

[Open the EasyEDA project](https://oshwhub.com/gan_ju/lm5069-dian-yuan-huan-qi-dong-yu-guo-liu-bao-hu-ban) · [Download PCB fabrication files](hardware/pcb/PowerBoard.zip?raw=true) · [Design archive and interactive BOM](docs/build/03-power-board.zh-CN.md)

[All PCB files](hardware/pcb/README.md) · [ESC adapter fabrication archives and board-local nets](hardware/pcb/esc-adapter/README.zh-CN.md). The original exports were archived on 2026-11-30; the archive contains design files rather than physical assembly or mating-pin measurements.

## Embedded firmware

**SUB is the default firmware for joystick operation.** The inertial-odometry and MAVLink integration versions remain optional experimental configurations.

| Version | Use |
| --- | --- |
| [SUB](firmware/SUB/) | Default: joystick operation and the control assistance already implemented in this snapshot |
| [Inertial odometry](firmware/inertial-odometry/) | Inertial odometry experiments and expanded sensor/actuator telemetry |
| [MAVLink integration build](firmware/integrated/) | New NX bridge and pinned ground-station protocol; host-interface and simulated execution tests recorded |

The two legacy snapshots record their FineSUB source commits and pin their dependencies. The integration build reuses the experimental snapshot with a separate control task and protocol adapter. See the build instructions and host protocol settings before selecting a version. [Firmware guide](firmware/README.md)

FineSUB firmware uses the MPL-2.0 licenses included in its source directories. Third-party components carry their own license notices. [Firmware licensing](firmware/README.md#license)

## Jetson software

[Script and protocol documentation](software/jetson/README.md) describes the implementations. The [Ethernet task](docs/build/06-jetson.zh-CN.md) checks a direct connection between running systems. SUB and MAVLink protocols cannot be mixed.

## Using the archive

Choose a bounded task from the [task index](docs/README.md), and use the source indexes to trace BOMs, CAD files and original attachments.
