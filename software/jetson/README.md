# Jetson Onboard Software

[Project Home](../../README.md) · [Full Setup Tutorial (中文)](../../docs/build/06-jetson.zh-CN.md)

These scripts form the **default Jetson Orin NX runtime for `firmware/SUB`**, handling joystick UDP-to-UART control forwarding, raw telemetry relay, and low-latency H.264/RTP camera streaming.

## Files

| File | Role |
| --- | --- |
| [`V5StreamerNX.py`](V5StreamerNX.py) | Receives 41-byte joystick UDP packets (`:12345`), sends 28-byte SUB frames over UART, and forwards serial telemetry to PC (`:54321`) |
| [`GStreamerTest.py`](GStreamerTest.py) | Captures `/dev/video0` and streams H.264/RTP over UDP to PC (`:5600`) |
| [`StreamerStart.sh`](StreamerStart.sh) | Launches and supervises both scripts together, cleaning up child processes on exit |
| [`streamer.service`](streamer.service) | `systemd` service template for autostart (update `User`, paths, and `PYTHON_BIN`) |

## Default Network & Protocol Settings

| Parameter | Default Value |
| --- | --- |
| **Jetson / Surface PC IP** | `192.168.0.2` / `192.168.0.1` (subnet `255.255.255.0`) |
| **Joystick UDP Input** | Port `12345` · 41-byte little-endian struct `<6f15B2b` |
| **MCU Serial Link** | `/dev/ttyTHS1`, `115200 / 8N1`, no flow control |
| **MCU Command Frame** | `0xAA` + 25-byte `<5f3B2b` payload + 2-byte little-endian Modbus CRC16 (28 bytes total) |
| **Telemetry UDP Output** | PC port `54321` (raw UART chunks; reassemble and verify frame CRC on the receiver) |
| **Video Stream** | `/dev/video0`, MJPEG `1280×480 @ 30 fps` → H.264 `4 Mbit/s`, RTP payload `96` → PC UDP `5600` |

## Quick Start

1. Install dependencies (`python3-serial` / `pyserial` and GStreamer plugins) and add your user to `dialout,video` as shown in the [Jetson Setup Tutorial](../../docs/build/06-jetson.zh-CN.md).
2. **Jetson Orin Nano users:** set `USE_NVENC = False` at the top of `GStreamerTest.py` (Orin Nano uses software H.264 encoding instead of NVENC).
3. Run both services interactively via `bash StreamerStart.sh`, or install `streamer.service` for automatic startup on boot.

Run offline unit tests from this directory:

```bash
python3 -m unittest discover -s tests -p test_offline.py -v
```

## Experimental MAVLink 2 Bridge

The `fins_bridge/` package and `deploy/fins-*.service` units belong to the optional **MAVLink 2 integration stack** (paired with `firmware/integrated/` and `NXTelemetryMonitor`). See [PC–NX–MCU Integration Guide](../../docs/software/pc-nx-mcu.zh-CN.md). Do not mix `fins_bridge` with `firmware/SUB`.
