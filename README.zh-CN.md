<p align="right"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

<p align="center">
  <img src="media/finsrov-heavy-hero.png" alt="FinsROV-Heavy 开放式水下机器人整机视图" width="100%">
</p>

<h1 align="center">FinsROV-Heavy</h1>

<p align="center">
  <strong>面向操控复刻与水下机器人研究的开源八推进器 ROV 平台</strong>
</p>

<p align="center">
  <a href="https://iwin-fins.github.io/FinsROV-Heavy/"><strong>在线 3D 实物导览</strong></a> ·
  <a href="docs/README.zh-CN.md">复刻教程</a> ·
  <a href="#硬件与-cad-资料">硬件与 BOM</a> ·
  <a href="#固件与机载软件">固件与软件</a> ·
  <a href="#相关论文与引用">论文与引用</a>
</p>

---

**FinsROV-Heavy** 是由 **IWIN-FINS 实验室** 开发的开放式遥控水下机器人（ROV）。整机采用 4 台水平推进器 + 4 台垂直推进器的八推构型，搭载 **RoboMaster A 型主控板**与 **NVIDIA Jetson Orin NX** 机载计算平台，既支持完整的手柄遥控复刻，也适用于水下状态估计与惯性里程计等科研实验。

为降低硬件复刻与走线门槛，本仓库将**图文分步教程**与**实物高斯三维重建（3D Gaussian Splatting）**结合起来：你可以直接在浏览器中旋转、缩放真实装机与电子舱内部，直观查看每个器件的摆放位置与线束走向。

## 系统概览

### 核心硬件配置

| 子系统 | 配置说明 |
| --- | --- |
| **推进系统** | 8× 大洋智能 `MOT-P75-170` 水下推进器（4 水平矢量 + 4 垂直；4 正桨 + 4 反桨） |
| **电调系统** | 2× 四合一 BLHeli_32 无刷电调（双向 DShot，30.5 mm 孔距）+ 定制电调对插板 PCB |
| **运动主控** | DJI RoboMaster 开发板 A 型（`STM32F427IIH6`） |
| **机载计算** | NVIDIA Jetson Orin NX + 达妙 `DM-Orin-NX-CB-V2.1` 载板 |
| **传感器** | 轮趣 `H30` IMU（UART7）· 4× `PCM300Y` RS-485 压力传感器（UART8，115200 bps）· SUBLAB 水下双目 USB 相机 |
| **照明与通信** | 3× 水下补光灯（三路独立 PWM 调光）· 电力线载波（PLC）以太网通信 |
| **供电系统** | 6S 锂电池包（`16.8–25.2 V`）+ 定制 `LM5069` 缓启动与过流保护板（`EC-07`） |
| **机架与密封舱** | 开放式铝合金钣金机架 + PVC 定制浮力块 + 115 系列透明亚克力电子舱与铝合金电池舱 |

### 系统架构

```mermaid
flowchart LR
    PC["地面站 PC<br/>（手柄操控 / 遥测 / 视频）"]
    PLC["电力线载波以太网<br/>192.168.0.1 ↔ 192.168.0.2"]
    NX["Jetson Orin NX<br/>视频推流 + 控制转发"]
    CAM["水下双目 USB 相机"]
    MCU["RoboMaster A 主控<br/>STM32F427"]
    ESC["2× 四合一电调<br/>DShot"]
    THR["8× P75 推进器<br/>M1–M8"]
    IMU["H30 IMU<br/>UART7 · 921600"]
    PRS["4× 压力传感器<br/>UART8 · RS-485 · 115200"]
    LGT["3× 水下补光灯<br/>三路独立 PWM"]
    PWR["6S 电池 → LM5069 电源保护板"]

    PC <--> PLC <--> NX
    CAM --> NX
    NX <-->|"UART3"| MCU
    MCU --> ESC --> THR
    IMU --> MCU
    PRS <-->|"下排 20P 端子"| MCU
    MCU -->|"上排 18P 端子"| LGT
    PWR -.->|"6S / 12V / 5V"| NX & MCU & ESC & LGT
```

## 在线 3D 高斯实物与走线导览

动手布线之前，先在三维空间里看清真实机器的每一块板卡和走线关系。本项目的在线导览站基于 **3D Gaussian Splatting（`.spz`）** 实时渲染整机与电子舱的实拍重建模型，并将关键器件直接关联到对应的识别与配置教程。

