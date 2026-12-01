# 系统电气记录档案

[电气目录](README.zh-CN.md)

SYS-01 Rev C（2026-11-30）保存74条功能连接、17条MCU映射、44组线束记录与10组端子分组。它是历史证据台账，不是实测线束表，也不是逐针安装指令。此次公开教程清理没有改写这些原记录的状态或数值。

## 阅读证据层级

| 原状态 | 记录含义 |
| --- | --- |
| 功能确认 | 作者文字或原装配记录描述的功能关系 |
| 逻辑核对 | 文档与手册之间的接口配对 |
| 源码推导 | 固件任务、BSP、外设配置的逻辑映射 |
| 待核 | 原台账明确保留的未定信息 |

上述状态均不表示端面针序、实际硬件版本或导通已经验证。MCU GPIO、板内网络名、电机号与连接器针号不能互换。

## 归档文件

[JSON](system-wiring.json) · [工作簿](system-wiring.xlsx) · [连接CSV](system-connections.csv) · [MCU映射CSV](mcu-signal-map.csv) · [线束CSV](system-harness.csv) · [端子CSV](system-terminal-allocation.csv) · [历史图册](diagrams/system-wiring.pdf)

记录编号 W-SYS-* 和 H-SYS-* 用于追溯。2026-12-01作者确认[上排18P灯光、下排20P压力](../../docs/build/terminal-identification.zh-CN.md)，并提供本机Modbus协议及默认115200。最新[压力通信任务](../../docs/build/05-pressure-sensors.zh-CN.md)按该协议编写；历史台账保留原版本。

## 来源完整性

JSON 的 sources 保存原文路径和 SHA-256；文本采用 LF 规范化，二进制按字节计算。历史记录对应清理前的源文档，可从 Git 提交 `16e22840206267a2cfa4959fe1f5f4562852ddae` 追溯。本次更新了公开说明，保留原台账哈希，来源检查会提示源文变化；不能只更新哈希就认定硬件记录已复核。

图表、CSV与工作簿一致，只能证明数据版本一致，不能证明机器人实装正确。当前可执行的断电任务见[电机编号指南](../../docs/build/motor-identification.zh-CN.md)。

按登记时的源版本重放离线检查：

```powershell
python -X utf8 hardware/electrical/verify_system_wiring.py --source-revision 16e22840206267a2cfa4959fe1f5f4562852ddae
```

该选项从指定 Git 提交读取来源，检查当前归档表与原版本的哈希、CSV/XLSX、源码 GPIO 及 SVG；不把当前改写的说明当作原文。省略选项仍严格检查当前工作树来源。
