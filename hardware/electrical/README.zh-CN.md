<p align="right"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

# 电气接线与接口资料

[项目首页](../../README.zh-CN.md) · [复刻教程](../../docs/README.zh-CN.md) · [在线电子舱 3D 视图 ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)

本目录收录 FinsROV-Heavy 的系统接线图、电子舱与电池舱接口表、电池及 BMS 协议文档与各模块实拍标注图。布线时建议同步打开**[在线电子舱 3D 导览](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment)**，直观对照实际板卡朝向与走线路径。

## 优先阅读（实操指南）

- **[电机线束编号与电调分组](../../docs/build/motor-identification.zh-CN.md)** — M1–M8 整机位号、穿舱出线、对插板与两块四合一电调分组。
- **[上下排接线端子说明（18P / 20P）](../../docs/build/terminal-identification.zh-CN.md)** — 上排 18P 补光灯与 NX 供电、下排 20P 压力传感器（12 V）/ PLC / CAN 分组。
- **[压力传感器 RS-485 Modbus 配置](../../docs/build/05-pressure-sensors.zh-CN.md)** — `115200 / 8N1` 寄存器表与 `1–4` 号地址写入方法。

## 接线图册、接口表与实拍参考

| 资料 | 说明 |
| --- | --- |
| [系统接线总览](system-wiring.zh-CN.md) · [系统图册 PDF](diagrams/system-wiring.pdf?raw=true) | 整机供电与信号连接表、MCU 引脚映射、线束与端子分配 CSV/Excel |
| [电子舱接口定义](equipment-wiring.zh-CN.md) · [接口图册 PDF](diagrams/equipment-wiring.pdf?raw=true) | 电机端（`J-M01`–`J-M08`）与信号端水密插座功能分配 |
| [电池舱接线说明](battery-wiring.zh-CN.md) · [BMS CAN 协议](battery-can.zh-CN.md) | 6S 电池规格、主供电与充电/CAN 接口、BMS 报文解析 |
| **各器件实拍标注** | [电机与电调](references/motor-esc/README.zh-CN.md) · [Jetson NX](references/nx-wiring/README.zh-CN.md) · [IMU](references/imu/README.zh-CN.md) · [PLC 载波](references/plc/README.zh-CN.md) · [RS-485](references/rs485/README.zh-CN.md) · [压力端子](references/pressure-rs485/README.zh-CN.md) · [灯光端子](references/lighting/README.zh-CN.md) · [舱内配电](references/power-distribution/README.zh-CN.md) |
