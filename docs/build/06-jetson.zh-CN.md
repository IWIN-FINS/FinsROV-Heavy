# 06 · Jetson Orin NX 网络、串口与图传配置

[复刻教程目录](../README.zh-CN.md) · 上一步：[05 · 压力传感器配置](05-pressure-sensors.zh-CN.md) · 下一步：[07 · 整机联调检查](07-bring-up.zh-CN.md)

本章介绍 **Jetson Orin NX（达妙 DM-Orin-NX-CB-V2.X 载板 + JetPack 6.2）** 与地面站 PC、RoboMaster A 主控板及双目相机的完整配置步骤，配套默认 **`SUB` 固件**运行控制转发与 H.264 图传。

如使用 **Jetson Orin Nano**，网络与串口步骤相同，但因无 NVENC 硬件编码器，需在 `GStreamerTest.py` 中将 `USE_NVENC` 设为 `False` 使用 CPU 编码。载板硬件接口详情见[达妙载板说明书 PDF](<../reference/达妙科技DM-ORIN NX V2.X使用说明书V1.0.pdf?raw=true>)。

## 1. 配置 PC 与 Jetson 静态以太网直连

调试阶段先用网线将 PC 与 Jetson 有线网口直连，确认通信正常后再接入水下电力线载波（PLC）链路。

| 设备 | 静态 IPv4 地址 | 子网掩码 | 默认网关 |
| --- | --- | --- | --- |
| Windows 地面站 PC | `192.168.0.1` | `255.255.255.0` | 留空 |
| Jetson Orin NX | `192.168.0.2` | `255.255.255.0` | 留空 |

| Jetson 有线网络设置 | Windows 有线网卡设置 |
| --- | --- |
| ![Jetson 静态 IP 设置](../assets/jetson/image_01.jpg) | ![Windows 静态 IP 设置](../assets/jetson/image_02.png) |

保存后在 Windows PowerShell 中测试连通性：

```powershell
ping 192.168.0.2
```

![PC 与 Jetson ping 通截图](../assets/jetson/image_07.png)

默认 UDP 端口约定：Jetson 接收手柄指令 `12345`、PC 接收遥测 `54321`、PC 接收视频流 `5600`（如修改网段需同步修改两个 Python 脚本中的 IP）。

## 2. 连接 USB 相机与 RoboMaster A 串口（UART3）

- **双目 USB 相机**：接入载板 USB-C 接口（系统通常识别为 `/dev/video0`）。
- **主控串口**：载板最下方的 `U1` 串口（`/dev/ttyTHS1`）连接至 RoboMaster A 主控板的 **`UART3`**。
- **重要接线处理**：使用 GH1.25 四针线时，**务必挑出并去除 `5V` 供电线**，仅连接 `TX`、`RX`、`GND` 三线，避免两板电源互灌：

| Jetson 载板（U1 / `/dev/ttyTHS1`） | RoboMaster A（`UART3`） |
| :---: | :---: |
| `GND` | `GND` |
| `TX` | `RX` |
| `RX` | `TX` |

| Jetson 载板串口位置 | RoboMaster A 的 UART3 位置 |
| --- | --- |
| ![Jetson 载板串口位置](../assets/jetson/image_03.jpg) | ![RoboMaster A UART3 位置](../assets/jetson/image_04.jpg) |

| 挑出 5V 电源线调整线序 | 串口三线连接实物 |
| --- | --- |
| ![挑出 5V 线调整排针](../assets/jetson/image_05.jpg) | ![三线串口连接完成](../assets/jetson/image_06.jpg) |

## 3. 安装运行依赖并配置设备权限

在 Jetson 终端检查系统版本并安装 `pyserial`、`v4l-utils` 及 GStreamer 插件：

```bash
cat /etc/os-release
sudo apt update
sudo apt install python3-serial v4l-utils gstreamer1.0-tools \
  gstreamer1.0-plugins-base gstreamer1.0-plugins-good \
  gstreamer1.0-plugins-bad gstreamer1.0-plugins-ugly gstreamer1.0-libav
ls -l /dev/ttyTHS* /dev/video*
```

将当前用户加入 `dialout`（串口）和 `video`（摄像头）用户组，注销重登录后验证读写权限：

```bash
sudo usermod -aG dialout,video "$USER"
# 重新登录后验证
test -r /dev/ttyTHS1 && test -w /dev/ttyTHS1 && echo "UART access OK"
```

使用 Orin NX 硬件编码时，运行 `gst-inspect-1.0 nvv4l2h264enc` 确认 NVIDIA 编码插件可用。

## 4. 启动控制转发脚本（SUB 默认链路）

确认主控已烧录默认 **`SUB`** 固件（`115200 / 8N1`，28 字节下发帧；注意不要与 `460800` 的实验固件或 MAVLink 桥接混用）。在 Jetson 上运行：

```bash
cd ~/FinsROV-Heavy/software/jetson
python3 V5StreamerNX.py
```

脚本默认监听 UDP `12345`，将手柄数据包通过 `/dev/ttyTHS1` 转发给主控，并将主控回传遥测发送至 PC UDP `54321`。协议字段详见[Jetson 脚本说明](../../software/jetson/README.md)。

| 手柄输入字段 | 映射控制量 |
| --- | --- |
| `axes[0]`（取负） | 偏航（Yaw） |
| `axes[3]`（取负） | 前进 / 后退（Surge） |
| `axes[2]`（取负） | 左移 / 右移（Sway） |
| `axes[4]` / `axes[5]` | 下降 / 上升（Heave，归一化至 `0..1`） |
| `buttons[6]` | 启动 / 解锁按键 |
| `buttons[0]` | 补光灯开关（`camFillLight`，同步控制三路灯光） |
| `hat[0]` / `hat[1]` | 云台 Yaw / Pitch |

![串口控制转发日志参考](../assets/jetson/image_08.png)

![主控端手柄控制量监视截图](../assets/jetson/image_09.png)

## 5. 启动与测试 H.264 视频推流

先查看相机支持的分辨率与帧率：

```bash
v4l2-ctl --device=/dev/video0 --list-formats-ext
```

默认参数为 MJPEG、`1280×480`、`30 fps`、`4 Mbit/s` 推流至 `192.168.0.1:5600`。在 Jetson 上运行：

```bash
cd ~/FinsROV-Heavy/software/jetson
python3 GStreamerTest.py
```

在安装有 GStreamer 的地面站 PC 上可直接用以下命令预览低延迟视频流：

```bash
gst-launch-1.0 -v udpsrc port=5600 caps="application/x-rtp, media=(string)video, clock-rate=(int)90000, encoding-name=(string)H264, payload=(int)96" ! rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! autovideosink
```

## 6. 配置开机自启动（systemd）

单独测试两个脚本均正常后，先用集成启动脚本试运行：

```bash
cd ~/FinsROV-Heavy/software/jetson
bash StreamerStart.sh
```

确认无误后，编辑 [`streamer.service`](../../software/jetson/streamer.service) 中的 `User`、`WorkingDirectory` 和 `ExecStart` 路径，然后安装并启用服务：

```bash
sudo install -m 644 streamer.service /etc/systemd/system/streamer.service
sudo systemd-analyze verify /etc/systemd/system/streamer.service
sudo systemctl daemon-reload
sudo systemctl enable --now streamer.service
systemctl status streamer.service
journalctl -u streamer.service -f
```
