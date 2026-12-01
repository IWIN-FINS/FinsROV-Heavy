# FinsROV 实物三维与复现任务指南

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

输出为 `dist/`，资源支持静态网站子目录。页面沿用 `#/robot`、`#/equipment`、`#/device/<id>` 和 `#/wiring`；最后一个路由提供四项任务目录。`#/device/<id>/guide/<guide-id>` 直接进入对应任务；设备与任务组合须符合指南映射。`?fallback#/equipment` 用于检查实物预览模式。

## 内容与资源

`src/devices.ts` 保存九个稳定设备 ID 及设备识别事实。任务由 `docs/build/device-guide-map.json` 驱动：电调的断电编号、上下排端子用途识别、已有可通信总线上的压力 Modbus 读取与地址设置、已运行 PC/Jetson 的直连网络检查。每项均展示对应指南原文的步骤、条件、表格、代码及图片。

`scripts/prepare-data.mjs` 生成 `src/generated/guides.json`，并按 `scripts/render-guide.mjs` 的允许清单复制指南图片、清单及压力协议 PDF 到 `public/guide/`。表格内图片、命令块与有序步骤均独立渲染。未列入允许清单的来源链接保留名称，不生成下载入口。生成资源不手工编辑。

设备识别照片在 `src/identification.json` 单独配置，与模型热点资格分开。构建逐字节复制这四张原件到 `public/identification/` 并生成含原路径和 SHA-256 的清单。NX 接口标注、MCU PWM 标注、配电板及 RS-485 近照均可在识别页查看并打开。

原始电气台账生成到 `src/generated/wiring.json` 供数据完整性检查，前端不导入它。构建不发布旧接线图册、接口表或整套参考目录，并清理旧构建遗留的 `public/reference/`。测试分别验证台账原字段完整性、指南图片源文件哈希，以及公开操作入口的允许范围。

作者于 2026-12-01 确认上排 18P 用于灯光、下排 20P 用于压力计，端子指南使用两张保留原标注的 1600px 衍生图；下排端子可切换到压力协议指南。压力协议原 PDF 保持字节一致。用途示意图不启用新的三维热点。

## 模型操作

只有 NX、蓝色辅助安装板及整机设备舱入口启用已有标记；其余设备不使用坐标定位。电调分组照片用于编号核对，不能作为精确三维坐标。

设备选择器支持切换，章节按钮移动键盘焦点。窄屏进入详情滚动到设备资料，返回总览回到模型。模型支持拖动旋转、缩放、平移；键盘方向键旋转、`0` 复位。HTTP 失败显示实际状态码并支持重试，三维不可用时保留实物图和资料入口。

返回总览先取消未结束的设备聚焦动画，再恢复书签与标记遮挡状态，快速进入后退出也保持原总览视角。

场景与标记分别配置于 `src/generated/scenes.json`、`src/generated/anchors.json`，实拍像素与原高斯关联保存在 `public/media/anchor-evidence.json`。新增标记需要核准设备身份、场景坐标和实拍来源。更换重建模型必须重新核准坐标。

`npm run convert:models` 使用 `scripts/convert-models.mjs` 约定的本地原始 PLY；正常构建无需重建。模型完整性测试检查原 SPZ 哈希、172079/309212 高斯数量和 SH3。
