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

标准检查使用 Python 3 标准库。在仓库根目录执行：

```powershell
python -X utf8 hardware/electrical/verify_system_wiring.py
```

普通 Git 克隆和不带 `.git` 的源代码归档均使用同一命令，不需要安装第三方包、取得 D 盘材料或访问网络。请保留仓库完整目录结构。

检查分为两层：

1. **历史电气来源**：`system-wiring.json` 的来源哈希保持原值。15个已编辑文档的原始字节来自随仓库提供的来源包，其余未变来源直接读取仓库文件。逐项核对原登记哈希，再检查74条记录、CSV/XLSX、源码GPIO与SVG。
2. **当前指南关系**：[版本清单](provenance/source-versions.json)逐项记录15个文档的当前哈希、修订提交和改写原因，检查当前文件符合该修订。它们作为现行阅读入口，不替换历史台账的原证据。任何不匹配均以非零退出码终止。

来源包及获取方式详见[来源版本说明](provenance/README.zh-CN.md)。校验不修改文件，不自动接受新哈希；后续修订须审查文档与原记录的关系并提交对应版本清单。

文件完整性和源码映射校验不表示端面针序、硬件版本或导通已经实测。当前断电识别任务见[电机编号指南](../../docs/build/motor-identification.zh-CN.md)。
