# 数字人课程成片 Skill

把已有的**数字人口播视频、文案和配音**，制作成带同步字幕、人物小窗和讲解动画的课程视频。

本项目包含 Agent Skill、可复用 Remotion 工程、动画组件和本地处理脚本。由智能体负责分镜与制作，使用者无需写代码。它不是数字人生成器，也不是双击即自动成片的软件。

## 快速安装

### Codex 及支持 Agent Skills 的工具

在项目目录运行（Skills CLI 需要 Node.js 22.20+）：

```bash
npx skills add wenzhi2023/digital-human-course
```

按提示选择技能和目标智能体。只安装到 Codex：

```bash
npx skills add wenzhi2023/digital-human-course --skill digital-human-course -a codex
```

也可以直接把仓库链接发给智能体：

> 请从 https://github.com/wenzhi2023/digital-human-course 安装 digital-human-course 技能。安装完整的 scripts、references 和 assets，不要只复制 SKILL.md。

不使用安装工具时，将仓库克隆到项目的技能目录（目标目录应尚不存在）：

```bash
git clone https://github.com/wenzhi2023/digital-human-course.git .agents/skills/digital-human-course
```

已通过 Skills CLI 安装的用户可运行 `npx skills update digital-human-course` 获取更新。

### WorkBuddy

从 [Releases](https://github.com/wenzhi2023/digital-human-course/releases/latest) 下载 **digital-human-course.zip**，在“专家·技能·连接器 → 技能 → 添加技能 → 上传技能”导入。此 ZIP 的根目录直接包含 SKILL.md。

WorkBuddy 导入步骤依据[官方说明](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)整理；尚未在 WorkBuddy 客户端实际验证。不保证其能直接识别 Skills CLI 的安装目标。

## 开始制作

准备一个素材文件夹：

```text
我的课程/
├── 口播视频.mp4
├── 口播文案.txt
└── 配音.wav          # 可选；缺省使用视频音轨
```

然后告诉智能体：

> 使用 digital-human-course 技能，把“我的课程”文件夹制作成课程视频。先检查素材和环境，再根据内容设计分镜，先给我15–20秒样片；确认风格后，输出完整MP4、字幕和可编辑工程。

每次新视频都必须明确选择一种风格；未指定时，智能体会列出六套风格等待选择，不自动默认、代选或沿用上次。同一作品修改无需重选。文案需要对应实际声音，人物口型需已匹配；请提供原始人物视频，不要把已有分屏和字幕的参考成片当作人物小窗素材。

## 标准流程

用户选择风格 → 素材检查 → 本地转写与原文校正 → 内容分镜 → 风格样片 → 完整合成 → 画面与音画检查 → 交付。

默认输出1920×1080横屏、25fps。

## 六套内置风格

| 风格 | 特点 |
|---|---|
| 深蓝科技 `tech` | 网格、轨道、青色线条、轻上移 |
| 白色极简 `minimal` | 白底留白、小圆角、蓝色重点、淡入 |
| 黑金商务 `business` | 细金框、方角、衬线标题、慢淡入 |
| 暖色课堂 `warm` | 米白横线纸、胶带卡片、轻倾斜入场 |
| 手绘白板 `whiteboard` | 点阵底、虚线、绘制箭头、水平揭示 |
| 活力扁平 `vivid` | 紫黄粉色块、厚描边、硬阴影、弹性入场 |

![六套风格预览](docs/styles-overview.jpg)

## 四种画面布局

1. `hero`：人物大画面＋标题，用于开场与总结。
2. `split`：左侧讲解动画＋右侧人物竖框，用于主要讲解。
3. **`focus`：动画主画面＋圆形人物小窗，同样用于主要讲解。**
4. `wide`：宽图表＋较小圆形人物窗，用于复杂信息展示。

![四种布局预览](docs/layouts-overview.jpg)

六套风格都能组合四种布局。`split` 和 `focus` 可在主要讲解中交替。用户只需说：

> 用暖色课堂风制作这节课，主要讲解在人物竖框和圆形小窗之间切换。

智能体根据指令设置工程的 `style`，并为每段选择 `layout`。[详细风格与布局说明](references/styles.md)。新版模板含 `StylePreview`（单套24秒）和 `AllStylesPreview`（六套共144秒）匿名人物占位预览，不需要提供人物素材。不同话题仍需智能体设计对应图形；竖屏需重新排版。

## 环境与交付

- 环境：Node.js 22.20+、Python 3.10+、FFmpeg / ffprobe，以及 Remotion 渲染浏览器。智能体负责检查和协助安装缺少的依赖。
- 字幕：默认通过 faster-whisper 本地转写；首次需下载模型。本包脚本不上传声音与视频。
- 交付：MP4、样片、SRT、分镜、可编辑工程和检查记录。
- 验证：已在 macOS / Codex 执行环境验证成片与独立工程的素材替换；WorkBuddy、Windows 尚未端到端实测。

## 文件说明

| 文件 / 目录 | 用途 |
|---|---|
| [SKILL.md](SKILL.md) | 智能体制作指令 |
| [使用说明](使用说明.md) | 面向使用者的完整说明 |
| scripts/ | 素材检查、创建工程、转写、校正和验证 |
| assets/template/ | Remotion 工程与动画组件 |
| [运行说明](references/runtime.md) | 环境、命令和故障处理 |
| [分镜约定](references/storyboard.md) | 组件、布局和时间线格式 |
| [验证记录](验证记录.json) | 已验证范围与限制 |

## 许可

本项目新增源码采用 [MIT](LICENSE)。Remotion 使用自定义许可，其他依赖与模型遵守各自条款；本项目的 MIT 不替代第三方许可。见[依赖与许可](references/third-party.md)。

仓库不包含用户人物视频、声音、参考博主视频、模型权重或 node_modules。

安装工具：[Skills CLI](https://github.com/vercel-labs/skills)。

## 多平台发布文档与统一交付

每次成片交付包含六个平台的发布文档：小红书、抖音、快手、B站、微信公众号、微信视频号。各自提供推荐标题、备选标题、正文和标签/建议关键词。成品视频与 `多平台发布文档.md` 统一放在一个按作品命名的交付文件夹；工程、字幕及检查记录放在其中的 `制作资料/` 子目录。只生成发布草稿，不自动发到平台。

## 每次先选风格，再选布局

每次新视频先明确选择六套风格之一，再选择：人物大画面、动画左人物右、人物左动画右、右下圆窗、左下圆窗、图解＋迷你窗、混合切换、自定义。自定义会展示可照着填写的例子。还可选择全程固定或允许少量切换。[选项与自定义示例](references/layout-selection.md)。三个创建参数 --style、--layout、--switching 均必填。

## 动画组件扩充

现有10种场景加30种新组件，共40种。新增数据图表、流程结构、关系图、天平、电量、素材墙、批量复制、扫描和局部标注等。人物较小时，按口播安排连续视觉展开，避免整段静态卡片。

![新增组件总览](docs/components-overview.jpg)

[完整目录与编排规则](references/components.md)。模板中打开 ComponentGallery 可查看匿名占位预览；示意波形不代表真实音频测量。

## 开场前5秒

首帧呈现主体、核心标题与讲解主图，避免长时间等待淡入或只剩小人物和背景。按口播继续展开信息，保留用户选定布局。每条作品检查0、0.5、1、3、5秒画面；不靠堆字、编造内容或无关粒子填满。详见 references/opening.md。
