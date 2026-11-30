# 04 · 推进器与电调接线

[教程目录](../README.zh-CN.md) · 上一步：[电源板](03-power-board.zh-CN.md) · 下一步：[水压计](05-pressure-sensors.zh-CN.md)

先完成[推进器安装编号](02-frame.zh-CN.md#4-安装推进器与线夹)，再连接舱外线缆、穿舱件、转接板和电调。下面的编号均为本机记录。

## 1. 对照舱外线号

| 整机上的编号 | 电机端穿舱线缆编号 |
| --- | --- |
| ![整机电机位置](../assets/design/image_02.jpg) | ![电机端线缆编号](../assets/design/image_03.jpg) |

![电机端舱盖与插头实物](../assets/thrusters/image_01.png)

## 2. 连接两块四合一电调

靠近 RoboMaster A 主控板的一块为 **电调 1**，靠外侧的一块为 **电调 2**。以下焊盘号来自原设计记录；最后一列为当前 `SUB` 的 DShot 通道索引，与焊盘号含义不同。

| 物理电机号 | 四合一电调 | 该电调电机焊盘号 | SUB 的 DShot 通道 |
| --- | --- | --- | --- |
| M1 | 2 | 2 | 3 |
| M2 | 1 | 2 | 7 |
| M3 | 1 | 4 | 5 |
| M4 | 2 | 1 | 4 |
| M5 | 2 | 3 | 2 |
| M6 | 1 | 3 | 6 |
| M7 | 1 | 1 | 8 |
| M8 | 2 | 4 | 1 |

固件对应位置：[TaskSUB.cpp](../../firmware/SUB/Interface/Examples/TaskSUB.cpp)。不要将焊盘号直接填入固件通道映射。

[系统 MCU 对照表](../../hardware/electrical/mcu-signal-map.csv)进一步追踪到 SUB 的 MCU 引脚：M1–M8 依次为 **PI6、PA1、PA3、PI5、PI7、PA2、PA0、PI2**。这是任务映射与 BSP GPIO 数组的源码结果，不是 A 板接插件针号。DShot 索引与 PWM 索引不同；EC-08/09 已有板内设计网络，跨板配插与信号地仍需逐针核查。完整对应见[系统通信图](../../hardware/electrical/diagrams/system-signals.svg)。

[两块对插板原始制板包与板内网络](../../hardware/pcb/esc-adapter/README.zh-CN.md)已归档。电调侧结构对应 EC-08，插头侧结构对应 EC-09；后者 Gerber 约 100 × 75.554 mm，CAD 完整外廓约 99.975 × 75.529 mm；旧 BOM 的 93 × 74.5 mm 是漏计圆弧的顶点跨度，已纠正。制板前确认板厚/铜厚/材料/表处与实装版，装联前确认连接器完整料号、面别、方向及同版装联清单。板内 U/CN/PAD 编号不能直接替代下表的物理电机号，先记录两板插合后的通断和到 ESC/J-M 的对应。

电调对插板背面：M3、M4、M5、M6 的线从上侧走，其余从下侧走。

![电调对插板背面走线](../assets/thrusters/image_02.jpg)

![电调对插板焊接接口近照，点击查看原图](../assets/thrusters/image_03.png)

作者确认电机端共 **8 个 1W3PIN 插座**，每个接一台推进器的三根相线，均连接到同一电调输出组。三针不固定相序；如电机反向转动，可在对应电调软件中调整方向，再逐路核对实际旋向。接口编号 `J-M01`～`J-M08` 与 M1～M8 对应，见[设备舱接线图与接口表](../../hardware/electrical/equipment-wiring.zh-CN.md)。

原记录将 RM-A 信号标识 **Z–S** 对应到 M1–M8。现有图片不足以替代完整的连接器针脚表；接线时结合板上丝印和所选固件核对，尚缺可逐针检查的最终线束表。

## 3. 核对电调配置

原方案采用支持 DShot 与 3D 双向运行的四合一电调，并建议按 30 A 级别选型；实际品牌、硬件版本及额定电流需以采购记录确认。原实装的 BLHeli32 配置截图如下，可放大查看。

![原实装 BLHeli32 配置截图](../assets/design/image_05.png)

[下载原附 BLHeliSuite32 32.10.0.0](../reference/BLHeliSuite32_32.10.0.0.zip?raw=true)。这是原记录随附的第三方工具，不代表当前任意电调都适配它。先核对电调固件族和版本，再读回配置；不能把 BLHeli32 截图中的全部参数照搬到 BlueJay 或 AM32。

配置后逐一确认：物理电机号、信号通道、双向模式、实际旋向与 CW/CCW 桨叶匹配。调试中先验证控制量与通道，再按推进器厂家允许的试验条件进行低输出转向检查。

<details>
<summary>原笔记中的通用桨向示意（编号不用于本机）</summary>

![原笔记引用的通用八推进器示意，保留原图水印](../assets/design/image_04.png)

原记录注明这是网络示意图，仅以蓝色表示 CW、绿色表示 CCW。图上的电机编号与 FinsROV-Heavy 不同，不用于本机布线。保留原图水印；原始文章链接未随导出提供。

</details>
