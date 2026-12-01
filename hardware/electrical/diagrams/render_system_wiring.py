"""Render SYS-01 JSON to three editable SVG sheets and an A3 landscape PDF.

Uses the existing equipment drawings' typography, colours and SVG/ReportLab
coordinate convention. Requires reportlab; FINS_PDF_FONT overrides the CJK font.
Run system_data.py first after changing source records.
"""
from pathlib import Path
import json
import os
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A3, landscape

OUT = Path(__file__).resolve().parent
DATA = json.loads((OUT.parent/"system-wiring.json").read_text(encoding="utf-8"))
W, H = 1600, 1131
INK, MUTED, BORDER, AMBER, BLUE = "#203047", "#596B80", "#B9C7D4", "#94600C", "#2467AD"
pdfmetrics.registerFont(TTFont("SYSCJK", os.environ.get("FINS_PDF_FONT", "C:/Windows/Fonts/msyh.ttc")))
PDF = canvas.Canvas(str(OUT/"system-wiring.pdf"), pagesize=landscape(A3), invariant=1)
PDF.setTitle("FinsROV-Heavy system wiring - " + DATA["revision"])
PDF.setAuthor("FinsROV-Heavy project")

class Sheet:
    def __init__(self, title, filename, page):
        self.filename = filename
        PDF.scale(landscape(A3)[0]/W, landscape(A3)[1]/H)
        self.svg=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><title>{escape(title)}</title>']
        self.rect(0, 0, W, H, fill="#FFFFFF", stroke="#FFFFFF")
        self.text(50,60,"FinsROV-Heavy",32)
        self.text(50,108,title,26)
        self.text(1260,60,DATA["revision"],18)
        self.text(1260,93,DATA["date"],18,MUTED)
        self.line([(50,135),(1550,135)],BORDER,1)
        self.text(50,1092,"来源及连接编号：system-wiring.json / system-connections.csv；未进行实机导通、上电或通信验证。",16,MUTED)
        self.text(1460,1092,f"{page} / 3",17,MUTED)
    def text(self,x,y,s,size=18,color=INK):
        self.svg.append(f'<text x="{x}" y="{y}" fill="{color}" font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif" font-size="{size}">{escape(s)}</text>')
        PDF.setFillColor(HexColor(color));PDF.setFont("SYSCJK",size);PDF.drawString(x,H-y,s)
    def rect(self,x,y,w,h,fill="#FFFFFF",stroke=BORDER,dash=False):
        self.svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{fill}" stroke="{stroke}" stroke-width="1.5"'+(' stroke-dasharray="7 5"' if dash else '')+'/>')
        PDF.setFillColor(HexColor(fill));PDF.setStrokeColor(HexColor(stroke));PDF.setLineWidth(1.5);PDF.setDash([7,5] if dash else []);PDF.roundRect(x,H-y-h,w,h,8,fill=1,stroke=1);PDF.setDash([])
    def line(self,pts,color=BLUE,width=2.5,dash=False):
        self.svg.append('<polyline points="'+' '.join(f'{x},{y}' for x,y in pts)+f'" fill="none" stroke="{color}" stroke-width="{width}"'+(' stroke-dasharray="8 6"' if dash else '')+'/>')
        PDF.setStrokeColor(HexColor(color));PDF.setLineWidth(width);PDF.setDash([8,6] if dash else []);p=PDF.beginPath();p.moveTo(pts[0][0],H-pts[0][1])
        for x,y in pts[1:]:p.lineTo(x,H-y)
        PDF.drawPath(p);PDF.setDash([])
    def box(self,x,y,w,h,title,lines,pending=False):
        self.rect(x,y,w,h,fill="#FFF7E6" if pending else "#F2F6FA",dash=pending)
        self.text(x+18,y+32,title,21,AMBER if pending else INK)
        for i,line in enumerate(lines):self.text(x+18,y+64+i*29,line,17,MUTED)
    def end(self):
        self.svg.append("</svg>");(OUT/self.filename).write_text("\n".join(self.svg)+"\n",encoding="utf-8",newline="\n");PDF.showPage()

