# FinsROV MAVLink 2 Dialect (`protocol/`)

[Project Home](../README.md) · [MAVLink 2 Integration Guide](../docs/software/pc-nx-mcu.zh-CN.md)

This directory contains the MAVLink 2 XML definitions (`finsrov.xml`, `minimal.xml`), generated C headers (`generated/c/`), and cross-language test vectors (`test_vectors.json`) used by the **experimental MAVLink 2 integration stack** (`firmware/integrated/` + `software/jetson/fins_bridge/` + [NXTelemetryMonitor `5ebe00e`](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188)).

> [!NOTE]
> Standard joystick builds using **`firmware/SUB`** use the lightweight 28-byte serial frame documented in [`firmware/README.md`](../firmware/README.md) and [`software/jetson/README.md`](../software/jetson/README.md) instead of this dialect.

Checksums for the frozen dialect files are recorded in [`provenance.json`](provenance.json). Keep message IDs and field layouts synchronized across PC, NX, and MCU builds.
