# 01 · 系统总览与备料准备

[复刻教程目录](../README.zh-CN.md) · 下一步：[02 · 机架、浮力块与推进器安装](02-frame.zh-CN.md) · [在线整机 3D 视图 ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/robot)

本章帮助你快速熟悉 FinsROV-Heavy 的整体构成、CAD 模型与物料清单（BOM）的检索方式，以及整机坐标系定义，方便在采购和加工前建立全局认识。

## 1. 整机核心配置

| 模块 | 配置要点 | 相关资料 |
| --- | --- | --- |
| **机架框架** | 两块相同侧板（`侧板 V2`）、1 块顶板（`顶板 V2`）、2 根横梁；6 mm 黑色阳极氧化铝合金钣金 | [机械文件索引](../../hardware/mechanical/README.zh-CN.md) |
| **密封舱体** | SUBLAB 115 系列透明亚克力电子舱 + 铝合金电池舱 + 4 套法兰；4 件 CNC 铝合金端盖 | [本体 BOM](../../hardware/bom/BOM.csv) |
| **推进系统** | 8 台 HYDROCEAN `MOT-P75-170`（4 水平 + 4 垂直，4 CW + 4 CCW）+ 2 块四合一 BLHeli_32 电调 | [04 · 推进器与电调](04-thrusters.zh-CN.md) |
| **浮力与配平** | 2 块定制 PVC 发泡浮力块（密度 0.25 g/cm³，材料耐压参数 250 m）+ 200 g 配平铅块（经验 4–5 块） | [65 个单件索引](../../hardware/mechanical/FILES.md) |
| **主控与计算** | DJI RoboMaster 开发板 A 型（STM32F427）+ NVIDIA Jetson Orin NX（达妙 V2.X 载板） | [固件说明](../../firmware/README.zh-CN.md) · [06 · Jetson 配置](06-jetson.zh-CN.md) |
| **传感器与附件** | 轮趣 H30 IMU、4 只 RS-485 水压计（PCM300Y）、SUBLAB 双目 USB 相机、3 盏水下补光灯、电力线载波（PLC） | [电气资料](../../hardware/electrical/README.zh-CN.md) |
| **舱内安装件** | 7 种主安装支架（`MTI-01`～`MTI-07`）与电池支撑件采用 FDM 3D 打印；IMU 外壳为选装件 | [舱内 BOM](../../hardware/bom/BOM-electronics.csv) |

## 2. 检索模型与物料清单

建议按以下顺序核对模型并组织采购和加工：

1. **查看总装 CAD**：打开[主体装配 STEP](../../hardware/cad/主体装配.step?raw=true)了解整机外装布局，解压[舱内装配 STEP](../../hardware/cad/舱内装配.step.zip?raw=true)查看电子舱板卡支架与端盖结构；也可以同步打开[在线 3D 高斯导览](https://iwin-fins.github.io/FinsROV-Heavy/)直观查看实物摆放与走线。
2. **按工艺拆分 BOM 下单**：分别打开[本体 BOM（CSV](../../hardware/bom/BOM.csv) / [Excel）](../../hardware/bom/BOM.xlsx?raw=true)与[舱内 BOM（CSV](../../hardware/bom/BOM-electronics.csv) / [Excel）](../../hardware/bom/BOM-electronics.xlsx?raw=true)，按“准备方式”列分组准备：成品采购、CNC 加工、铝合金钣金、FDM 3D 打印、浮力块定制及 PCB 制板。
3. **定位单件加工文件**：按 BOM 编号在[机械单件索引](../../hardware/mechanical/FILES.md)中直接获取对应的 STEP / 3MF / PDF 原文件。

> [!TIP]
> **避免重复下单：** 本体 BOM 按一台机器人计，舱内 BOM 按一个电子舱计。舱内 BOM 中的 `REF-01`～`REF-04` 对应本体 BOM 已计入的亚克力舱管、法兰和端盖，整机汇总时直接跳过；四套法兰套件（`EN-03`）已随件附带 4 个端面密封圈和 8 个径向密封圈。

## 3. 整机坐标系与电机编号约定

整机采用右手坐标系：**X 轴向前、Z 轴向上、Y 轴向左**，坐标原点位于中间板中心。

![整机坐标系定义](../assets/design/image_08.png)

- 八台推进器的物理编号（`M1`–`M8`）、穿舱出线位置及两块四合一电调分组见[电机线束编号与电调分组](motor-identification.zh-CN.md)。
- 固件 DShot 通道映射与电调焊盘编号对照见[04 · 推进器、电调分组与固件映射](04-thrusters.zh-CN.md)。
