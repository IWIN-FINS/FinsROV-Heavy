<p align="right"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

# FinsROV-Heavy 复刻教程目录

[项目首页](../README.zh-CN.md) · [在线 3D 实物导览](https://iwin-fins.github.io/FinsROV-Heavy/)

欢迎阅读 **FinsROV-Heavy** 开源复刻教程。本手册按真实装机顺序编排，配有实拍标注图，并与**[在线 3D 高斯三维重建导览站](https://iwin-fins.github.io/FinsROV-Heavy/)**深度联动——装机和走线时可随时打开 3D 视图对照器件位置与线束走向。

## 分步复刻章节

| 阶段 | 教程章节 | 本章内容 | 对应 3D 视图 |
| --- | --- | --- | --- |
| **1. 备料** | [01 · 系统总览与备料准备](build/01-overview.zh-CN.md) | 检索 STEP 模型与双 BOM、了解整机坐标系与核心配置 | [整机 3D 视图](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) |
| **2. 机械** | [02 · 机架、浮力块与推进器安装](build/02-frame.zh-CN.md) | 组装钣金框架、电池滑座、浮力块预埋螺母与推进器 | [整机 3D 视图](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) |
| **3. 电源板** | [03 · 电源保护板（`EC-07`）制作与焊接](build/03-power-board.zh-CN.md) | LM5069 缓启动保护板制板、焊接顺序与铜排处理（不焊 `R12`） | [配电板视图](https://iwin-fins.github.io/FinsROV-Heavy/#/device/power) |
| **4. 推进系统** | [04 · 推进器、电调分组与固件映射](build/04-thrusters.zh-CN.md) | M1–M8 物理编号、双四合一电调分组与 `SUB` DShot 通道映射 | [电调 1](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-1) · [电调 2](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-2) |
| **↳ 编号指南** | [电机线束编号与电调分组](build/motor-identification.zh-CN.md) | 逐步标注整机电机、穿舱出线、对插板插座侧与电调侧输出组 | [3D 联动指南](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-1/guide/motor-identification) |
| **5. 电子舱** | [08 · 电子舱装配与器件布局](build/08-enclosure-assembly.zh-CN.md) | 舱内支架分层组装、板卡试装与线束走线整理 | [电子舱 3D 视图](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| **↳ 端子说明** | [上下排接线端子说明（18P / 20P）](build/terminal-identification.zh-CN.md) | 区分上排 18P 灯光/NX 供电端子与下排 20P 压力/PLC/CAN 端子 | [18P](https://iwin-fins.github.io/FinsROV-Heavy/#/device/terminal-18/guide/terminal-identification) · [20P](https://iwin-fins.github.io/FinsROV-Heavy/#/device/terminal-20/guide/terminal-identification) |
| **6. 传感器** | [05 · 压力传感器 RS-485 Modbus 配置](build/05-pressure-sensors.zh-CN.md) | `115200 / 8N1` 读取压力值，并依次配置四只传感器地址为 `1–4` | [Modbus 指南](https://iwin-fins.github.io/FinsROV-Heavy/#/device/rs485/guide/pressure-modbus) |
| **7. 机载电脑** | [06 · Jetson Orin NX 网络、串口与图传配置](build/06-jetson.zh-CN.md) | 静态 IPv4、UART3 三线连接、控制转发、H.264 图传与开机自启 | [Jetson 指南](https://iwin-fins.github.io/FinsROV-Heavy/#/device/nx/guide/jetson-ethernet) |
| **8. 联调** | [07 · 整机联调与上电检查清单](build/07-bring-up.zh-CN.md) | 逐级核对供电、传感器、网络、串口、推进器转向与自启动 | [电子舱 3D 视图](https://iwin-fins.github.io/FinsROV-Heavy/#/equipment) |
| **9. 下水准备** | [09 · 密封检查与水中配平](build/09-sealing-trim.zh-CN.md) | 密封圈与穿舱件检查、检漏准备与铅块水中配平参考 | [整机 3D 视图](https://iwin-fins.github.io/FinsROV-Heavy/#/robot) |

## 相关资料入口

- **硬件与加工：** [机械文件索引](../hardware/mechanical/README.zh-CN.md) · [电气接线资料](../hardware/electrical/README.zh-CN.md) · [PCB 资料](../hardware/pcb/README.md)
- **固件与软件：** [嵌入式固件说明（默认 `SUB`）](../firmware/README.zh-CN.md) · [Jetson 机载脚本](../software/jetson/README.md) · [MAVLink 2 实验集成版](software/pc-nx-mcu.zh-CN.md)
- **原厂工具与手册：** [参考工具下载](reference/README.md)（BLHeliSuite32、水压计调试软件与录像、达妙载板说明书）
