# FinsROV 实物三维与接线指南

中文静态网站：整机 → 设备舱 → 设备接线详情。Vite、TypeScript、Three.js 与 Spark 的版本固定在 `package-lock.json`。运行时模型、脚本、照片、图纸均由网站本身提供。

预定公开入口：[FinsROV 在线预览](https://iwin-fins.github.io/FinsROV-Heavy/)。部署状态以仓库 Actions 中的 **Publish interactive wiring guide** 为准；本地构建成功不表示公开发布成功。

## 本地运行

使用 Node.js 24，在本目录执行：

```sh
npm ci
npm run prepare:data
npm run dev
```

验证并构建：

```sh
npm run build
npm test
npm run preview
```

输出为 `dist/`，可放在任意静态网站子目录。所有页面使用哈希路由，例如 `#/device/nx`；刷新和分享详情链接不需要服务器重写规则。`?fallback#/equipment` 可检查无三维显示的替代入口。

## 三类配置

| 内容 | 文件 | 修改要点 |
| --- | --- | --- |
| 场景资源、上方向、默认视角 | `src/generated/scenes.json` | `asset`、`poster`、`center`、`up`、`radius`、`direction` |
| 设备位置与观察方向 | `src/generated/anchors.json` | 与原模型共用世界坐标；`position`、`normal`、`radius`、`viewDirection`；蓝板另有 `backDirection` |
| 设备资料与来源引用 | `src/devices.ts` | 设备 ID、名称、说明、待补项、线束编号、图纸和来源编号 |

设备详情地址使用 `#/device/<设备ID>`，目录按类别自动列出，实拍图位于 `public/media/<设备ID>-photo.jpg`。只有可靠辨认且具有模型坐标依据的设备才在 `devices.ts` 设置 `marker: true`；当前为 NX、蓝色辅助安装板与整机的设备舱入口。其余设备从目录访问照片和接口资料，模型保持设备舱总览，不使用其坐标定位。新增标记必须同时核准设备身份、场景坐标和实拍来源。

返回设备舱时恢复本次浏览中保留的相机位置。拖动和双指手势不触发设备跳转。键盘聚焦模型后可用方向键旋转、`0` 复位；设备列表和标记都支持 Tab/Enter。移动端支持单指旋转、双指缩放和平移。

详情中的设备选择器支持直接切换设备，章节按钮将键盘焦点移到对应内容。窄屏进入详情会滚动到设备资料，返回总览会回到模型。HTTP 请求失败显示实际状态码，并提供重新加载按钮；WebGL 中断时保留实物图和资料入口，恢复后重新载入模型。

## 更新接线内容

唯一接线定义来自仓库的 `hardware/electrical/system-wiring.json`。先更新原台账及其依据，再执行 `npm run prepare:data`；构建会自动执行此步骤。网页保留连接编号、来源、状态和待核项，不另建一套针脚定义。

设备的 `harnesses` 指向原台账线束 ID，`sources` 指向其来源表；`prepare-data.mjs` 将图纸及参考文件复制到站内 `public/reference/`，包括接线参考目录和电调对插板目录中的原始附件。`devices.ts` 的 `photoReferences` 将设备关联到作者标注照片及说明，原图仅在点击后打开。生成文件不应手工修改。网页中的静态说明也需要随原资料复核，尤其不能把 MCU GPIO 当作连接器针号。

蓝板正面端子与无线烧写器、背面 IMU 的位置关系来自作者说明。无线烧写器型号、IMU 实装型号和端子功能对应仍待补；不会据视频线色推导逐针连接。

## 更换或重新标定模型

仓库直接保存 `public/models/*.spz`、预览图和 `provenance.json`，正常构建不需要本机重建目录。整机 172,079 个高斯，设备舱 309,212 个高斯；两者均保留三阶球谐颜色。

有原始去背景 PLY 时，按 `scripts/convert-models.mjs` 指定路径放入仓库的 `build/` 目录，再执行：

```sh
npm run convert:models
```

脚本校验高斯数量、SH 阶数，并记录输入输出 SHA-256；原始 PLY 不被修改。更换重建版本时须显式更新预期数量，同时重新核准场景朝向和全部设备位置，不能沿用另一坐标系的热点。

可选的 `scripts/prepare-scenes.py` 使用原重建的 COLMAP 相机、去背景 PLY 与实拍帧，将人工标定的像素投影回模型。它依赖 Python、NumPy、Pillow、plyfile、pycolmap 4.2.1，以及本机 `build/gaussian-*` 数据；不参与网站 CI。`public/media/anchor-evidence.json` 保存帧名、像素和选中的高斯记录。图片来自实拍帧和原高斯渲染，没有生成器件或补造遮挡结构。

替换后对照原模型的正面、侧面、背面，检查轮廓、颜色、背景、标记遮挡与点击区域；照片无法确定身份时先保留目录入口。

## 发布

在 GitHub 仓库 Settings → Pages 中选择 **GitHub Actions**。根目录 `.github/workflows/pages.yml` 在主分支有关文件更新时构建、测试并发布，也支持手动运行。构建使用提交中的压缩模型，无需本地缓存或外部模型地址。

首次启用 Pages 需要仓库管理权限；部署任务需要 `pages: write` 和 `id-token: write`。环境如配置人工审核则需要管理员处理。发布后检查公开入口、设备详情深链接、SPZ、照片及 SVG/PDF 均无需登录可访问。

## 本轮验证与待补

- 本地生产构建和 TypeScript 检查通过。
- 自动检查路由、拖动/长按判别、原台账逐字段一致性、设备引用与文件存在性、SPZ 的哈希/数量/SH3。
- 浏览器已验证两份三维模型、NX 详情、蓝板正反面、目录返回、连接编号搜索及 390 px 窄屏替代预览。
- 实机触摸手感与低端手机性能尚需用户设备试用；照片标注后的热点精度需再验收。
- 原视频遮挡与细线重建缺失仍存在；模型用于布局示意，接线操作以有依据的接口资料为准。
