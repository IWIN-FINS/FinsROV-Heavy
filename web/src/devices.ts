export type Device = {id:string;name:string;short:string;category:string;bom:string;description:string;position:string;known:string[];marker?:boolean;guide?:string;illustration?:string};
export const devices:Device[]=[
 {id:'nx',name:'Jetson Orin NX',short:'NX 机载计算机',category:'计算与控制',bom:'EC-02 / EC-03',marker:true,description:'设备舱内的机载计算模块。',position:'带黑色散热风扇的一侧，蓝色安装板上部。',known:['作者照片标出了载板的 ETH-NET、POWER、UART 和 CAM 接口区域。']},
 {id:'mcu',name:'RoboMaster A 主控板',short:'RoboMaster A',category:'计算与控制',bom:'EC-01',description:'原机使用的主控板。',position:'设备舱内的控制设备。',known:['作者标注照片用 A、B、C 标出灯光 PWM 接口区域。','三路 PWM 信号保持独立。']},
 {id:'power',name:'配电板',short:'配电板',category:'供电与驱动',bom:'',description:'作者供电照片中的设备舱配电板。',position:'照片显示配电板及周围电源线。',known:[]},
 ...[1,2].map(n=>({id:`esc-${n}`,name:`四合一电调 ${n}`,short:`电调 ${n}`,category:'供电与驱动',bom:'EC-05',guide:'motor-identification',description:'断电核对电机线束编号与输出分组。',position:n===1?'作者电调侧标注图下方的一块。':'作者电调侧标注图上方的一块。',known:[n===1?'电调 1 对应 M2 / M3 / M6 / M7。':'电调 2 对应 M1 / M4 / M5 / M8。','照片中的红字为电机号，每号代表一台电机的三根相线。']})),
 {id:'rs485',name:'串口转 RS-485 模块',short:'RS-485 转换器',category:'信号与接口',bom:'',description:'作者近照中的串口转换模块。',position:'模块带绿色螺钉端子。',known:['近照可见 GND、A、B 丝印。','作者于 2026-12-01 确认，本机压力传感器默认 RS-485 波特率为 115200。']},
 {id:'terminal-20',name:'20P 压力端子排',short:'20P 压力端子排',category:'信号与接口',bom:'EC-10',description:'下排 20P 接线端子用于压力计。',position:'作者于 2026-12-01 确认：压力计使用下面一排 20P 端子。',known:['下图为作者指定的压力端子用途示意图。'],illustration:'identification/pressure-terminals.png'},
 {id:'terminal-18',name:'18P 灯光端子排',short:'18P 灯光端子排',category:'信号与接口',bom:'EC-11',description:'上排 18P 接线端子用于灯光。',position:'作者于 2026-12-01 确认：灯光使用上面一排 18P 端子。',known:['下图为作者指定的灯光端子用途示意图。','三路 PWM 信号保持独立。'],illustration:'identification/lighting-terminals.png'},
 {id:'aux-board',name:'IMU 与无线烧写器安装板',short:'蓝色辅助安装板',category:'计算与控制',bom:'实物安装组',marker:true,description:'NX 旁的蓝色安装板。',position:'可切换正反面观察。',known:['作者确认正面安装接线端子与无线烧写器，背面安装 IMU。']},
];
export const deviceById=new Map(devices.map(device=>[device.id,device]));
