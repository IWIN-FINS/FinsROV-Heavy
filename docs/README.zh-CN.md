# FinsROV-Heavy 复现任务与资料

[项目首页](../README.zh-CN.md) · [English](README.md)

## 可独立执行的任务

| 任务 | 完成结果 | 条件 |
| --- | --- | --- |
| [模型与BOM检索](build/01-overview.zh-CN.md) | 找到组件对应文件与物料编号 | 打开仓库模型和表格 |
| [电机编号与电调分组](build/motor-identification.zh-CN.md) | 八路电机标签与两块电调分组 | 断电 |
| [上下排端子识别](build/terminal-identification.zh-CN.md) | 上排18P灯光、下排20P压力标签 | 断电，按作者示意图方向 |
| [压力Modbus读取与改地址](build/05-pressure-sensors.zh-CN.md) | 单只读回、地址与用户区保存记录 | 本机传感器既有通信连接、单主站 |
| [PC与Jetson网络检查](build/06-jetson.zh-CN.md) | IPv4直连通信与设备枚举结果 | 已启动且网口可用的两机 |

## 证据与原件

[机架原记录](build/02-frame.zh-CN.md) · [EC-07设计附件](build/03-power-board.zh-CN.md) · [电机源码映射](build/04-thrusters.zh-CN.md) · [舱内组件索引](build/08-enclosure-assembly.zh-CN.md) · [密封附件与设计参数](build/09-sealing-trim.zh-CN.md)

[机械模型](../hardware/mechanical/README.zh-CN.md) · [电气档案](../hardware/electrical/README.zh-CN.md) · [原始软件和手册](reference/README.md) · [来源记录](SOURCES.md)

[软件/文档检查范围](build/07-bring-up.zh-CN.md)与硬件试验结果分别记录，台账一致性不构成整机上电或下水验收。
