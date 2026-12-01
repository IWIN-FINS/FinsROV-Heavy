# 历史交付与离线验证记录

日期：2026-11-18。分支：`codex/manufacturing-assembly`。共同基线：`1ce03a0`。

## 档案入口

以下链接指向现行的数字资料任务，历史版本原文可在 Git 中追溯：

- [机械版本记录](../../hardware/mechanical/manufacturing-release.zh-CN.md)：已确认的文件版本关系。
- [实物记录方法](../../hardware/mechanical/build-record.zh-CN.md)：记录已有设备和照片的方法。
- [舱内组件索引](../build/08-enclosure-assembly.zh-CN.md)：BOM组件与安装件分组。
- [密封附件记录](../build/09-sealing-trim.zh-CN.md)：有出处的套件数量与材料参数范围。

原模型、机械 manifest、两套 BOM 的 CSV/XLSX 均未修改。原目录没有更新的模型文件；电气分支也未提出有新物料证据的修订，因此不为新增说明重写工作簿。

## 已执行验证

在制造 worktree 中运行：

```powershell
python -X utf8 hardware/mechanical/check_release.py
git diff --check
```

另以 `--original-models` 参数只读比对作者提供的原模型目录。结果：

| 核验 | 结果 |
| --- | --- |
| 发布原文件 | 65 项 SHA-256 与大小符合 manifest；含 ZIP 内的 3 个源成员 |
| 参考 ZIP | 1 个归档整体 SHA-256 与大小符合 manifest |
| 原模型目录 | 65 项与 manifest 一致，没有可替换现有冲突版本的新原件 |
| 本体 BOM | 55 行 × 14 列，CSV/XLSX 主表逐格一致 |
| 舱内 BOM | 37 行 × 14 列，CSV/XLSX 主表逐格一致 |
| 本批文档链接 | 8 个文档的 174 个本地目标存在；未核外链或 Markdown 锚点 |
| 修改空白检查 | `git diff --check` 通过 |

校验程序仅使用 Python 标准库，不写入文件。工作簿没有变化，因此未重新渲染。此次没有重新进行几何等价、CAD 开启、机加工、打印、实装、密封、耐压或池试验证；“原件完整”不能代替这些验证。



本页保留上述日期的软件和文档检查记录，当前可执行任务见[复现目录](../README.zh-CN.md)。记录中的模拟/文件检查不表示硬件验收。
