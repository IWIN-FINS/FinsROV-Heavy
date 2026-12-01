# 电调对插板制板归档

[PCB 目录](../README.md) · [电机编号与源码映射](../../../docs/build/04-thrusters.zh-CN.md) · [BOM](../../bom/BOM-electronics.csv)

2026-11-30 接收作者提供的两份 ZIP，保留原名、原始字节和包内所有成员，未重新打包。来源为作者的“ROV平台开源”目录。包内文件只读解析，没有运行随附内容、联络板厂、下单或实物验证。本批为EC-08/09的独立设计归档。

## 下载与版本

| 原始包 | 大小 | 包内导出标记 | BOM 对照依据 |
| --- | ---: | --- | --- |
| [电调侧 ZIP](archives/电调对插板-电调侧.zip?raw=true) | 45022 bytes | 2026-11-30 14:57:30 | 80 × 40 mm、U1–U4 四组 12P、CN1–CN8 八组三针，与 EC-08（CAD 名“公板”）结构相符 |
| [插头侧 ZIP](archives/电调对插板-插头侧.zip?raw=true) | 48519 bytes | 2026-11-30 14:56:26 | U1–U4 四组 12P、无 CN、另有相线焊盘，对应 EC-09（CAD 名“母板”）的配对结构；旧 BOM 顶点跨度已纠正；结构对应不等于实装版本认证 |

两包均标记 `EasyEDA Pro v4.1.100`、`Gerber Generator version 0.3`。导出时间没有时区信息，不是 PCB 修订号；包内没有可确认的工程修订标识。“公/母”沿用原 BOM/CAD 标签，不是从“电调侧/插头侧”名称推导出的连接器性别。飞针文件无采购料号，不能据此证明已装连接器的公母、针号观察面或插合配对。

现有 BOM 工作簿的“板载明细”页还保留 CAD 模型料号：EC-08 的 U 为 `12P-P2.00_KH-A01M-A-M5-12P`，CN 为 `MR30PB-M30.A.G.Y`；EC-09 的 U 为 `12P-P2.00_LX_XDCZ-20F1-12P`。本次导出的四组 12P 间距约 2 mm，CN 数量/三针结构与此相符。原[装配近照](../../../docs/assets/thrusters/image_03.png)可见异形板、六处支柱和四组连接器，与插头侧轮廓布局相符；照片仍不足以核准料号、板版及插合后的编号方向。请核对这些已有候选料号，而非重新按名称猜测公母。

SHA-256（原 ZIP 字节）：

```text
电调对插板-电调侧.zip
4e7ba90f390c2af20181ace7e4261cf2494ce81ade6638c40f0ae4a9b5ac755d
电调对插板-插头侧.zip
5788649eea2f953008c022a1c0c14323e861115bc8d5d12e930151397c82dc20
```

[机器清单与几何/孔表](manifest.json) · [全部 28 个 ZIP 成员、大小、CRC、SHA-256 与时间](members.csv)。少数 ZIP 成员名未设 UTF-8 标志，清单同时记录 ZIP 解码名和 GBK 显示名，原包不改名。

## 制造数据检查

| 项目 | 电调侧 / EC-08 结构 | 插头侧 / EC-09 配对结构 |
| --- | --- | --- |
| 铜层 | GTL / GBL，共 2 个铜层文件，无内层文件 | GTL / GBL，共 2 个铜层文件，无内层文件 |
| 阻焊 / 丝印 | GTS、GBS、GTO、GBO | GTS、GBS、GTO、GBO |
| 外形 GKO | 单闭合轮廓，80 × 40 mm，四角 R2 mm | 单闭合异形轮廓，约 100 × 75.554 mm（含圆弧极值） |
| PTH | 76 孔：Ø1.00000 ×48、Ø1.80000 ×24、Ø3.00000 ×4 mm | 270 孔：Ø0.30500 ×216、Ø1.10002 ×48、Ø3.00000 ×6 mm |
| NPTH | 未提供独立 NPTH 文件；不将 PTH 安装孔改为 NPTH | Ø2.20000 ×8 mm |
| 独立过孔 DRL | 无 | 216 个 Ø0.30500 孔，坐标/孔径全部已包含在 PTH 文件中，不重复叠加 |
| 锡膏 | 未提供 GTP / GBP | GTP / GBP 各 24 个焊盘闪绘，不等于元件贴装清单 |
| 辅助文件 | GDL、GDD、FlyingProbeTesting.json、PCB 下单说明 TXT | 同左 |
| 原理图、可编辑 PCB、采购 BOM、装联坐标/DNP、制板工艺单 | 均未随包提供 | 均未随包提供 |

Gerber 为毫米、绝对坐标、4 位整数/5 位小数；钻孔文件为 `METRIC,LZ,0000.00000`，坐标带小数点。尺寸取外形中心路径，不把绘线宽度算进成品外形。GDD 是钻孔示意层，不能替代 DRL。未发现槽孔指令；孔径按文件标称值保留，不作为成品孔公差承诺。

