# 08 · 电子舱装配与器件布局

[复刻教程目录](../README.zh-CN.md) · 上一步：[04 · 推进器与电调](04-thrusters.zh-CN.md) · 下一步：[上下排端子说明](terminal-identification.zh-CN.md) · [在线电子舱 3D 视图 ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)

装配电子舱内部支架与走线时，建议**同时打开[电子舱 3D 高斯导览](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)与[舱内装配 STEP](../../hardware/cad/舱内装配.step.zip?raw=true)**：STEP 用来看结构尺寸和安装孔位，3D 高斯模型用来直接对照每块板卡的实际朝向与真实线束走向。

## 1. 舱内组件与支架对应关系

电子舱沿用本体 BOM 中的透明亚克力舱管（`EN-01`）、2 套 115 法兰（`EN-03`）及电机端/信号端舱盖（`EN-07` / `EN-08`），在舱内 BOM 中以 `REF-01`～`REF-04` 引用。内部主要安装组如下：

| 装配组 | 对应 BOM 零件 | 3D 快捷视图 |
| --- | --- | --- |
| **主骨架与固定环** | `MTI-01` 法兰舱内固定环 ×1、`MTI-08` 定长螺母条 ×4 | [电子舱总览](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| **电源保护板** | `MTI-07` 电源底板 ×1、`EC-07` LM5069 电源板 ×1 | [配电板](https://iwin-fins.github.io/FinsROV-Heavy/#/device/power) |
| **机载计算机** | `MTI-06` NX 固定板 ×1、`EC-02` 达妙载板 + `EC-03` Orin NX 模组 | [Jetson Orin NX](https://iwin-fins.github.io/FinsROV-Heavy/#/device/nx) |
| **运动主控与上板** | `MTI-03` 主控固定板 ×1、`MTI-05` 上板 ×1、`EC-01` RoboMaster A 主控 ×1 | [RoboMaster A](https://iwin-fins.github.io/FinsROV-Heavy/#/device/mcu) |
| **电调与对插板** | `MTI-04` 电调固定板 ×1、`MTI-02` 对插板固定件 ×1、`EC-05` 四合一电调 ×2、`EC-08/09` 对插板 | [电调 1](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-1) · [电调 2](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-2) |
| **IMU / 无线烧写器 / 端子** | `EC-04` H30 IMU、`EC-10` 下排 20P 端子、`EC-11` 上排 18P 端子、RS-485 模块、PLC 载波板 | [蓝色辅助安装板（正/反面）](https://iwin-fins.github.io/FinsROV-Heavy/#/device/aux-board) |
| **支柱与紧固件** | `FI-01`～`FI-05`（M3 铝柱 45/20 mm、不锈钢单头柱 20/10 mm、扁平头螺丝） | — |

![电子舱整体布局参考](../assets/design/image_01.png)

## 2. 舱外试装步骤

强烈建议先在亚克力舱管外部完成整套内架的机械试装与布线，确认插拔顺畅后再推入舱管：

1. **搭起四条螺母条骨架**：用 `MTI-01` 固定环与 4 根 `MTI-08` 螺母条搭出内架基准，对照[舱内 STEP](../../hardware/cad/舱内装配.step.zip?raw=true)核对各块 FDM 支架板（`MTI-02`～`MTI-07`）的安装位置。
2. **分层安装核心板卡**：按自下而上/分区顺序装入电源板、两块四合一电调与对插板、RoboMaster A 主控板和 Jetson Orin NX（含散热风扇）。注意确认焊点与金属螺柱之间留有绝缘间隙。
3. **安装蓝色辅助板与端子排**：正面安装接线端子与无线烧写器，背面安装 H30 IMU（可在 [3D 视图](https://iwin-fins.github.io/FinsROV-Heavy/#/device/aux-board)中切换正反面查看实物布置），确保 IMU 安装方向与固件坐标系一致。
4. **整理供电与信号线束**：
   - **推进器相线**：按[电机编号指南](motor-identification.zh-CN.md)完成 M1–M8 贴标与电调 1/2 分组；
   - **主供电支路**：分电板经 XT30 供 RoboMaster A，两块电调各走独立 12 AWG + XT60 供电线，补光灯与 NX 经上排 18P 端子分电；
   - **信号线束**：下排 20P 端子接四路压力计（12 V 来自 A 板 + RS-485）、PLC（12 V 来自 A 板 XT30）和电池 CAN；H30 IMU 接 A 板 `UART7`；RS-485 模块（5 V 供电，模块 `RX` 接 `RX`、`TX` 接 `TX`）接 A 板 `UART8`；Jetson 串口三线接 A 板 `UART3`。
5. **检查插拔与散热余量**：确认 USB 相机线、网线、串口插头均可正常插拔，Orin NX 风扇进风口无遮挡，全部线束扎带固定且不超出法兰外径，避免推入舱管时被夹伤。
