# FinsROV 3D 高斯实物与走线导览站

[项目首页](../README.zh-CN.md) · [在线访问 ↗](https://iwin-fins.github.io/FinsROV-Heavy/)

本网站基于 **Vite、TypeScript、Three.js 和 Spark** 构建，直接加载仓库中的 3D Gaussian Splatting（`.spz`）实拍三维重建模型，将 FinsROV-Heavy 的整机外观、电子舱内部器件摆放与线束走向以可交互三维视图呈现，并与仓库中的图文复刻教程同步联动。

## 本地开发与构建

需要 Node.js 24，在 `web/` 目录下执行：

```sh
npm ci
npm run prepare:data
npm run dev
```

生产构建、单元测试与本地预览：

```sh
npm run build
npm test
npm run preview
```

构建产物输出至 `dist/`，通过 GitHub Actions 自动部署至 GitHub Pages。

## 页面路由

| 路由 | 页面说明 |
| --- | --- |
| `#/robot` | 整机 3D 高斯重建视图与入口概览 |
| `#/equipment` | 电子舱内部 3D 高斯视图与全部器件目录 |
| `#/device/<id>` | 单个器件的三维聚焦、实拍细节与配套指南 |
| `#/device/<id>/guide/<guide-id>` | 直达该器件对应的分步图文教程 |
| `#/wiring` | 接线与配置指南总目录 |

添加 `?fallback#/equipment` 可预览无 WebGL 时的静态降级视图。

## 数据同步与扩展说明

- **器件目录**：定义在 `src/devices.ts`，实拍标注图配置在 `src/identification.json`。
- **图文教程同步**：由 [`docs/build/device-guide-map.json`](../docs/build/device-guide-map.json) 驱动；运行 `npm run prepare:data` 时，`scripts/prepare-data.mjs` 会读取对应 Markdown 章节并生成 `src/generated/guides.json`，同时按 `scripts/render-guide.mjs` 的资源清单将图片与协议 PDF 复制到 `public/guide/`（生成文件无需手动修改）。
- **三维场景与模型**：场景视角和热点标记配置于 `src/generated/scenes.json` 与 `src/generated/anchors.json`；`public/models/robot.spz` 和 `public/models/equipment.spz` 已随仓库提供，常规构建无需重新运行 `npm run convert:models`。

## 交互操作

- 鼠标左键拖动旋转、滚轮缩放、右键平移；键盘方向键旋转、按 `0` 复位视角。
- 点击三维标记或右侧列表可进入对应器件视图；蓝色辅助安装板支持一键切换正/反面视角（正面端子与无线烧写器 / 背面 H30 IMU）。
