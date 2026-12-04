<p align="right"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

# Embedded Firmware

[Project Home](../README.md) · [Build Guide](../docs/README.md)

FinsROV-Heavy runs **FineSUB** firmware on the **DJI RoboMaster Development Board Type A (`STM32F427IIH6`)**. For standard ROV builds and joystick operation, use **`firmware/SUB`** together with the [Jetson control & video scripts](../software/jetson/README.md).

## Firmware Variants

| Variant | Use Case | Host UART (`USART3`) | Upstream FineSUB Commit |
| --- | --- | --- | --- |
| [`SUB/`](SUB/) | **Default** — joystick teleoperation with attitude, depth, and lighting assistance | `115200 / 8N1` (28 B cmd / 64 B telemetry) | `aebf944` |
| [`inertial-odometry/`](inertial-odometry/) | **Research** — high-rate IMU, 4× depth, 8× thruster RPM & throttle, voltage, and timestamp telemetry | `460800 / 8N1` (52 B cmd / 100 B telemetry) | `d2fbd78` |
| [`integrated/`](integrated/) | **Experimental** — MAVLink 2 overlay paired with `fins_bridge` and [NXTelemetryMonitor](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188) ([guide](../docs/software/pc-nx-mcu.zh-CN.md)) | `460800 / 8N1` (MAVLink 2) | Overlay on `inertial-odometry` |

Upstream firmware history is maintained at [FineSUB (Gitee)](https://gitee.com/gan-ju/FineSUB).

## Clone & Submodules

Both firmware trees pin `CMSIS-DSP` (`4ee6da9`) and `ETL` (`a12dbbd`) as Git submodules:

```powershell
git clone --recurse-submodules https://github.com/IWIN-FINS/FinsROV-Heavy.git
cd FinsROV-Heavy
```

If you already cloned the repository without submodules:

```powershell
git submodule update --init --recursive
```

## Build on Windows

Install **CMake 3.21+**, **Ninja**, and **Arm Compiler 6** (via Keil MDK), and add `cmake.exe`, `ninja.exe`, `armclang.exe`, `armlink.exe`, and `fromelf.exe` to `PATH`.

> [!TIP]
> Keep both the repository checkout and build directory in an **ASCII path without spaces** (for example `C:/src/FinsROV-Heavy`) to avoid Arm Compiler linker path errors.

Build the default **`SUB`** firmware from the repository root:

```powershell
cmake -S firmware/SUB -B build/SUB -G Ninja
cmake --build build/SUB --target Robomaster_A --parallel
```

Optional research builds:

```powershell
# Inertial odometry telemetry firmware
cmake -S firmware/inertial-odometry -B build/inertial-odometry -G Ninja
cmake --build build/inertial-odometry --target Robomaster_A --parallel

# Experimental MAVLink 2 integration firmware
cmake -S firmware/integrated -B build/integrated -G Ninja
cmake --build build/integrated --target Robomaster_A --parallel
```

Outputs are generated at `build/<variant>/bin/Robomaster_A.elf` and `Robomaster_A.hex`. Flash with ST-Link / DAP-Link (OpenOCD configs are in `<variant>/OpenOCD/`). A Keil MDK project is also available at `<variant>/BSP/Robomaster_A/MDK-ARM/Robomaster_A.uvprojx`.

## Interface & Protocol Summary

| Peripheral | `SUB` (Default) | `inertial-odometry` |
| --- | --- | --- |
| **Host UART (`USART3`)** | `115200 / 8N1` · 28 B RX / 64 B TX | `460800 / 8N1` · 52 B RX / 100 B TX |
| **IMU (`UART7`)** | `921600` (H30 IMU) | `921600`, DMA RX (H30 IMU) |
| **Pressure Sensors (`UART8`)** | `115200 / 8N1`, Modbus IDs `0x01–0x04` | `115200 / 8N1`, Modbus IDs `0x01–0x04` |

Host frames start with `0xAA` and end with a 2-byte little-endian Modbus CRC16 (see `Services/V5Streamer/Streamer.hpp` and `Algorithms/Verification/CRC.cpp`). Telemetry packing is defined by `UploadData` in `Components/SUB/V5_SUB.hpp`.

> [!NOTE]
> `SUB`, `inertial-odometry`, and `integrated` (MAVLink 2) use distinct host protocols—always pair matching firmware and Jetson scripts.

## Key Source Entry Points

Paths are relative to `firmware/SUB/` or `firmware/inertial-odometry/`:

| Path | Description |
| --- | --- |
| `Interface/Examples/TaskSUB.cpp` | Device instances, thruster DShot channels, PID parameters, and control loop |
| `Components/SUB/V5_SUB.hpp` | Vehicle controller, pressure offsets, and telemetry struct |
| `Services/V5Streamer/Streamer.hpp` | Host command frame decoder |
| `Devices/IMU/H30_IMU.hpp` | H30 IMU parser |
| `Devices/PressureSensor/XS_PressureSensor.hpp` | RS-485 Modbus pressure sensor driver |
| `BSP/Robomaster_A/` | STM32 peripheral setup, pin mappings, and MDK project |
| `OpenOCD/` | ST-Link and DAP-Link flashing configs |

## License

FineSUB firmware source directories are licensed under **MPL-2.0** ([SUB](SUB/LICENSE) · [inertial-odometry](inertial-odometry/LICENSE)). Bundled and submodule dependencies carry their own license notices.