s=Sheet("系统供电功能档案 / Power records", "system-power.svg", 1)
s.text(50,178,"实线：原功能关系。虚线：功能边界；不定义共用母线、稳压输出或串联顺序。",19,AMBER)
s.box(50,230,350,170,"BAT-01 电池舱",["6S5P · 标称 21.6 V / 25 Ah", "供应商工作范围 16.8–25.2 V", "作者确认：只用一个 LCB60 放电口"])
s.box(500,230,400,170,"J-BAT-PWR → P-PWR",["1/2 电池正；3/4 电池负", "作者原记录：同极性两线合并", "本图记录功能，不定义端面针位"])
s.line([(400,310),(500,310)])
s.box(1040,230,510,170,"EC-07 LM5069 电源控制板",["压力计已改由 A 板提供 12V", "最终 EDA 工程已删除 R12", "虚线表示功能边界，不定义保护路径"],True)
s.line([(900,310),(1040,310)],AMBER,dash=True)
s.text(50,447,"保留的 24V 标签指电池直供（16.8–25.2 V）；压力计用 A 板 12V。",20)
loads=[("P-ESC1 / P-ESC2","两块四合一电调","分电板 → 每块独立 12AWG / XT60"),
       ("P-NX","NX 载板 XT30","三灯供电端子分支；6S 电池直供"),
       ("P-MCU","RoboMaster A","实物分电板经 XT30 供电"),
       ("P-PRS","4 只水压计","A 板 12V → 20P 的 12V/GND 组 → 压力计"),
       ("P-EXT / P-LGT","云台 2 路 / 灯 3 路","作者记录为电池直供功能线"),
       ("P-PLC","舱端 PLC","A 板 XT30 提供 12V → PLC 1.25 插座")]
