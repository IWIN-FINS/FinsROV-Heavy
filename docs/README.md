<p align="right"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

# FinsROV-Heavy Build Guide

[Project Home](../README.md) · [Interactive 3D Viewer](https://iwin-fins.github.io/FinsROV-Heavy/)

Welcome to the **FinsROV-Heavy** build documentation. All step-by-step build chapters are illustrated with real assembly photographs and pair directly with our **[Interactive 3D Gaussian Splatting Viewer](https://iwin-fins.github.io/FinsROV-Heavy/)** so you can inspect component placement and wire routing in 3D as you build.

> [!NOTE]
> The detailed chapter pages below are currently written in Chinese (`*.zh-CN.md`) with universal diagrams, part IDs, code commands, and annotated photographs.

## Step-by-Step Build Chapters

| Stage | Chapter | What You Will Do | 3D Companion View |
| --- | --- | --- | --- |
| **1. Preparation** | [01 · Overview & Parts Preparation](build/01-overview.zh-CN.md) | Inspect STEP models, match BOM IDs, and review coordinate frame | [Vehicle 3D View](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) |
| **2. Mechanical** | [02 · Frame, Buoyancy & Thruster Mounting](build/02-frame.zh-CN.md) | Assemble aluminum frame, battery sled, buoyancy inserts, and thrusters | [Vehicle 3D View](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) |
| **3. Power PCB** | [03 · Power Protection Board (`EC-07`)](build/03-power-board.zh-CN.md) | Fabricate and solder the LM5069 soft-start & overcurrent board (skip `R12`) | [Power Board](https://iwin-fins.github.io/FinsROV-Heavy/#/device/power) |
| **4. Propulsion** | [04 · Thrusters, ESCs & Firmware Mapping](build/04-thrusters.zh-CN.md) | Map M1–M8 to dual 4-in-1 ESCs and SUB DShot channels | [ESC 1](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-1) · [ESC 2](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-2) |
| **↳ Harness Guide** | [Motor & ESC Identification](build/motor-identification.zh-CN.md) | Label all 8 motors across frame, end cap, adapter board, and ESCs | [3D Guide](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-1/guide/motor-identification) |
| **5. Enclosure** | [08 · Electronics Enclosure Assembly](build/08-enclosure-assembly.zh-CN.md) | Build the internal mounting stack and route harnesses | [Enclosure 3D View](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| **↳ Terminals** | [Terminal Block Layout (18P / 20P)](build/terminal-identification.zh-CN.md) | Wire upper 18P lighting/NX row and lower 20P pressure/PLC/CAN row | [18P](https://iwin-fins.github.io/FinsROV-Heavy/#/device/terminal-18/guide/terminal-identification) · [20P](https://iwin-fins.github.io/FinsROV-Heavy/#/device/terminal-20/guide/terminal-identification) |
| **6. Sensors** | [05 · Pressure Sensors (RS-485 Modbus)](build/05-pressure-sensors.zh-CN.md) | Read pressure values and assign Modbus IDs `1–4` at `115200` bps | [RS-485 Guide](https://iwin-fins.github.io/FinsROV-Heavy/#/device/rs485/guide/pressure-modbus) |
| **7. Onboard PC** | [06 · Jetson Orin NX Setup & Video Stream](build/06-jetson.zh-CN.md) | Configure Ethernet, UART3, control bridge, H.264 stream, and autostart | [Jetson Guide](https://iwin-fins.github.io/FinsROV-Heavy/#/device/nx/guide/jetson-ethernet) |
| **8. Bring-up** | [07 · System Bring-Up Checklist](build/07-bring-up.zh-CN.md) | Verify power, sensors, network, firmware, and thruster directions | [Enclosure 3D View](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| **9. Water Ready** | [09 · Sealing, Leak Check & Trim](build/09-sealing-trim.zh-CN.md) | Inspect O-rings and penetrators, leak-test, and balance buoyancy | [Vehicle 3D View](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) |

## Additional Resources

- **Hardware & Fabrication:** [Mechanical Parts Index](../hardware/mechanical/README.md) · [Electrical Wiring](../hardware/electrical/README.md) · [PCB Files](../hardware/pcb/README.md)
- **Firmware & Software:** [Embedded Firmware (`SUB` default)](../firmware/README.md) · [Jetson Scripts](../software/jetson/README.md) · [Experimental MAVLink 2 Stack](software/pc-nx-mcu.zh-CN.md)
- **Vendor Tools & Manuals:** [Reference Downloads](reference/README.md) (BLHeliSuite32, pressure sensor utility, DM-Orin-NX manual)
