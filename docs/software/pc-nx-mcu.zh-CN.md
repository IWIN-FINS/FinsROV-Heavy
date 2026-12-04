# PC—NX—MCU MAVLink 2 集成开发版（可选实验）

[复刻教程目录](../README.zh-CN.md) · [固件说明](../../firmware/README.zh-CN.md) · [Jetson 脚本](../../software/jetson/README.md)

> [!NOTE]
> **本页为面向科研与二次开发的可选 MAVLink 2 链路。** 如需进行标准手柄遥控复刻，请直接使用默认的 **`SUB`** 固件与 [Jetson 默认转发教程](../build/06-jetson.zh-CN.md)。

本方案面向多模式操控与轨迹控制研发，采用三端协同架构：

- **地面站 PC**：[NXTelemetryMonitor（固定版本 `5ebe00e`）](https://github.com/ganju2390/NXTelemetryMonitor/tree/5ebe00e2573c8df5b5ad376915fab2da0644c188) — 负责输入映射、轨迹规划与水平闭环；
- **机载 NX**：[`software/jetson/fins_bridge/`](../../software/jetson/fins_bridge/) — 管理 MAVLink 2 通信、时间同步与本地定位输入；
- **底层 MCU**：[`firmware/integrated/`](../../firmware/integrated/) — 基于实验版 BSP 的集成覆盖层，负责执行控制、看门狗超时停机与遥测回传（`UART3 @ 460800 / 8N1`）。

协议定义与测试向量见 [`protocol/`](../../protocol/README.md)。

## 1. 本地模拟闭环测试

准备 Python 3.10+（运行完整 PC 联合测试需 PC 仓库的 Python 3.12 虚拟环境）与 C++17 编译器，在仓库根目录执行：

```powershell
New-Item -ItemType Directory -Force build/integration
g++ -std=c++17 -O2 -Wno-address-of-packed-member -Iprotocol/generated/c -Ifirmware/integrated/Services firmware/integrated/tests/endpoint_host.cpp -o build/integration/endpoint_host.exe
$env:FINS_ENDPOINT_HOST = (Resolve-Path build/integration/endpoint_host.exe).Path
# 如本地已克隆 NXTelemetryMonitor，可设置其路径以运行联合测试
$env:FINS_PC_ROOT = 'D:\FINS\NXTelemetryMonitor'
python -m unittest discover -s software/jetson/tests -v
```

启动本地回环桥接与模拟执行端（Linux 可省略 `.exe`）：

```powershell
cd software/jetson
python -m fins_bridge --mcu-host ../../build/integration/endpoint_host.exe --replay
```

随后在地面站运行 `python -m groundstation --nx 127.0.0.1`（勿同时开启 `--simulate`）即可测试 `手动 → 启用 → 轨迹 → 停止 → 手动` 完整状态机。

## 2. 编译集成版 MCU 固件

确保已拉取子模块并将 CMake 3.21+、Ninja 和 Arm Compiler 6 加入 `PATH`（纯英文无空格路径）：

```powershell
git submodule update --init --recursive
cmake -S firmware/integrated -B build/integrated -G Ninja
cmake --build build/integrated --target Robomaster_A --parallel
```

编译产物位于 `build/integrated/bin/Robomaster_A.elf` 与 `.hex`。

> [!IMPORTANT]
> **实机定深启用开关：** 集成版固件默认关闭实机定深（防止未校准深度基准时触发异常动作）。在实机核准四只压力传感器与统一深度零点后，传入以下 CMake 参数重新编译即可开启：
> ```powershell
> cmake -S firmware/integrated -B build/integrated -G Ninja -DFINS_DEPTH_CALIBRATED=ON -DFINS_DEPTH_DATUM_PA=<基准气压Pa值>
> ```

### 核心运行时特性

- **安全与看门狗**：硬件 RNG 生成会话 ID；命令超时自动退回 `IDLE`、关闭定深并停转电机，需显式重新使能。
- **传感器有效性阈值**：要求 H30 IMU 有效帧年龄 `< 100 ms`、四路压力传感器有效帧年龄 `< 500 ms`。
- **深度计算**：取四只绝对压力传感器均值减去统一零点后除以 `9806.65`（向下为正）。

## 3. Jetson 部署与外部定位接入

安装桥接串口依赖（[`requirements-integration.txt`](../../software/jetson/requirements-integration.txt)），将仓库部署到 `/opt/finsrov` 后先在前台测试：

```bash
cd /opt/finsrov/software/jetson
python3 -m fins_bridge --serial /dev/ttyTHS1 --baud 460800 --bind 192.168.0.2 --pc 192.168.0.1
```

测试通过后，将 [`bridge.env.example`](../../software/jetson/deploy/bridge.env.example) 复制为 `/etc/finsrov/bridge.env`，停止默认 `streamer.service`，安装并启用 [`fins-bridge.service`](../../software/jetson/deploy/fins-bridge.service) 与 [`fins-video.service`](../../software/jetson/deploy/fins-video.service)（通过 `journalctl -u fins-bridge -u fins-video` 查看运行日志）。

### 本地定位输入接口（UDP `127.0.0.1:54323`）

外部定位或惯性里程计节点可向 `127.0.0.1:54323` 发送 UTF-8 JSON 数据报：

```json
{"source_us":10000000,"sample_seq":1,"reset_id":0,"x":0.0,"y":0.0,"yaw":0.0,"vx":0.0,"vy":0.0,"yaw_rate":0.0,"depth":0.5,"valid":1,"depth_valid":1}
```

- `source_us`：NX 单调时钟微秒时间戳（不得滞后或超前 `> 5 ms`）。
- 坐标系：局部世界系，机体前左上，yaw 逆时针为正，深度向下为正（单位 `m`、`m/s`、`rad`、`rad/s`）。
- `sample_seq` 递增，坐标系重置时递增 `reset_id`；定位失效发 `valid=0`，断更超过 `200 ms` 或重置将自动退出轨迹会话。
