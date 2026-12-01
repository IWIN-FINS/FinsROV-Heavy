# 设备舱接口记录索引

[电气目录](README.zh-CN.md) · [电机编号核对](../../docs/build/motor-identification.zh-CN.md)

EQ-01 Rev C 保存作者说明中的接口功能名及历史逻辑编号。J-M01～08 对应 M1～M8，J-PRS-*、J-LGT-*、J-EXT-* 分别是压力、灯光和扩展功能的文档编号；它们不是通过端面测量建立的物理针位图。

## 原始标注与归档表

- [电机与对插板照片](references/motor-esc/README.zh-CN.md)：用于电机号与输出组识别。
- [作者信号侧原标注](references/equipment/signal-panel-reference.png)：功能位置图，原图完整保存。
- [接口工作簿](equipment-wiring.xlsx)、[接口清单](equipment-connectors.csv)、[逐针记录](equipment-pinout.csv)、[端子记录](equipment-terminals.csv)、[历史图册](diagrams/equipment-wiring.pdf)：按原记录保存的功能关系，不作为实装接线操作页。

作者2026-12-01确认上排18P为灯光、下排20P为压力，两张图分别标注不同排。可按[端子识别指南](../../docs/build/terminal-identification.zh-CN.md)完成整排标签；此用途识别不定义模块A/B到端子每针的导通。

## 编号解释

作者确认的电机分组可通过[断电编号指南](../../docs/build/motor-identification.zh-CN.md)逐步核对。每组三根电机相线归属于同一电机输出组，不能作为24V/GND/控制线解释。三路灯PWM信号保持独立；软件同步开关不意味着电气短接。

原台账及作者资料保留在仓库中，以供版本追溯；其证据层级见[系统档案说明](system-wiring.zh-CN.md)。
