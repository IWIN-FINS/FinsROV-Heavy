# SYS-01 来源版本

[电气档案与标准检查](../system-wiring.zh-CN.md#来源完整性)

`sys-01-original-sources.zip` 保存提交 `16e22840206267a2cfa4959fe1f5f4562852ddae` 中15个被编辑文档的原始字节，供历史台账验证使用。包内文档是历史出处，不作为现行操作指南或网站教程分发。现行指南位于原仓库路径。

`source-versions.json` 为每个来源ID登记原路径、原哈希、当前哈希、修订提交与具体原因；同时固定原ZIP与电气JSON的哈希。文本按LF规范化，ZIP按原字节计算。原ZIP成员逐项符合SYS-01登记哈希；未变的照片、附件和源码仍从原仓库路径核对。

标准命令只需要Python 3及完整仓库文件，对普通Git克隆、浅克隆和无`.git`源代码归档适用：

```powershell
python -X utf8 hardware/electrical/verify_system_wiring.py
```

完整Git历史还支持与原提交独立对照，当前指南检查仍会执行：

```powershell
python -X utf8 hardware/electrical/verify_system_wiring.py --source-revision 16e22840206267a2cfa4959fe1f5f4562852ddae
```

该附加命令要求本地包含上述提交；浅克隆先执行 `git fetch --unshallow` 取得完整历史。无`.git`归档使用标准命令，来源包已经包含被改写的历史文件，不调用Git。

检查对象是本版本登记的文件和版本关系，不是硬件试验。清单随Git提交一起审阅和固定。运行时不更新清单、不刷新哈希，新增修订须显式审查并提交。

隔离目录中的回归检查同样只使用标准库，覆盖无Git正常输入和来源篡改拒绝：

```powershell
python -X utf8 -m unittest discover -s hardware/electrical/tests -v
```
