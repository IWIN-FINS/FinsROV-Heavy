export type Device = {
  id: string; name: string; short: string; category: string; bom: string;
  description: string; position: string; known: string[]; missing: string[];
  harnesses: string[]; diagrams: string[]; sources: string[]; locationNote?: string; marker?: boolean;
};
export const devices: Device[] = [
  {id:'nx',name:'Jetson Orin NX',short:'NX 机载计算机',category:'计算与控制',bom:'EC-02 / EC-03',marker:true,
   description:'机载计算模组与达妙载板，连接相机、网络和主控串口。',position:'带黑色散热风扇的一侧，蓝色安装板上部。',
   known:['载板 U1 的 RX / TX / GND 对应手册针 1 / 2 / 3；串口连接需要 TX 与 RX 交叉。','U1 第 4 针为 5 V，不属于本文的三线串口连接。','默认 SUB 手柄链路采用 115200 / 8N1；两端必须使用匹配固件与波特率。','作者确认 NX 从三灯供电端子组分出，使用载板 XT30；该电源来自 6S 电池。'],
   missing:['实装载板版本与端面针号复核','MCU 板端插座针号','供电分支的正负端子、保护路径与线径'],harnesses:['H-SYS-P-NX','H-SYS-NX','H-SYS-LAN','H-SYS-CAM'],diagrams:['system-signals.svg','system-power.svg'],sources:['NX','JET','UART','AUTH']},
  {id:'mcu',name:'RoboMaster A 主控板',short:'RoboMaster A',category:'计算与控制',bom:'EC-01',
   description:'采集惯性与压力数据，连接 NX，并输出推进器 DShot 与灯光 PWM 控制信号。',position:'设备舱内部主控安装板；从背面视角观察。',
   known:['NX 对应 USART3：PD8 为 TX，PD9 为 RX。','作者确认 IMU 接 UART7、压力转换模块接 UART8；PE7、PE0、PE1 是 GPIO，不是插座针号。','灯光 PWM10 / 11 / 12 对应 PH11 / PH12 / PI0，三路信号不能短接。','作者确认分电板经 XT30 为 A 板供电，四只压力传感器和舱端 PLC 使用 A 板提供的 12V。'],
   missing:['各板端接插件的编号、方向和针脚','12V 输出具体接口、额定电流和返回线','实装调试及无线烧写接法'],harnesses:['H-SYS-P-MCU','H-SYS-P-PRS','H-SYS-P-PLC','H-SYS-NX','H-SYS-IMU','H-SYS-PRS','H-SYS-DBG'],diagrams:['system-signals.svg','system-power.svg'],sources:['TASK','BOARD','UART','TIM','AUTH'],locationNote:'照片确认功能连接，模型中的精确板卡边界仍待标定。'},
  {id:'power',name:'电源保护与配电板',short:'EC-07 电源板',category:'供电与驱动',bom:'EC-07',
   description:'基于 LM5069 的电源缓启动与过流保护板。',position:'红黑电源线与大电流连接器附近的绿色板卡。',
   known:['作者已确认最终 EDA 删除 R12；旧交互 BOM 仅作为历史资料。','资料中的 24V 表示电池直供，电压随电量变化，范围为 16.8–25.2 V。','供电照片确认分电板经 XT30 给 A 板供电，两块电调各使用独立的 12 AWG / XT60 电源线。','压力计供电已更正为 A 板 12V，不能按旧记录接电池直供。'],
   missing:['实物分电板是否就是 EC-07、最终板版与输入输出端名称','各负载的保护路径与正负端子','支路保护设置、返回线和线径'],harnesses:['H-SYS-PWR','H-SYS-P-ESC1','H-SYS-P-ESC2','H-SYS-P-NX','H-SYS-P-MCU'],diagrams:['system-power.svg'],sources:['PWR','AUTH','BAT']},
  ...[1,2].map(n=>({id:`esc-${n}`,name:`四合一电调 ${n}`,short:`电调 ${n}`,category:'供电与驱动',bom:'EC-05',
   description:'每块电调提供四路电机输出，两块共同驱动八台推进器。',position:n===1?'原安装记录：靠近 RoboMaster A 主控的一块。':'原安装记录：靠外侧的一块。',
   known:['每台电机的三根相线接同一电调输出组，三针不固定相序。','物理电机号、电调输出组和 SUB DShot 通道是不同编号，按下表核对。','反转调整参考对应电调固件与配置软件，不能混用不同固件族的参数。'],
   missing:['实际品牌、型号、额定电流和固件版本','电调信号端名称与信号地','两块对插板的跨板针号对应、对插方向与实测导通'],harnesses:[`H-SYS-P-ESC${n}`,...(n===1?[2,3,6,7]:[1,4,5,8]).flatMap(m=>[`H-SYS-DS-M${m}`,`H-SYS-M${String(m).padStart(2,'0')}`])],diagrams:['equipment-circuits.svg','system-signals.svg'],sources:['THR','TASK','BOARD','ADAPTER','ADAPTER_FILES'],locationNote:'作者标注照片中的红色数字表示 M1–M8 电机号，不是连接器针号；电调 1 对应 M2/3/6/7，电调 2 对应 M1/4/5/8。'})),
  {id:'rs485',name:'串口转 RS-485 模块',short:'RS-485 转换器',category:'信号与接口',bom:'型号待补',
   description:'将主控 UART8 串口转换为压力计使用的 RS-485 总线。',position:'绿色接线端子附近的细长转换模块。',
   known:['已确认路径：主控 UART8 → 串口转 RS-485 模块 → 20P A/B 分组 → 四只压力计。','作者确认原机模块使用 5V，模块 RX 接 A 板 RX、TX 接 A 板 TX；该接法限于此模块及原机线束，仍需按丝印与导通核对。','PE0 / PE1 是 MCU 串口信号，不是 RS-485 的 A/B。'],
   missing:['模块准确型号、5V 取电点与板端针号','电平、方向控制、参考地及终端/偏置','485+/- 与 A/B 对应及实际导通；云台是否接入同一总线'],harnesses:['H-SYS-PRS'],diagrams:['system-signals.svg','equipment-terminals.svg'],sources:['AUTH','UART','EQ'],locationNote:'近照可见模块 GND/A/B 丝印；模型中的独立点击区域仍待标定。'},
  {id:'terminal-20',name:'20P 端子排',short:'20P 压力与通信',category:'信号与接口',bom:'EC-10',
   description:'分配压力计供电、RS-485，以及 PLC 和 CAN 的独立信号端子。',position:'靠近封盖的多位接线端子区域。',
   known:['压力供电已更正为 A 板 12V；12V、GND、485A、485B 各占四位，每组使用独立 4P 互联件。','剩余四位分别用于 PLC 两线和 CAN 两线，不相互短接。','20P 没有固定物理排列要求，实际采用的位序应记录。'],
   missing:['A 板 12V 输出接口与支路保护','实际位序、485+/- 与 A/B 对应、线径和端接','CAN 控制器、终端及 PLC 板端逐针接法'],harnesses:['H-SYS-PRS-LF','H-SYS-PRS-LB','H-SYS-PRS-RB','H-SYS-PRS-RF','H-SYS-PLC','H-SYS-CAN-IN'],diagrams:['equipment-terminals.svg','system-terminal-allocation.svg'],sources:['AUTH','EQ'],locationNote:'新增标注照片确认供电和信号功能，不能直接作为连接器端面针序。'},
  {id:'terminal-18',name:'18P 端子排',short:'18P 灯光与预留',category:'信号与接口',bom:'EC-11',
   description:'三灯与 NX 共用供电端子，三路独立 PWM 转接，另有七位预留。',position:'NX 旁蓝色安装板正面的端子区域。',
   known:['作者确认正、负电源组各用 4P 短接件：三灯各占一位，NX 各占一位；供电来自 6S 电池。','正极 4P、负极 4P、独立 PWM 3P，共用 11P，余 7P。','三灯分别接 A 板标注 A/B/C 的三个 PWM 座，顺序不限；三路信号不能短接。'],
   missing:['实际位序、极性、保护及电流容量','A/B/C 内部针序与输入电平','三个灯位与 L1 / L2 / L3 的具体对应'],harnesses:['H-SYS-P-NX','H-SYS-LGT-LF','H-SYS-LGT-GM','H-SYS-LGT-RF'],diagrams:['equipment-terminals.svg'],sources:['AUTH','EQ','LIGHT'],locationNote:'功能分配依据新标注照片更新；照片中的功能名称不是端子编号。'},
  {id:'aux-board',name:'IMU 与无线烧写器安装板',short:'蓝色辅助安装板',category:'计算与控制',bom:'实物安装组',marker:true,
   description:'用户确认：NX 旁的蓝色板正面安装接线端子和无线烧写器，背面安装 IMU。',position:'NX 旁的蓝色安装板，可切换正反面观察。',
   known:['正面：接线端子和无线烧写器。背面：IMU。此位置关系来自作者说明及新增实物照片。','作者确认实装 IMU 接 A 板 UART7；源码使用 UART7 RX / PE7，但 PE7 不是连接器针号。','下表中的调试口记录仅描述系统待核接口，不表示无线烧写器已经与该口连接。'],
   missing:['无线烧写器型号、供电与逐针连接','IMU 实装型号、供电、电平和安装方向','正面端子的极数、功能及实际位序'],harnesses:['H-SYS-IMU','H-SYS-DBG'],diagrams:['system-signals.svg'],sources:['TASK','UART','EQ']},
];
export const deviceById = new Map(devices.map(device=>[device.id,device]));

