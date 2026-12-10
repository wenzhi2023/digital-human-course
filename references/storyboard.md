# 分镜与配置

`src/project.json` 是智能体编辑的制作数据，不要求最终用户填写。参考 [完整示例](example-project.json)，但替换新视频的时长、内容和时间点。工程模板默认空分镜，避免把示例内容误当新课程渲染。

## 工程字段

`title`：作品名；`series`：页眉栏目名；`duration`：秒；`fps`：默认25；`video`、`audio`：相对 public 的媒体路径；`style`：六套风格 ID，见 [风格与布局](styles.md)；旧配置的 `accent`、`gold` 仅在没有 style 时兼容；`sampleStart`、`sampleDuration`：秒，样片不得越界；`scenes`：连续覆盖全配音的镜头数组。

模板布局为横屏1080p。`presenterPosition` 默认居中，非居中人物须实际修改媒体裁切并看帧验证，不能只改文字配置后声称已适配。

每个镜头包含：

```json
{
  "id": "workflow",
  "start": 12.4,
  "end": 20.8,
  "layout": "split",
  "kind": "steps",
  "chapter": "02 / 操作流程",
  "title": "从文字，到口播视频",
  "subtitle": "用图形解释本段的核心关系",
  "items": [
    {"title":"文字脚本","detail":"准备讲解内容","icon":"text","at":0.2},
    {"title":"生成口播","detail":"让人物表达内容","icon":"person","at":2.1},
    {"title":"合成视频","detail":"字幕与讲解动画","icon":"video","at":4.3}
  ]
}
```

`start/end` 是全局时间，`items[].at` 是**镜头内相对时间**。从实际音频的关键词对齐，不沿用示例时间。每项展示时间必须早于镜头结束，并留出阅读时间。

## 布局

- `hero`：人物大画面，左侧标题。用于开场、提问、总结和结尾。每行标题约9个汉字以内。
- `split`：左侧讲解图形，右侧人物竖框。标准课程主体布局。
- `focus`：动画主画面＋320px圆形人物小窗，专门用于主要讲解。与 split 同等作为常规讲解布局，可搭配步骤、清单、应用卡片等。
- `wide`：宽图表主导＋250px圆形人物窗，保留给复杂信息展示。所有布局的讲解内容与人物窗分别预留空间。

## 已实现组件

| kind | 内容 | 建议布局 |
|---|---|---|
| hook / outro | 人物大画面、标题与副标题 | hero |
| avatar | 全息人物示意＋底部能力标签 | split；仅适合人物相关概念 |
| definition | 全息人物＋三项形象特征 | split；非人物概念请扩展或换组件 |
| steps | 1–3步，卡片和箭头逐项出现 | split / focus |
| uses | 最多5项应用卡片，三上两下 | split / focus |
| compare | 恰好2项双栏卡片 | split / focus |
| limits | 两类适用场景卡片 | wide |
| check | 三条检查项 | split / focus |
| core | 两行核心结论 | split / focus |

支持图标：mic、face、video、text、person、book、building、bag、chat、heart、camera、check、spark。图标均为本包自绘线条 SVG。

卡片标题尽量不超过8字，辅助文字不超过16字。特殊内容可新增组件。概念不同不要只替换标题却留下上一课的图、标签或结论。

## 字幕

`src/captions.json` 使用 Remotion Caption 结构：`text/startMs/endMs/timestampMs/confidence`。字幕与口播视频共用原始时间轴。当前 renderer 的关键词表在 `src/Course.tsx` 的 `Highlight` 中，新话题需相应调整；不能把“数字人”词表当成通用课程词表。

## 分镜表交付

至少列出：时间范围、讲解要点、布局、动画组件、关键词入场、所用素材。额外解释补充应与原口播一致，不编造效果数字。已有课程里“几分钟成片”等说法不能被扩展成普遍保证。