| 整机装配（`#/robot`） | 电子舱内部布局（`#/equipment`） |
| :---: | :---: |
| [<img src="web/public/media/robot-poster.jpg" alt="FinsROV-Heavy 整机高斯三维重建预览" height="260">](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) | [<img src="web/public/media/equipment-poster.jpg" alt="FinsROV-Heavy 电子舱高斯三维重建预览" height="260">](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| [打开整机 3D 视图 ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) | [打开电子舱 3D 视图 ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |

> **快速入口：** [在线三维导览站](https://iwin-fins.github.io/FinsROV-Heavy/) · [设备识别与操作指南](https://iwin-fins.github.io/FinsROV-Heavy/#/wiring) · [本地运行说明（`web/`）](web/README.zh-CN.md)

## 复刻路线图

按以下 5 个阶段即可从零完成 FinsROV-Heavy 的搭建与调试：

1. **物料采购与结构加工** — 查看总装 STEP 与双 BOM，完成 CNC 舱盖、钣金机架、浮力块、FDM 3D 打印支架及 PCB 制板。
2. **机架与密封舱装配** — 组装铝合金框架、浮力块、推进器与舱内分层支架。
3. **电子舱器件安装与接线** — 配合[在线电子舱 3D 导览](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)，参照[电机编号与电调分组](docs/build/motor-identification.zh-CN.md)和[上下排端子识别](docs/build/terminal-identification.zh-CN.md)完成线束标记与连接。
4. **固件烧录与传感器配置** — 编译并烧录默认 `SUB` 固件至 RoboMaster A 主控板，将四只 RS-485 压力传感器设为 `115200 / 8N1` 与地址 `1–4`（[配置教程](docs/build/05-pressure-sensors.zh-CN.md)）。
5. **Jetson 网络与图传联调** — 配置直连网段（`192.168.0.1` ↔ `192.168.0.2`），运行控制转发与 H.264 图传脚本（[配置教程](docs/build/06-jetson.zh-CN.md)）。

➡️ **进入教程：** [完整复刻文档目录（中文）](docs/README.zh-CN.md) · [English Guide Index](docs/README.md)

## 硬件与 CAD 资料

### 总装模型与物料清单

| 装配体 | 3D 模型（STEP） | 物料清单（BOM） |
| --- | --- | --- |
| **机器人本体** · 机架、密封舱、推进器、浮力块、相机、照明及外装传感器 | [下载 STEP · 9.7 MiB](hardware/cad/主体装配.step?raw=true) | [在线预览 CSV](hardware/bom/BOM.csv) · [下载 Excel](hardware/bom/BOM.xlsx?raw=true) |
| **电子舱装配** · 主控板、Jetson Orin NX、电源板、电调、接插件及舱内支架 | [下载压缩包 · 26.2 MiB](hardware/cad/舱内装配.step.zip?raw=true) | [在线预览 CSV](hardware/bom/BOM-electronics.csv) · [下载 Excel](hardware/bom/BOM-electronics.xlsx?raw=true) |

> [!NOTE]
> `BOM.csv` 按单台整机计，`BOM-electronics.csv` 按单个电子舱计。舱内 BOM 中的 `REF-01`～`REF-04` 为对本体 BOM 已有密封舱件的交叉引用，汇总采购时无需重复下单。

### 机械单件、PCB 与电气资料

- **机械加工与单件模型（`hardware/mechanical/`）**：[机械文件索引](hardware/mechanical/README.zh-CN.md) · [65 个单件完整清单](hardware/mechanical/FILES.md) — 按 BOM 编号检索 CNC 铝合金舱盖、6 mm 钣金机架板件（`V2`）、浮力块及 FDM 3D 打印安装件。
- **电源缓启动与过流保护板（`EC-07`，LM5069）**：[立创开源工程](https://oshwhub.com/gan_ju/lm5069-dian-yuan-huan-qi-dong-yu-guo-liu-bao-hu-ban) · [下载制板文件 ZIP](hardware/pcb/PowerBoard.zip?raw=true) · [电源板资料与交互式 BOM](docs/build/03-power-board.zh-CN.md)
  > [!IMPORTANT]
  > **最终版设计已移除 `R12`** —— 焊接贴装时请勿焊接 `R12`（即使历史导出的交互式 BOM 中仍显示该位号）。
- **电调对插板（`EC-08` / `EC-09`）**：[全部 PCB 资料](hardware/pcb/README.md) · [电调对插板制板包与网络说明](hardware/pcb/esc-adapter/README.zh-CN.md)
- **电气与接线说明（`hardware/electrical/`）**：[电气资料目录](hardware/electrical/README.zh-CN.md) · [电机与电调分组](docs/build/motor-identification.zh-CN.md) · [上下排端子说明](docs/build/terminal-identification.zh-CN.md)
  - **上排 18P 端子**：3 盏补光灯与 NX 的 6S 供电分配，以及三路独立灯光 PWM 通道（PWM 信号勿短接）。
  - **下排 20P 端子**：4 只 RS-485 压力传感器（由 A 板提供 12 V 供电，默认波特率 `115200 / 8N1`），以及 PLC 与电池 CAN 线对。

## 固件与机载软件

### 默认复刻方案（手柄遥控）

日常复刻与手柄操控请优先采用 **SUB** 默认软件栈：

| 层级 | 目录与文档 | 说明 |
| --- | --- | --- |
| **嵌入式固件** | [`firmware/SUB/`](firmware/SUB/) · [固件说明](firmware/README.zh-CN.md) | 默认 STM32F427 固件，提供手柄操控及姿态、定深与灯光辅助控制 |
| **Jetson 机载脚本** | [`software/jetson/`](software/jetson/README.md) | `V5StreamerNX.py`（UDP ↔ 串口控制与遥测转发）与 `GStreamerTest.py`（H.264/RTP 视频推流） |
| **网络与部署** | [`docs/build/06-jetson.zh-CN.md`](docs/build/06-jetson.zh-CN.md) | PC—Jetson 静态网段配置（`192.168.0.1` / `192.168.0.2`）、设备检查与 systemd 自启动 |

快速拉取与编译（Windows，确保纯英文无空格路径，并已将 CMake 3.21+、Ninja 和 Arm Compiler 6 加入 `PATH`）：

```powershell
git clone --recurse-submodules https://github.com/IWIN-FINS/FinsROV-Heavy.git
cd FinsROV-Heavy
cmake -S firmware/SUB -B build/SUB -G Ninja
cmake --build build/SUB --target Robomaster_A --parallel
```

### 科研与实验分支

除默认手柄方案外，仓库同步提供两套面向科研开发的进阶固件与软件链路：

| 版本 | 位置 | 用途 |
| --- | --- | --- |
| **惯性里程计实验版** | [`firmware/inertial-odometry/`](firmware/inertial-odometry/) | 面向水下惯性里程计实验的高频扩展遥测（IMU、四路深度、八路推进器转速与油门、电压及时间戳，`USART3 @ 460800`） |
| **MAVLink 2 集成开发版** | [`firmware/integrated/`](firmware/integrated/) · [`docs/software/pc-nx-mcu.zh-CN.md`](docs/software/pc-nx-mcu.zh-CN.md) | 配合 `fins_bridge` 与 [NXTelemetryMonitor（`5ebe00e`）](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188) 的多模式与轨迹控制开发链路 |

> [!TIP]
> 默认 **SUB** 链路与实验版 **MAVLink 2** 链路采用不同通信协议，请成套匹配对应固件、Jetson 转发程序与上位机，切勿混用。

## 仓库目录结构

```text
FinsROV-Heavy/
├── docs/          # 图文复刻教程、传感器与网络配置及原厂参考手册
├── hardware/      # 整机/舱内 STEP、双 BOM、65 个机械单件模型、PCB 与电气资料
├── firmware/      # STM32F427 嵌入式固件（SUB 默认版、惯性里程计版、MAVLink 集成版）
├── software/      # Jetson Orin NX 控制转发、GStreamer 视频推流脚本与 systemd 服务模板
├── protocol/      # MAVLink 集成开发版协议定义与测试向量
├── web/           # 在线 3D 高斯三维重建导览站源码与 GitHub Pages 构建配置
└── media/         # 项目展示素材
```

## 相关论文与引用

FinsROV-Heavy 是 **IWIN-FINS 实验室** 开展水下惯性里程计等研究工作的开源实验平台。

<!-- 请将下方占位字段替换为正式发表或预印本的论文标题、作者、期刊/会议链接与 BibTeX -->
> **论文：** *[论文标题 — 待补充论文 / arXiv / DOI 链接]*

```bibtex
@article{finsrov_heavy_2026,
  title   = {TODO: Add Paper Title},
  author  = {TODO: Add Authors},
  journal = {TODO: Venue / arXiv},
  year    = {2026}
}
```

## 开源许可

- **硬件资料、文档、机载脚本与 3D 导览站：** [MIT License](LICENSE)
- **嵌入式固件（`FineSUB`）：** MPL-2.0 许可证（详见[固件许可说明](firmware/README.zh-CN.md#许可证)及各源码目录内第三方许可声明）
