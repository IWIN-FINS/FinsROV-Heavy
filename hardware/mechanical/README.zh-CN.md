<p align="right"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

# 机械零件与加工文件

[项目首页](../../README.zh-CN.md) · [复刻教程](../../docs/README.zh-CN.md) · [65 个单件完整清单](FILES.md)

本目录收录 FinsROV-Heavy 的全部单件机械模型与图纸——共 **49 个 STEP、7 个 3MF、5 个 PDF，以及 F3D、SLDASM、OBJ、MTL 各 1 个**，按 BOM 编号清晰归档。

## 查找与下单流程

1. **对照总装模型**：打开[主体装配 STEP](../cad/主体装配.step?raw=true)或解压[舱内装配 STEP](../cad/舱内装配.step.zip?raw=true)查看零件位置与装配关系。
2. **按 BOM 编号检索**：在[本体 BOM](../bom/BOM.csv)或[舱内 BOM](../bom/BOM-electronics.csv)查到物料编号后，直接到[65 文件索引](FILES.md)下载对应单件模型。
3. **按加工工艺分组下单**：
   - **铝合金钣金（6 mm 黑色阳极氧化）**：两块相同侧板（`侧板 V2`）、1 块顶板（`顶板 V2`）与 2 根横梁。
   - **铝合金 CNC 加工**：4 件 Ø115 mm 密封舱端盖（`EN-05`～`EN-08`）。
   - **定制浮力块**：2 件 PVC 发泡浮力块（密度 `0.25 g/cm³`，材料耐压参数 `250 m`），配合 22 颗 M4×10 预埋螺母安装。
   - **FDM 3D 打印**：舱内 7 种主支架（`MTI-01`～`MTI-07`）、相机/水压计支架、电池支撑件及选装 IMU 保护壳。（随附 3MF 仅含几何模型，请按所用耗材与打印机自行切片。）

## 浮力与配平参考

整机未加配重时呈正浮力，实机经验配重为 **4–5 块 200 g 铅块**（`BU-02`），配合 `BU-03` 垫片用 M4 螺钉固定，下水后按实际载荷微调。详见[09 · 密封检查与水中配平](../../docs/build/09-sealing-trim.zh-CN.md)。
