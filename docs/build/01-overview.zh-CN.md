# 01 · 装配资料与编号

[复现任务目录](../README.zh-CN.md)

## 查找模型与物料

1. 打开[主体装配 STEP](../../hardware/cad/主体装配.step?raw=true)，按组件名称查看外装件位置。
2. 解压[舱内装配 STEP](../../hardware/cad/舱内装配.step.zip?raw=true)，查看板卡支架和端盖的几何布局。
3. 用模型中的名称检索[本体 BOM](../../hardware/bom/BOM.csv)和[舱内 BOM](../../hardware/bom/BOM-electronics.csv)。舱内 REF-01～04 引用本体已有项目，不能重复计数。
4. 从[单件索引](../../hardware/mechanical/FILES.md)定位原始模型文件。

本体 BOM 按一台机器人计，舱内 BOM 按一个电子舱计。以上步骤完成文件和物料编号的对应；CAD 几何不规定电气针序、密封工艺或整机耐压能力。

## 坐标与电机编号

原设计坐标为 X 轴向前、Z 轴向上，原点位于中间板中心；按右手系，Y 轴指向左侧。

![原记录坐标系](../assets/design/image_08.png)

[电机编号核对](motor-identification.zh-CN.md)使用实物标注照片。物理电机编号、电调焊盘标号、固件通道编号分别记录。
