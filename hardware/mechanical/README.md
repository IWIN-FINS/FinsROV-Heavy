<p align="right"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

# Mechanical Parts & Fabrication Files

[Project Home](../../README.md) · [Build Guide](../../docs/README.md) · [Complete 65-Part Index](FILES.md)

This directory contains all individual part models for FinsROV-Heavy—**49 STEP, 7 3MF, 5 PDF, plus F3D, SLDASM, OBJ, and MTL files**—indexed directly by BOM ID.

## How to Locate & Order Parts

1. **Inspect assemblies:** Open the [Vehicle Body STEP](../cad/主体装配.step?raw=true) or extract the [Electronics Enclosure STEP](../cad/舱内装配.step.zip?raw=true) to view component placement.
2. **Match BOM IDs:** Look up each part in the [Body BOM](../bom/BOM.csv) or [Electronics BOM](../bom/BOM-electronics.csv), then grab the corresponding part file in [FILES.md](FILES.md).
3. **Group by fabrication process:**
   - **Sheet Metal (6 mm black-anodized aluminum):** Two identical side plates (`侧板 V2`), one top plate (`顶板 V2`), and two crossbeams.
   - **CNC Machining (aluminum):** Four Ø115 mm enclosure end caps (`EN-05`–`EN-08`).
   - **Buoyancy Foam:** Two custom PVC foam blocks (`0.25 g/cm³`, material rating `250 m`) paired with 22× M4×10 threaded inserts.
   - **FDM 3D Printing:** All seven internal mounting brackets (`MTI-01`–`MTI-07`), camera/sensor mounts, battery supports, and the optional IMU cover. *(Provided 3MF files store part geometry—slice with your preferred filament and strength profile.)*

## Buoyancy & Trim Reference

Unballasted, FinsROV-Heavy is positively buoyant. Typical trim uses **4–5 × 200 g lead weights** (`BU-02`) with M4 adapter spacers (`BU-03`), fine-tuned in water with your final payload. See [09 · Sealing, Leak Check & Trim](../../docs/build/09-sealing-trim.zh-CN.md).
