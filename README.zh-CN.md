<p align="right"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

![FinsROV-Heavy 左前方视图。相机位于两块黄色浮力块之间，推进器装在开放式机架内。](media/finsrov-heavy-hero.png)

# FinsROV-Heavy

FinsROV-Heavy 是我们在水下惯性里程计实验中使用的开放式遥控水下机器人（ROV），搭载 4 台水平推进器和 4 台垂直推进器。RoboMaster A 型主控板采集 IMU 数据、4 只压力传感器的深度读数和推进器实测转速，加上时间戳后发送给舱内的 Jetson Orin NX。

## 复现任务

[任务目录](docs/README.zh-CN.md)提供模型/BOM检索、断电电机编号、上下排端子识别、单只压力Modbus操作和PC—Jetson直连网络检查。每项分别说明条件与完成结果。

[实物三维网站](https://iwin-fins.github.io/FinsROV-Heavy/)用于查看布局与资料。[网站说明](web/README.zh-CN.md)

## 硬件资料

| 装配 | CAD 模型 | 物料清单 |
| --- | --- | --- |
| **机器人本体** · 机架、密封舱、推进器、浮力块、相机、照明及外装传感器 | [下载 STEP · 9.7 MiB](hardware/cad/主体装配.step?raw=true) | [预览 CSV](hardware/bom/BOM.csv) · [下载 Excel](hardware/bom/BOM.xlsx?raw=true) |
| **舱内装配** · 主控板、机载计算机、配电板、电调、接插件及安装件 | [下载 STEP 压缩包 · 26.2 MiB](hardware/cad/舱内装配.step.zip?raw=true) | [预览 CSV](hardware/bom/BOM-electronics.csv) · [下载 Excel](hardware/bom/BOM-electronics.xlsx?raw=true) |

本体 BOM 的数量按一台机器人计，舱内 BOM 的数量按一个电子舱计。

### 加工图纸与单件模型

[机械文件索引](hardware/mechanical/README.zh-CN.md) · [65 个原文件完整索引](hardware/mechanical/FILES.md)

按 BOM 编号查找 CNC 舱盖、机架板件、浮力块、FDM 安装件及舱内安装件。索引保留原始文件名与BOM对应，供数字资料检索。

### 电气资料

[证据档案](hardware/electrical/README.zh-CN.md)保留作者说明、原图及历史台账。上排18P为灯光，下排20P为压力；[压力通信任务](docs/build/05-pressure-sensors.zh-CN.md)使用作者指定Modbus协议，本机默认115200。台账中的逻辑关系不能当作端面针位或实测导通记录。

### 电源缓启动与过流保护板（EC-07）

查看或修改 LM5069 电源板设计请使用立创开源工程。作者已确认最终 EDA 删除 R12。仓库保留制板 ZIP 和旧交互式装联 BOM；旧 HTML 仍含 R12，它记录的是较早导出版本。

[查看立创开源工程](https://oshwhub.com/gan_ju/lm5069-dian-yuan-huan-qi-dong-yu-guo-liu-bao-hu-ban) · [下载 PCB 制板文件](hardware/pcb/PowerBoard.zip?raw=true) · [设计附件与交互式BOM](docs/build/03-power-board.zh-CN.md)

[全部 PCB 资料](hardware/pcb/README.md) · [两块电调对插板原包与板内设计网络](hardware/pcb/esc-adapter/README.zh-CN.md)。2026-11-30 原包已归档；板内设计网络不等于实物配插或检测记录。

## 嵌入式固件

**默认复刻采用 SUB，仅以手柄操控为当前目标。** 惯性里程计与 MAVLink 集成版保留为可选实验版本，不纳入默认部署。

| 版本 | 用途 |
| --- | --- |
| [SUB](firmware/SUB/) | 默认：手柄操控及该源码已有的控制辅助 |
| [惯性里程计实验](firmware/inertial-odometry/) | 惯性里程计实验及扩展的传感器、执行器遥测 |
| [MAVLink 集成开发版](firmware/integrated/) | 配合新 NX 桥接和固定上位机协议；已有主机接口和模拟执行端的测试记录 |

两套旧版快照记录了各自的 FineSUB 源提交，并固定依赖版本；集成版复用实验快照源码，单独提供控制任务和协议适配。选择固件时请对照编译方法和上位机通信配置。[固件使用说明](firmware/README.zh-CN.md)

FineSUB 固件适用各源码目录中的 MPL-2.0 许可证，第三方组件适用其各自许可证。[固件许可说明](firmware/README.zh-CN.md#许可证)

## Jetson 软件

[脚本与协议](software/jetson/README.md)保留软件实现；[直连网络任务](docs/build/06-jetson.zh-CN.md)用于已启动设备的网络检查。SUB与MAVLink是不同协议，不能混用。

Windows 多模式上位机已在独立仓库提供：[NXTelemetryMonitor · 固定版本 `5ebe00e`](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188)。它支持手柄与轨迹控制，已有模拟联调记录，使用 MAVLink 2 协议。本仓库原有 SUB 转发脚本和两套固件快照使用旧协议，不能直接与新上位机混用。这些记录验证软件接口与模拟执行端。

可选的 MAVLink 开发链路使用 **固定上位机 + `fins_bridge` + 集成固件**，见[三端部署、验证与限制](docs/software/pc-nx-mcu.zh-CN.md)。该开发版的实机定深能力默认关闭，须核准传感器标定与共同深度基准后启用；当前实现未接入惯性里程计推理和原始传感器输入。这些限制和能力标志专属于集成版，不改写 SUB 的控制行为。

## 资料使用

从[任务目录](docs/README.zh-CN.md)选择可独立完成的工作；原BOM、CAD与设计附件通过各自索引追溯。
