# 04 · 推进器、电调分组与固件通道映射

[复刻教程目录](../README.zh-CN.md) · 上一步：[03 · 电源保护板](03-power-board.zh-CN.md) · 下一步：[08 · 电子舱装配](08-enclosure-assembly.zh-CN.md) · [电调 1 3D 视图 ↗](https://iwin-fins.github.io/FinsROV-Heavy/#/device/esc-1)

FinsROV-Heavy 使用 **2 块四合一 BLHeli_32 电调**驱动 8 台水下推进器，并通过一对定制电调对插板（`EC-08` / `EC-09`）连接电机端舱盖的 8 个 `1W3PIN` 水密插座。

> **实操先看：** 断电状态下的逐路电机贴标与电调核对步骤，请直接参照带实拍标注图的 **[电机线束编号与电调分组指南](motor-identification.zh-CN.md)**。

## 1. 电机与电调分组规则

- **电调 1（靠近 RoboMaster A 主控板 / 实拍图下方）**：驱动 **4 台垂直推进器** — **`M2`、`M3`、`M6`、`M7`**
- **电调 2（靠外侧 / 实拍图上方）**：驱动 **4 台水平推进器** — **`M1`、`M4`、`M5`、`M8`**

| 整机电机编号 | 电机端穿舱出线 |
| --- | --- |
| ![整机电机编号位置](../assets/design/image_02.jpg) | ![电机端穿舱线缆编号](../assets/design/image_03.jpg) |

![电机端舱盖与 1W3PIN 插头实物](../assets/thrusters/image_01.png)

## 2. 物理编号、电调焊盘与固件通道对照表

下表对应当前默认固件 [`firmware/SUB/Interface/Examples/TaskSUB.cpp`](../../firmware/SUB/Interface/Examples/TaskSUB.cpp) 的 DShot 输出映射：

| 物理电机号 | 布置方向 | 所属四合一电调 | 电调电机焊盘号 | `SUB` 固件 DShot 通道 |
| --- | --- | :---: | :---: | :---: |
| **M1** | 水平 | 电调 2 | 2 | `3` |
| **M2** | 垂直 | 电调 1 | 2 | `7` |
| **M3** | 垂直 | 电调 1 | 4 | `5` |
| **M4** | 水平 | 电调 2 | 1 | `4` |
| **M5** | 水平 | 电调 2 | 3 | `2` |
| **M6** | 垂直 | 电调 1 | 3 | `6` |
| **M7** | 垂直 | 电调 1 | 1 | `8` |
| **M8** | 水平 | 电调 2 | 4 | `1` |

> [!TIP]
> 每台电机的三根相线须保持成组接到同一个电调输出组，**切勿跨电机混接**。三相线之间无固定相序要求，通电联调时若单台电机转向相反，在 BLHeliSuite32 中反转对应通道即可。

## 3. 对插板走线与电调配置参考

焊接电调对插板（`EC-08` / `EC-09`）背面时，建议 **M3、M4、M5、M6 的相线从上侧走线，其余四路从下侧走线**，保持线束整洁不干涉舱壁。

![电调对插板背面走线参考](../assets/thrusters/image_02.jpg)

![电调对插板焊接接口近照](../assets/thrusters/image_03.png)

电调支持双向 DShot 与 3D 双向运行，实装 BLHeliSuite32 参数配置截图如下（调参工具安装包见[参考工具下载](../reference/README.md)）：

![BLHeli32 配置参考截图](../assets/design/image_05.png)