for i,(code,name,note) in enumerate(loads):
    x=50+(i%3)*510;y=475+(i//3)*160
    s.box(x,y,480,135,f"{code}   {name}",[note,"本框只记录负载功能"],True)
s.box(50,835,735,175,"电池开关 / 充电",["SW-BAT 两线接电池原开关线；不画成主功率串联开关。", "J-BAT-SVC:1=充电正，2=充电负。", "作者记录充电器为 25.2 V / 5 A；功能档案见电池图。"])
s.box(815,835,735,175,"档案范围",["本图保留原作者供电功能说明。", "不定义线径、端面针位或负载额定值。", "原件与记录编号见系统电气档案。"],True)
s.end()

s=Sheet("通信与执行端对照 / Communications and actuators", "system-signals.svg", 2)
s.text(50,177,"蓝线为逻辑配对；MCU 引脚不等于板端插座针号。虚线框描述功能，不定义实物线束。",18,AMBER)
s.box(50,210,390,190,"RoboMaster A / USART3",["PD8  TX", "PD9  RX", "串口 GND；GPIO不是接头针号"])
s.box(1110,210,440,190,"NX 载板 U1 / ttyTHS1",["手册针 1  RX（3.3 V 信号）", "手册针 2  TX（3.3 V 信号）", "手册针 3  GND；针 4 为 5V"])
for y,label in [(275,"PD8 TX → RX 1"),(317,"PD9 RX ← TX 2"),(359,"GND - GND 3")]:
    s.line([(440,y),(1110,y)]);s.text(620,y-8,label,18,BLUE)
s.text(50,433,"默认 SUB 仅手柄：115200 / 8N1；实验快照使用 460800。三线通信不接 U1 针 4。",19)
s.box(50,465,475,155,"IMU源码类 / 四路压力",["源码UART7 RX PE7；921600", "UART8 TX PE1 / RX PE0；115200", "UART8 → 串口转485 → 20P → 压力计"],True)
s.box(550,465,475,155,"CAN / PLC / 相机",["BAT-SVC 3/4 - J-CAN 1/2：H/L", "J-PLC 1/2：PLC_L1 / PLC_L2", "USB相机 → NX：功能配对"],True)
s.box(1050,465,500,155,"云台 / 照明 / 烧写",["扩展两口均为 24V/GND/485A/485B", "灯 L1/2/3：PWM10/11/12；独立接线", "三路PWM分别保持独立"],True)
s.text(50,663,"八路执行链：来自现有面板定义、实装记录与 SUB 源码；EC-08/09 板内网表已归档，板内记录，非跨板针序。",19)
cols=[70,260,445,650,850,1080,1335]
heads=["推进器", "ESC", "输出组", "DShot 索引", "MCU 引脚", "穿舱插座", "转接板网络"]
s.rect(50,685,1500,42,fill="#203047",stroke="#203047")
for x,h in zip(cols,heads):s.text(x,713,h,18,"#FFFFFF")
for i,(motor,esc,output,ch,gpio) in enumerate(DATA["motors"]):
    y=727+i*35;s.rect(50,y,1500,35,fill="#F2F6FA" if i%2==0 else "#FFFFFF",stroke="#E6ECF1")
    for x,value in zip(cols,[f"M{motor}",str(esc),str(output),str(ch),gpio,f"J-M{motor:02}","板内记录，非跨板针序"]):s.text(x,y+24,value,17)
s.text(50,1043,"本图记录同组相线及源码映射，不规定旋向。DShot与PWM为不同编号体系。",17,MUTED)
s.end()
s=Sheet("端子功能分组 / Terminal allocation", "system-terminal-allocation.svg", 3)
s.text(50,178,"下图是功能分组，不是端子位置或针号。20P 原记录不指定物理排列；本图按功能分组。",19,AMBER)
s.text(50,225,"20P 压力转接：4 + 4 + 4 + 4 + 2 + 2 = 20 个位置",23)
s.text(50,260,"A 板 12V → 12V/GND 组；A 板 UART8 → 串口转 RS-485 模块 → 485A/485B 组 → 四只压力计。",18)
for i,signal in enumerate(["12V", "GND", "485A", "485B"]):
    x=50+i*380
    s.box(x,290,360,175,f"{signal} · 4 个位置",["一件 4P 互联短接件连接本组", "四只压力计同信号各占一位置", "与其他三个信号组保持隔离"])
    for j in range(4):
        s.rect(x+35+j*75,415,38,25,fill="#FFFFFF",stroke=BLUE)
    s.line([(x+54,428),(x+279,428)],BLUE,3)
s.box(50,490,735,125,"PLC · 2 个位置",["PLC_L1 与 PLC_L2 各占一位置；两线禁止互相短接。", "仅表示功能占位，不给出系缆实接。"])
s.box(815,490,735,125,"CAN · 2 个位置",["CAN_H 与 CAN_L 各占一位置；两线禁止互相短接。", "此框是线对功能记录，不是总线配置。"])
s.text(50,666,"18P 灯转接：4 + 4 + 3 + 7 = 18 个位置",23)
s.box(50,695,360,135,"24V · 4 个位置",["电池直供；三灯与 NX 分支", "作者记录：组内4P互联"])
s.box(430,695,360,135,"GND · 4 个位置",["三灯与 NX 供电返回线", "作者记录：组内4P互联"])
s.box(810,695,360,135,"PWM · 3 个独立位置",["各接独立 PWM 通道，禁止短接", "同亮度只是 SUB 软件设定"])
s.box(1190,695,360,135,"预留 · 7 个位置",["原记录未分配功能", "不形成预设连接"])
s.box(50,860,735,160,"三路 PWM 源码对照",["L1 / PWM10 / TIM5_CH2 / PH11", "L2 / PWM11 / TIM5_CH3 / PH12", "L3 / PWM12 / TIM5_CH4 / PI0"])
s.box(815,860,735,160,"端子分组证据",["作者确认上排18P灯光，下排20P压力。", "上下排用途见2026-12-01确认和端子识别指南。", "分组图不定义端面针号、额定电流或端接工艺。"],True)
s.end()
PDF.save()
print("Generated system-power.svg, system-signals.svg, system-terminal-allocation.svg and system-wiring.pdf")
