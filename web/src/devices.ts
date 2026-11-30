export type Device = {
  id: string; name: string; short: string; category: string; bom: string;
  description: string; position: string; known: string[]; missing: string[];
  harnesses: string[]; diagrams: string[]; sources: string[]; locationNote?: string; marker?: boolean;
};
export const devices: Device[] = [
  {id:'nx',name:'Jetson Orin NX',short:'NX 机载计算机',category:'计算与控制',bom:'EC-02 / EC-03',marker:true,
   description:'机载计算模组与达妙载板，连接相机、网络和主控串口。',position:'带黑色散热风扇的一侧，蓝色安装板上部。',
   known:['载板 U1 的 RX / TX / GND 对应手册针 1 / 2 / 3；串口连接需要 TX 与 RX 交叉。','U1 第 4 针为 5 V，不属于本文的三线串口连接。','默认 SUB 手柄链路采用 115200 / 8N1；两端必须使用匹配固件与波特率。'],
   missing:['实装载板版本和接口视图','MCU 板端插座针号','供电来源、保护路径与电源线端接'],harnesses:['H-SYS-P-NX','H-SYS-NX','H-SYS-LAN','H-SYS-CAM'],diagrams:['system-signals.svg','system-power.svg'],sources:['NX','JET','UART']},
  {id:'mcu',name:'RoboMaster A 主控板',short:'RoboMaster A',category:'计算与控制',bom:'EC-01',
   description:'采集惯性与压力数据，连接 NX，并输出推进器 DShot 与灯光 PWM 控制信号。',position:'设备舱内部主控安装板；从背面视角观察。',
   known:['NX 对应 USART3：PD8 为 TX，PD9 为 RX。','IMU 接收对应 UART7 RX / PE7；压力通信使用 UART8，经转换模块接入 RS-485。','灯光 PWM10 / 11 / 12 对应 PH11 / PH12 / PI0，三路信号不能短接。'],
   missing:['各板端接插件的编号、方向和针脚','主控供电端子与返回线','实装调试及无线烧写接法'],harnesses:['H-SYS-P-MCU','H-SYS-NX','H-SYS-IMU','H-SYS-PRS','H-SYS-DBG'],diagrams:['system-signals.svg'],sources:['TASK','BOARD','UART','TIM'],locationNote:'板卡精确边界与实物标号待标注照片复核。'},
  {id:'power',name:'电源保护与配电板',short:'EC-07 电源板',category:'供电与驱动',bom:'EC-07',
   description:'基于 LM5069 的电源缓启动与过流保护板。',position:'红黑电源线与大电流连接器附近的绿色板卡。',
   known:['作者已确认最终 EDA 删除 R12；旧交互 BOM 仅作为历史资料。','资料中的 24V 表示电池直供，电压随电量变化，范围为 16.8–25.2 V。','压力计供电已确认从 EC-07 取电。'],
   missing:['最终板版与实际输入、输出端名称','其余负载的配电及保护路径','支路保护设置、返回线和线径'],harnesses:['H-SYS-PWR','H-SYS-P-ESC1','H-SYS-P-ESC2','H-SYS-P-NX','H-SYS-P-MCU','H-SYS-P-PRS'],diagrams:['system-power.svg'],sources:['PWR','AUTH','BAT']},
  ...[1,2].map(n=>({id:`esc-${n}`,name:`四合一电调 ${n}`,short:`电调 ${n}`,category:'供电与驱动',bom:'EC-05',
   description:'每块电调提供四路电机输出，两块共同驱动八台推进器。',position:n===1?'原安装记录：靠近 RoboMaster A 主控的一块。':'原安装记录：靠外侧的一块。',
   known:['每台电机的三根相线接同一电调输出组，三针不固定相序。','物理电机号、电调输出组和 SUB DShot 通道是不同编号，按下表核对。','反转调整参考对应电调固件与配置软件，不能混用不同固件族的参数。'],
   missing:['实际品牌、型号、额定电流和固件版本','电调输入端名称与信号地','EC-08 / EC-09 对插板的逐针对应'],harnesses:[`H-SYS-P-ESC${n}`,...(n===1?[2,3,6,7]:[1,4,5,8]).flatMap(m=>[`H-SYS-DS-M${m}`,`H-SYS-M${String(m).padStart(2,'0')}`])],diagrams:['equipment-circuits.svg','system-signals.svg'],sources:['THR','TASK','BOARD'],locationNote:'两块电调按安装记录分别编号，实物标号待照片复核。'})),
  {id:'rs485',name:'串口转 RS-485 模块',short:'RS-485 转换器',category:'信号与接口',bom:'型号待补',
   description:'将主控 UART8 串口转换为压力计使用的 RS-485 总线。',position:'绿色接线端子附近的细长转换模块。',
   known:['已确认路径：主控 UART8 → 串口转 RS-485 模块 → 20P A/B 分组 → 四只压力计。','PE0 / PE1 是 MCU 串口信号，不是 RS-485 的 A/B。'],
   missing:['模块准确型号、供电与两侧端子','电平、方向控制与信号参考地','云台是否接入同一总线'],harnesses:['H-SYS-PRS'],diagrams:['system-signals.svg','equipment-terminals.svg'],sources:['AUTH','UART','EQ'],locationNote:'转换器身份与端子方向待标注照片复核。'},
  {id:'terminal-20',name:'20P 端子排',short:'20P 压力与通信',category:'信号与接口',bom:'EC-10',
   description:'分配压力计供电、RS-485，以及 PLC 和 CAN 的独立信号端子。',position:'靠近封盖的多位接线端子区域。',
   known:['24V、GND、485A、485B 各占四位，每组使用独立 4P 互联件，同信号组连接。','剩余四位分别用于 PLC 两线和 CAN 两线，不相互短接。','20P 没有固定物理排列要求，实际采用的位序应记录。'],
   missing:['实装极数和功能对应的近照复核','实际位序、线色、线径和端接','CAN 控制器、终端及 PLC 板端接法'],harnesses:['H-SYS-PRS-LF','H-SYS-PRS-LB','H-SYS-PRS-RB','H-SYS-PRS-RF','H-SYS-PLC','H-SYS-CAN-IN'],diagrams:['equipment-terminals.svg','system-terminal-allocation.svg'],sources:['AUTH','EQ'],locationNote:'当前端子区域定位来自视频，极数与用途待标注照片复核。'},
  {id:'terminal-18',name:'18P 端子排',short:'18P 灯光与预留',category:'信号与接口',bom:'EC-11',
   description:'三只灯的供电和独立 PWM 转接，以及九位预留端子。',position:'NX 旁蓝色安装板正面的端子区域。',
   known:['灯光 24V、GND、PWM 各占三位，其余九位预留。','三路 PWM 分别接独立控制通道，不能短接。','三个灯位与 L1 / L2 / L3 的具体对应仍待核。'],
   missing:['蓝板正面端子是否对应本组的实物确认','电源组的实际互联方式','灯位映射、输入电平及实际位序'],harnesses:['H-SYS-LGT-LF','H-SYS-LGT-GM','H-SYS-LGT-RF'],diagrams:['equipment-terminals.svg'],sources:['AUTH','EQ','LIGHT'],locationNote:'此入口展示 18P 功能资料；与蓝板正面实物端子的对应尚待确认。'},
  {id:'aux-board',name:'IMU 与无线烧写器安装板',short:'蓝色辅助安装板',category:'计算与控制',bom:'实物安装组',marker:true,
   description:'用户确认：NX 旁的蓝色板正面安装接线端子和无线烧写器，背面安装 IMU。',position:'NX 旁的蓝色安装板，可切换正反面观察。',
   known:['正面：接线端子和无线烧写器。背面：IMU。此位置关系来自作者本次说明。','系统已有 IMU → UART7 RX 的逻辑记录；实装型号和设备针号仍需核对。','下表中的调试口记录仅描述系统待核接口，不表示无线烧写器已经与该口连接。'],
   missing:['无线烧写器型号、供电与逐针连接','IMU 实装型号、供电、电平和安装方向','正面端子的极数、功能及实际位序'],harnesses:['H-SYS-IMU','H-SYS-DBG'],diagrams:['system-signals.svg'],sources:['TASK','UART','EQ']},
];
export const deviceById = new Map(devices.map(device=>[device.id,device]));
