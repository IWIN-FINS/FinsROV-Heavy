<p align="right"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

# 嵌入式固件说明

[项目首页](../README.zh-CN.md) · [复刻教程](../docs/README.zh-CN.md)

FinsROV-Heavy 在 **DJI RoboMaster 开发板 A 型（`STM32F427IIH6`）** 上运行 **FineSUB** 嵌入式固件。常规复刻与手柄遥控请默认选用 **`firmware/SUB`**，配合 [Jetson 机载转发与图传脚本](../software/jetson/README.md) 使用。

## 固件版本选择

| 目录 | 适用场景 | 上位机串口（`USART3`） | FineSUB 源提交 |
| --- | --- | --- | --- |
| [`SUB/`](SUB/) | **默认推荐** — 手柄操控，含姿态、定深与灯光辅助控制 | `115200 / 8N1`（28 B 下发 / 64 B 遥测） | `aebf944` |
| [`inertial-odometry/`](inertial-odometry/) | **科研实验** — 扩展高频遥测（IMU、4 路深度、8 路转速/油门、电压与时间戳） | `460800 / 8N1`（52 B 下发 / 100 B 遥测） | `d2fbd78` |
| [`integrated/`](integrated/) | **实验开发** — MAVLink 2 覆盖层，配套 `fins_bridge` 与 [NXTelemetryMonitor](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188)（[说明](../docs/software/pc-nx-mcu.zh-CN.md)） | `460800 / 8N1`（MAVLink 2） | 复用 `inertial-odometry` |

完整上游提交历史见 [FineSUB 仓库（Gitee）](https://gitee.com/gan-ju/FineSUB)。

## 拉取源码与子模块依赖

固件依赖 `CMSIS-DSP`（`4ee6da9`）和 `ETL`（`a12dbbd`）两个 Git 子模块：

```powershell
git clone --recurse-submodules https://github.com/IWIN-FINS/FinsROV-Heavy.git
cd FinsROV-Heavy
```

如已克隆仓库但未初始化子模块，在根目录执行：

```powershell
git submodule update --init --recursive
```

## Windows 编译方法

安装 **CMake 3.21+**、**Ninja** 与 Keil MDK 中的 **Arm Compiler 6**，并将 `cmake.exe`、`ninja.exe`、`armclang.exe`、`armlink.exe`、`fromelf.exe` 加入系统 `PATH`。

> [!TIP]
> 请确保源码目录与构建目录均为**无空格的纯英文路径**（例如 `C:/src/FinsROV-Heavy`），避免 Arm Compiler 链接阶段路径报错。

在仓库根目录编译默认 **`SUB`** 固件：

```powershell
cmake -S firmware/SUB -B build/SUB -G Ninja
cmake --build build/SUB --target Robomaster_A --parallel
```

按需编译可选科研版本：

```powershell
# 惯性里程计实验版
cmake -S firmware/inertial-odometry -B build/inertial-odometry -G Ninja
cmake --build build/inertial-odometry --target Robomaster_A --parallel

# MAVLink 2 集成开发版
cmake -S firmware/integrated -B build/integrated -G Ninja
cmake --build build/integrated --target Robomaster_A --parallel
```

编译产物输出至 `build/<版本>/bin/Robomaster_A.elf` 与 `Robomaster_A.hex`，可使用 ST-Link / DAP-Link 烧录（OpenOCD 配置位于 `<版本>/OpenOCD/`），也可打开 `<版本>/BSP/Robomaster_A/MDK-ARM/Robomaster_A.uvprojx`。

## 外设与通信参数对照

| 接口 | `SUB`（默认） | `inertial-odometry` |
| --- | --- | --- |
| **上位机串口（`USART3`）** | `115200 / 8N1` · 28 B 下发 / 64 B 遥测 | `460800 / 8N1` · 52 B 下发 / 100 B 遥测 |
| **IMU（`UART7`）** | `921600`（H30 IMU） | `921600`，DMA 接收（H30 IMU） |
| **压力传感器（`UART8`）** | `115200 / 8N1`，Modbus 地址 `0x01–0x04` | `115200 / 8N1`，Modbus 地址 `0x01–0x04` |

下发帧以 `0xAA` 起始，末尾附 2 字节小端序 Modbus CRC16（实现见 `Services/V5Streamer/Streamer.hpp` 与 `Algorithms/Verification/CRC.cpp`）；遥测结构体见 `Components/SUB/V5_SUB.hpp` 中的 `UploadData`。

> [!NOTE]
> `SUB`、`inertial-odometry` 与 `integrated`（MAVLink 2）使用不同协议，请务必成套匹配对应固件与 Jetson 脚本。

## 核心源码入口

以下路径相对于所选固件目录：

| 路径 | 功能说明 |
| --- | --- |
| `Interface/Examples/TaskSUB.cpp` | 设备实例、电机 DShot 通道、PID 参数与主控制任务 |
| `Components/SUB/V5_SUB.hpp` | 机器人控制器、压力零偏与遥测定义 |
| `Services/V5Streamer/Streamer.hpp` | 上位机控制帧解码 |
| `Devices/IMU/H30_IMU.hpp` | H30 IMU 数据解析 |
| `Devices/PressureSensor/XS_PressureSensor.hpp` | RS-485 Modbus 压力传感器驱动 |
| `BSP/Robomaster_A/` | STM32 外设配置、引脚映射与 Keil 工程 |
| `OpenOCD/` | ST-Link / DAP-Link 烧录配置 |

## 许可证

两套 FineSUB 固件源码采用 **MPL-2.0** 许可证（[SUB](SUB/LICENSE) · [惯性里程计实验版](inertial-odometry/LICENSE)），第三方依赖与子模块适用其各自许可证。
