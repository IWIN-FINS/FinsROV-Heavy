# 电气资料开发交接

初版日期：2026-11-18。本页按 2026-11-30 作者照片更新至 **SYS-01 Rev C**；作者补充记录见 [AUTH](author-confirmations.zh-CN.md)。

## 本轮交付

- [系统接线说明](../../hardware/electrical/system-wiring.zh-CN.md)：电源分配边界、NX 三线串口、传感器、云台、照明、CAN、PLC 与烧写接口。
- [三页 A3 图册](../../hardware/electrical/diagrams/system-wiring.pdf)：供电、通信执行链与新增 20P/18P 端子功能分组，三页均有可编辑 SVG。
- [系统工作簿](../../hardware/electrical/system-wiring.xlsx)：保留 74 条功能连接、17 条 MCU 对照、44 组线束编号，增加 10 组端子分配；四张 CSV 与四个工作簿页签共用 JSON。
- 主供电 1/2 正、3/4 负，同极性两线并接一个 LCB60 匹配插头；单个放电口足够，未将此结论转写成连接器厂家额定电流。
- 保留的 24V 标签为电池直供，供应商范围 16.8–25.2 V。2026-11-30 作者更正：压力计由 A 板提供 12V，UART8 经串口转 RS-485 模块与 20P 接到四只压力计。
- 20P 的四个 4P 同信号组分别用互联短接件，PLC/CAN 两线各自独立；20P 无固定顺序，复刻者按布线安排并记录。18P 三灯与 NX 共用的正负供电组各 4P、三路 PWM 各 1P；L1/L2/L3 对应 PWM10/11/12、PH11/PH12/PI0；余 7P 自由分配。
- 最终 EDA 已删除 R12，旧焊装争议关闭；旧 HTML 保留，最终制板/装联文件的替换由[电源板定版清单](../../hardware/pcb/assembly/revision-checklist.zh-CN.md)跟踪。
- 默认固件为 SUB，仅手柄控制；三路灯同一个软件亮度状态不等于物理短接或 UI 分别调亮度。

## 验证与重建

从仓库根目录执行：

```text
python hardware/electrical/system_data.py
python hardware/electrical/diagrams/render_system_wiring.py
node hardware/electrical/build_system_workbook.mjs
python hardware/electrical/verify_system_wiring.py
```

PDF 生成需要 ReportLab 和中文 TrueType 字体，非 Windows 使用 `FINS_PDF_FONT` 指定字体。Excel 生成器需要可导入的 `@oai/artifact-tool`，其第一个可选参数为 JSON 绝对路径，第二个为预览输出目录。`verify_system_wiring.py` 仅用 Python 标准库，且不接触硬件。新生成器不自动运行旧图纸生成器或改写已有工作簿。

本轮已读取其他 agent 定稿的 BAT/EQ/JET/PWR 与 AUTH 来源。后续任何来源文件变化都会使整文件哈希失效；应先审阅是否改变连接含义，再按上述顺序刷新来源和生成物并校验，不要压制来源变化提示。新记录应写回源数据再生成，避免覆盖仅填在 Excel 中的内容。

本轮完成的检查：

- 四张 CSV 与 JSON 全部字段一致；导出 XLSX 重新读取 OOXML，核对每个表格单元格、四张筛选表及冻结窗格；验证 20P/18P 占位总数和独立信号规则。
- 从实际 SUB 宏、GPIO 数组、UART 注释与 TIM 配置重新计算/核对八路 DShot、串口和三路灯引脚；核对实验快照的串口波特率。
- 来源 SHA-256 与生成时记录一致；文本先统一 LF，二进制按原字节核对。
- 三张 SVG 可解析；PDF 为三页 A3 横版，全部页面已渲染检查；工作簿四个页签的首尾区段已渲染检查，未见裁切或乱码。
- 未执行实机导通、上电、充电、烧写、CAN 采集或推进器试验。

## 尚需实物或原工程确认

1. EC-07 输入/输出物理端子、其余负载的保护路径与回流、保护参数、铜排规格和最终匹配的制板/装联发布文件。
2. 主供电焊点与每芯通流验证，EC-08/09 逐针网络、板端插座针号、连接器观察面、线径/长度/端子、CAN 终端与参考地、PLC 板端和系缆。
3. 实装 H30 型号/供电/电平，RS-485 转换模块型号/电平/方向控制/端子及模块供电，云台两轴/型号/地址，LF/GM/RF 与 L1/L2/L3 的灯位映射、电平及电源组端接工艺，烧写口针序。

20P 原机顺序、主电源四芯功能、压力供电来源和 R12 焊装选择已不属于未决问题。4P 互联短接件采购链接来自作者，本次未读取到商品页，未补猜间距、电流或适配型号。软件 agent 可引用源码映射，但不能把它当作实机部署验证。

## 2026-11-30 对插板资料增量

[两块对插板归档](../../hardware/pcb/esc-adapter/README.zh-CN.md)新增原 ZIP、28 个成员校验信息、外形/钻孔、板内设计网表与元件位置记录。两板各 25 个网络；没有飞针实测报告。EC-08/09 的“完全缺网表”状态改为“跨板配插及到 ESC/J-M 的映射待核”；DShot 和信号地单独追踪。插头侧 Gerber 约 100 × 75.554 mm，STEP 圆弧外廓约 99.975 × 75.529 mm；旧 BOM 的 93 × 74.5 mm 是顶点跨度，已纠正。工艺和实装版本仍待确认。

系统台账更新为 SYS-01 Rev C，保留 74/17/44/10 条记录，加入 ADAPTER 与 ADAPTER_FILES 来源并刷新 THR 哈希，重新生成 CSV、Excel、SVG 与 PDF。已有 E02/M02/M03/V01 继续跟踪实装、工艺及测量，EC-07 E01 保持开放。前文 Rev B 验证是历史记录，本次复核结果见归档与本轮交付记录。

本次核验：两份归档与作者原 ZIP 逐字节相同，28 个成员 CRC/哈希及派生表通过；STEP 板实体直线/圆弧外廓可由 `inspect_cad_reference.py` 复算。系统 CSV/XLSX、来源哈希、SUB 引脚与 SVG 检查通过；机械脚本核对 65 个原文件、归档及两套 BOM（55/37 行）通过。舱内 BOM 仅更新 EC-08/09 的 8 个数据单元格及两行高度，其余页签、样式、表格、冻结窗格、链接与单元格值已核对保留。657 个本地 Markdown 文件目标存在；图册和工作簿变更区域完成视觉检查。未进行铜层 DRC/独立连通性、CAM 生产审核、实板尺寸/通断、载流/温升或上电试验。
