# FinsROV 实物三维与电机编号指南

网站使用 Vite、TypeScript、Three.js 和 Spark 加载仓库的真实 SPZ 模型。整机与设备舱保留原高斯数据、照片及模型坐标。

## 本地运行

使用 Node.js 24，在 `web/` 执行：

```sh
npm ci
npm run prepare:data
npm run dev
```

验证与生产预览：

```sh
npm run build
npm test
npm run preview
```

输出为 `dist/`，资源支持静态网站子目录。页面沿用 `#/robot`、`#/equipment`、`#/device/<id>` 和 `#/wiring`；最后一个路由现在提供电机编号指南目录。`?fallback#/equipment` 用于检查实物预览模式。

## 内容与资源

`src/devices.ts` 保存九个稳定设备 ID 及设备识别事实。`esc-1`、`esc-2` 关联 `motor-identification`，完整展示 `docs/build/motor-identification.zh-CN.md` 的断电编号核对步骤、表格和四张标注图片。

`scripts/prepare-data.mjs` 生成指南 HTML，并复制四张衍生图及哈希清单到 `public/guide/`。`scripts/render-guide.mjs` 仅允许清单和四张图片的资源链接；指南中的历史装配记录及原始说明保留名称，不生成下载链接。生成资源不手工编辑。

原始电气台账生成到 `src/generated/wiring.json` 供数据完整性检查，前端不导入它。构建不发布旧接线图册、接口表或整套参考目录，并清理旧构建遗留的 `public/reference/`。测试分别验证台账原字段完整性、指南图片源文件哈希，以及公开操作入口的允许范围。

作者于 2026-12-01 确认上排 18P 用于灯光、下排 20P 用于压力计，两张指定示意图复制到 `public/identification/` 并按对应设备展示；压力传感器默认 RS-485 波特率 115200 同时显示在转换模块资料中。用途示意图不启用新的三维热点。

## 模型操作

只有 NX、蓝色辅助安装板及整机设备舱入口启用已有标记；其余设备不使用坐标定位。电调分组照片用于编号核对，不能作为精确三维坐标。

设备选择器支持切换，章节按钮移动键盘焦点。窄屏进入详情滚动到设备资料，返回总览回到模型。模型支持拖动旋转、缩放、平移；键盘方向键旋转、`0` 复位。HTTP 失败显示实际状态码并支持重试，三维不可用时保留实物图和资料入口。

场景与标记分别配置于 `src/generated/scenes.json`、`src/generated/anchors.json`，实拍像素与原高斯关联保存在 `public/media/anchor-evidence.json`。新增标记需要核准设备身份、场景坐标和实拍来源。更换重建模型必须重新核准坐标。

`npm run convert:models` 使用 `scripts/convert-models.mjs` 约定的本地原始 PLY；正常构建无需重建。模型完整性测试检查原 SPZ 哈希、172079/309212 高斯数量和 SH3。
