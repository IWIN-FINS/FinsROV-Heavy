# Documentation sources and changes

[Build guide](README.md) · [制作教程](README.zh-CN.md)

The project author supplied a local export named **V5开源文档**, dated 2026-11-11. This release reorganizes its five substantive documents into seven build chapters. The export's administrative README and internal NAS export command are not part of the public tutorial.

| Original document / 原文 | Published coverage / 对应章节 |
| --- | --- |
| 主体框架搭建 | [Frame assembly](build/02-frame.zh-CN.md) |
| 电源管理板焊接 | [Power board](build/03-power-board.zh-CN.md) |
| 电机电调文档 | [Thrusters and ESCs](build/04-thrusters.zh-CN.md) |
| V5潜器设计与设备选型 | [Parts and revisions](build/01-overview.zh-CN.md), thrusters, [pressure sensors](build/05-pressure-sensors.zh-CN.md) |
| ORIN NX配置（ORIN NANO同样适用 | [Jetson setup](build/06-jetson.zh-CN.md), [bring-up](build/07-bring-up.zh-CN.md) |

## Preserved and adapted files

- All **28 original images** are under `assets/`, grouped by source document. They are preserved byte-for-byte. Historical screenshots and partially assembled photographs are labelled as references.
- The **interactive PCB BOM**, **two vendor software archives**, **one vendor PDF** and **one demonstration video** are preserved byte-for-byte. Download entries are in [the reference index](reference/README.md) and [PCB assembly](../hardware/pcb/assembly/README.md).
- The **three Jetson script attachments** are published with specific fixes documented in [software/jetson](../software/jetson/README.md). The systemd unit and offline tests are new.
- [source-manifest.json](source-manifest.json) records original relative filenames and SHA-256 hashes, along with published paths, sizes, hashes and change flags. The five source articles and the export README are recorded by hash; their prose is reorganized rather than republished as duplicate tutorials.

## Evidence and corrections

Current configuration is checked against the released CAD/BOM, the author's fabrication confirmations and the pinned SUB firmware source. The original document's planned 200 m working depth, 300 m cable, 4K camera and arm are not asserted as validated specifications. The foam's 250 m rating remains a material parameter.

The frame tutorial supplies four additional fastener quantities, now recorded as `HW-06`–`HW-09`. Their counts are installation quantities for those steps, subject to reconciling kit contents. Other unresolved counts remain blank. The tutorial's eight motor cable clamps are explicitly distinguished from the existing four clamp-body STEP instances.

The author confirmed on 2026-11-18 that R12 was deleted from the final EDA design, resolving the earlier disagreement between the notes and historical interactive BOM. The original HTML and Gerber were not altered; matching final assembly and fabrication exports still need to be synchronized. Frame hole corrections, cable-cut lengths, the default SUB PC sender and validated sealing instructions remain on the [open-items list](build/07-bring-up.zh-CN.md#待补资料).

### Manufacturing and assembly records added on 2026-11-18

The [manufacturing checklist](../hardware/mechanical/manufacturing-release.zh-CN.md), [enclosure assembly chapter](build/08-enclosure-assembly.zh-CN.md) and [sealing/trim chapter](build/09-sealing-trim.zh-CN.md) organize the existing CAD, BOM, author confirmations and V5 notes into trial-assembly steps and record templates. They add no new measured manufacturing parameters or hardware test results. The 65 mechanical originals and both BOM pairs are unchanged; unresolved model versions, fasteners, FDM settings and sealing requirements remain explicit. The [read-only release check](../hardware/mechanical/check_release.py) verifies file hashes, CSV/XLSX agreement and local documentation links.

Jetson instructions correct a malformed systemd block, distinguish Orin NX from Nano encoding, explain UART device permissions and state the actual SUB light-control behavior. Upstream references are linked at the relevant steps. The offline tests do not establish hardware operation or underwater performance.

## Third-party material

### Author confirmations added on 2026-11-18

The [author confirmation record](development/author-confirmations.zh-CN.md) captures the main-power polarity and pairing into one LCB60 mating plug, “24V” as a varying direct battery supply, terminal allocations, final-design R12 removal, and SUB joystick operation as the default configuration. Pressure sensors take power from EC-07; the A-board UART reaches them through an RS-485 converter and the 20-position block. Its terminal order is chosen for convenient routing. The three lights use independent PWM channels. The linked 4-position jumper is the author's procurement reference; its product page could not be read. No component ratings or continuity tests were established by this update. The default legacy PC joystick sender remains to be supplied; MAVLink integration is optional development work.

### Battery documentation added on 2026-11-17

The author supplied a separate battery folder containing one specification PDF, one CAN-protocol workbook and eight images. All ten files are preserved byte-for-byte in [the battery reference directory](../hardware/electrical/references/battery/README.md), with SHA-256 values in its own [manifest](../hardware/electrical/references/battery/manifest.json). The original V5 export manifest above remains unchanged.

The author confirmed the three battery-panel openings, switch wiring, the four-core main-power connector selection and the 1W4PIN charging/CAN signals. The new [battery wiring guide](../hardware/electrical/battery-wiring.zh-CN.md) replaces the earlier panel plan while retaining it as historical evidence. It records the specification's erroneous 54.6 V arithmetic, conflicting CAN wire colors, two discharge leads visible in the supplied photograph, and unconfirmed physical pin views. The diagrams and tables are documentation only; continuity, charging and CAN communication have not been tested.

### Existing V5 references

The author also supplied an updated equipment signal-panel image and explicit connector definitions on 2026-11-17. The image is preserved byte-for-byte in [the equipment reference directory](../hardware/electrical/references/equipment/signal-panel-reference.png), with a separate [SHA-256 manifest](../hardware/electrical/references/equipment/manifest.json). The new [equipment wiring guide](../hardware/electrical/equipment-wiring.zh-CN.md) covers both enclosure ends. Two central expansion ports are currently used for RS-485 gimbal servos; the programming-port function is confirmed but its pinout is not. BOM rows IF-01/IF-02 retain their CAD counts while recording the confirmed subtype split. Battery CAN documentation now maps J-BAT-SVC pins 3/4 to equipment J-CAN pins 1/2; internal CAN hardware remains unspecified.

Vendor tools/manuals and notices embedded in the interactive BOM retain their original ownership and terms; the repository's root license does not override them. The generic thruster diagram in `assets/design/image_04.png` was marked as an internet reference in the source notes. Its watermark is retained, its original article URL was not supplied, and its numbering is not used for this vehicle. No third-party executable was run during this documentation import.

### ESC adapter exports added on 2026-11-30

The author supplied two original ZIP exports, preserved byte-for-byte in the [ESC adapter archive](../hardware/pcb/esc-adapter/README.zh-CN.md). Its [manifest](../hardware/pcb/esc-adapter/manifest.json) records both archive hashes and all 28 member hashes. Gerber outlines/drills and FlyingProbeTesting.json were parsed locally. The latter provides design nets, not a passed flying-probe test report. No editable schematic/PCB, fabrication settings or assembly BOM accompanied the files. The older connector-side CAD/BOM dimensions were vertex spans, omitting arc extrema. The STEP edge envelope is approximately 99.975 × 75.529 mm versus Gerber 100 × 75.554 mm; mating pinout and installed revision remain unverified. These exports do not replace the EC-07 final-design handoff.
