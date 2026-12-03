# Reference Tools & Manuals / 原厂工具与参考手册

[Build Guide (EN)](../README.md) · [复刻教程目录（中文）](../README.zh-CN.md)

This folder bundles the vendor software, configuration walkthrough video, and carrier board manual used during FinsROV-Heavy setup. Third-party tools and manuals remain under their original vendor terms.

本目录汇总复刻过程中用到的原厂调试软件、操作录像及硬件说明书，供直接下载使用（第三方软件与手册仍适用其原厂许可条款）。

| File / 文件 | Purpose / 用途 |
| --- | --- |
| [BLHeliSuite32 32.10.0.0](BLHeliSuite32_32.10.0.0.zip?raw=true) | BLHeli_32 ESC configuration tool (motor direction & DShot settings) / 四合一电调调参软件 |
| [PCM380 Utility V0.1](PCM380曲线拟合调试软件用户版V0.1.rar?raw=true) | Vendor pressure-sensor utility / 水压计调试软件 |
| [Pressure Sensor Setup Video](<用户调试软件V0.1 2025-10-29 16-39-50.mp4?raw=true>) | Screen recording of pressure-sensor parameter configuration / 水压计参数调试操作录像 |
| [DM-Orin-NX V2.X Manual V1.0](<达妙科技DM-ORIN NX V2.X使用说明书V1.0.pdf?raw=true>) | Carrier board pinout and hardware manual / 达妙 Orin NX V2.X 载板使用说明书 |

## Related Files

- **Interactive Power Board BOM (`EC-07`):** [`hardware/pcb/assembly/`](../../hardware/pcb/assembly/README.md)
- **Pressure Sensor Modbus Protocol PDF:** See [05 · Pressure Sensors (RS-485 Modbus)](../build/05-pressure-sensors.zh-CN.md)
- **Jetson Host Scripts:** [`software/jetson/`](../../software/jetson/README.md)
