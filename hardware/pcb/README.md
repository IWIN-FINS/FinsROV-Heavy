# Custom PCBs / 定制 PCB 资料

[Project Home](../../README.md) · [中文首页](../../README.zh-CN.md) · [Electrical Docs](../electrical/README.zh-CN.md)

| Board / 板卡 | Files / 资料 | Notes / 说明 |
| --- | --- | --- |
| **Power Protection Board (`EC-07`, LM5069)**<br/>电源缓启动与过流保护板 | [EasyEDA Project](https://oshwhub.com/gan_ju/lm5069-dian-yuan-huan-qi-dong-yu-guo-liu-bao-hu-ban) · [Gerber ZIP](PowerBoard.zip?raw=true) · [Interactive BOM](assembly/README.md) · [Build Guide](../../docs/build/03-power-board.zh-CN.md) | **`R12` is removed in the final design—leave `R12` unpopulated.**<br/>最终版设计已删除 `R12`，装联时请勿焊接。 |
| **ESC Adapter Pair (`EC-08` / `EC-09`)**<br/>两块电调对插板 | [ESC-side ZIP](esc-adapter/archives/电调对插板-电调侧.zip?raw=true) · [Plug-side ZIP](esc-adapter/archives/电调对插板-插头侧.zip?raw=true) · [Detailed Notes & Netlists](esc-adapter/README.zh-CN.md) | 2-layer Gerber fabrication packages and board-local netlists for routing 8× 3-phase motor harnesses.<br/>两层板制板包与板内网络表，用于 8 路电机相线对插。 |