**旧 BOM 尺寸摘录已纠正**：本包 GKO 的 X 极值约 ±49.999915、Y 极值 ±37.77702 mm，即约 100 × 75.554 mm。继续追踪现有 STEP 的 Board 子实体，确认旧值 93 × 74.5 mm 来自顶点跨度，漏计圆弧极值；不是已证实的 7 mm 板宽版本变化。[CAD 比较记录](cad-comparison.json)保留源 STEP ZIP/成员哈希、实体编号和计算结果：

| 板 | STEP 顶点跨度 mm | STEP 完整边界外廓 mm | 本包 Gerber 外廓 mm |
| --- | --- | --- | --- |
| EC-08 | 79.974760 × 39.974679 | 79.974760 × 39.974679 | 80 × 40 |
| EC-09 | 93 × 74.516669 | 99.974611 × 75.528775 | 约 100 × 75.554040 |

STEP 局部坐标中的直线端点及受裁剪圆弧极值均已计算，单板上下表面厚度约 1.6 mm。两板Gerber与CAD外廓每个方向约差0.025 mm；这是文件间几何差值，不是公差验收。CAD厚度记录不定义Gerber的制板厚度。

本节记录导出图形的几何信息，不定义制板工艺或装联参数。

## 可直接复核的板内网络

| 板 | 焊盘明细（保留原单位 mil） | 板内同网表 | 元件位置记录 | 外形/孔位预览 |
| --- | --- | --- | --- | --- |
| 电调侧 | [pins.csv](esc-side/pins.csv) | [networks.csv](esc-side/networks.csv) | [components.csv](esc-side/components.csv) | [geometry.svg](esc-side/geometry.svg) |
| 插头侧 | [pins.csv](connector-side/pins.csv) | [networks.csv](connector-side/networks.csv) | [components.csv](connector-side/components.csv) | [geometry.svg](connector-side/geometry.svg) |

以上表格来自随包 `FlyingProbeTesting.json`，是设计导出的网络资料，**不是已经完成飞针检测的报告**。删除行标识后仅合并完全重复记录：电调侧 152 原始行 → 76 条独立焊盘记录；插头侧 156 原始行 → 102 条。每板 25 个网络。原始记录仍完整保留在 ZIP。`components.csv` 只含参考标号、面别、位置和角度，没有料号，不作为采购 BOM 或定版装联坐标使用。

电调侧：每个 U 的相邻两针同网，四个 U 各承载六组独立网络，连接八个 CN 的三相端：

| U | 第一组三相端 | 第二组三相端 |
| --- | --- | --- |
| U1 | CN1 | CN2 |
| U2 | CN3 | CN4 |
| U3 | CN5 | CN6 |
| U4 | CN7 | CN8 |

每行的第一组 `CN:3 / 2 / 1` 分别接 `U:1+2 / 3+4 / 5+6`；第二组 `CN:3 / 2 / 1` 分别接 `U:7+8 / 9+10 / 11+12`。例如 CN1_3、U1_1、U1_2 同属 `$1N195`。PAD1–PAD4 在设计中标为 GND，不能据此推定实物接外壳或信号地。

插头侧：U1 对应 M11/M12/M13/M21/M22/M23，U2 对应 M31…M43，U3 对应 M51…M63，U4 对应 M71…M83；每组六个网络依次接 U 的 1+2、3+4、5+6、7+8、9+10、11+12。同一相线网络同时连到上下两面焊盘，具体 PAD 编号见同网表。PAD1–PAD6 标为 GND。**M11…M83 是本包网络名，不自动等于系统物理电机 M1…M8。**

两个包的 U1–U4 各有自己的标号和朝向，不能假设 U1 对 U1、1 对 1，也不能从网络名建立到 J-M01…08 或 ESC 输出组的跨板映射。此处仅记录板内设计网络。DShot 输入及信号地需要单独追踪，不能把这批相线网络当成控制信号接线。

预览使用 Gerber 顶视坐标，底面不镜像，灰色为 PTH、橙色为 NPTH、蓝点为飞针焊盘位置；它是几何检查辅助图，不是可照着焊线的插头端面图。

## 验证与后续记录

```text
python -X utf8 hardware/pcb/esc-adapter/inspect_release.py
python -X utf8 hardware/pcb/esc-adapter/inspect_cad_reference.py
python -X utf8 hardware/electrical/verify_system_wiring.py
python -X utf8 hardware/mechanical/check_release.py
```

检查脚本核对原 ZIP CRC、全部成员与原包 SHA-256、生成表格、外形闭合/圆弧极值和过孔重复关系；使用 `--write` 可从原包重建派生清单。它是针对本批格式的解析器，不是完整 Gerber CAM 查看器。复核铜层、阻焊、短路/开路、电流及实际尺寸仍需要最终 EDA/CAM 与实板依据。

本页的解析结果限定为归档文件、几何及板内网络，不构成实装连接器的端面图。