const photoGroups = {
 'nx-wiring':['NX 接口标注','图片1.png'],
 'power-distribution':['设备供电照片','分电板接线-1.jpeg'],
 'motor-esc':['电机与对插板编号','对插板电调侧编号.jpeg'],
 'plc':['PLC 模块与线束','IMG_20261130_170233.jpeg'],
 'rs485':['RS-485 模块丝印','IMG_20261130_173012.jpeg'],
 'pressure-rs485':['压力传感器 12V 端子标注','图片5.png'],
 'lighting':['三灯与 NX 供电端子标注','图片3.png'],
 'imu':['IMU 实装位置','IMG_20261130_170816.jpeg'],
} as const;
const devicePhotoGroups:Record<string,(keyof typeof photoGroups)[]> = {
 nx:['nx-wiring','power-distribution','lighting','plc'],mcu:['power-distribution','pressure-rs485','plc','imu'],
 power:['power-distribution'],'esc-1':['motor-esc','power-distribution'],'esc-2':['motor-esc','power-distribution'],
 rs485:['rs485','pressure-rs485'],'terminal-20':['pressure-rs485','plc'],'terminal-18':['lighting'],'aux-board':['imu','lighting'],
};
export const photoReferences = Object.fromEntries(Object.entries(devicePhotoGroups).map(([id,groups])=>[id,groups.map(group=>{
 const [label,file]=photoGroups[group],root=`reference/hardware/electrical/references/${group}`;
 return {label,image:`${root}/${file}`,notes:`${root}/README.zh-CN.md`};
})]));
