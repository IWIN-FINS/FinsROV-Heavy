# 06 · PC 与 Jetson 有线网络检查

[复现任务目录](../README.zh-CN.md)

本任务使用已经正常启动、网口可用的 Jetson 和 Windows PC，在两机直连网线上检查 IPv4 通信。它不操作机器人电源、MCU 串口或推进器。

## 配置独立直连网段

1. 用以太网线直连两机的有线网口。
2. 在 Windows 的该有线网卡设置静态 IPv4：192.168.0.1，子网掩码 255.255.255.0。
3. 在 Jetson 的该有线连接设置静态 IPv4：192.168.0.2，子网掩码 255.255.255.0。该直连连接不填默认网关。
4. 两端保存设置后，在 Windows PowerShell 执行：

```powershell
ping 192.168.0.2
```

收到来自 192.168.0.2 的回复说明此时 ICMP 双向可达。该结果不证明视频、串口控制、载波链路或整机已经联调成功。此网段用于两机独立连接；下载软件所用网络另外配置。

| Jetson 设置记录 | Windows 设置记录 |
| --- | --- |
| ![Jetson 网络设置](../assets/jetson/image_01.jpg) | ![Windows 网络设置](../assets/jetson/image_02.png) |

![原机 ping 结果记录](../assets/jetson/image_07.png)

## 读取系统与接口信息

以下命令在 Jetson 终端运行，用于保存当前安装的系统、串口和视频设备信息：

```bash
cat /etc/os-release
ls -l /dev/ttyTHS* /dev/video*
```

设备文件不存在时，`ls` 会报告对应路径不存在；该输出本身就是本次设备枚举结果。文件名不代表物理插座针号。

## 软件与手册档案

[Jetson 脚本说明](../../software/jetson/README.md)说明仓库软件的协议与运行方式。[载板原附手册](<../reference/达妙科技DM-ORIN NX V2.X使用说明书V1.0.pdf?raw=true>)属于 DM-ORIN NX V2.X 文档，不能替代实物板号识别。[接口照片档案](../../hardware/electrical/references/nx-wiring/README.zh-CN.md)保存作者标注。

SUB 转发和惯性里程计/MAVLink 开发链路分别使用各自协议，不能混用。此页发布的操作仅包括网络设置与设备信息读取。
