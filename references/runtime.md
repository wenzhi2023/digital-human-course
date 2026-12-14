# 环境与命令

## 环境

- 建议 Node.js 22 LTS（至少22.13），npm；Python 3.10+；FFmpeg 与 ffprobe。
- 本地转写使用 `faster-whisper==1.2.1`；首次需要下载多语言模型 `small`，不使用英文专用 `.en` 模型处理中文。使用本地模型路径可离线运行。
- 中文字体使用系统字体：macOS PingFang SC、Windows Microsoft YaHei，Linux 安装 Noto Sans CJK SC。本包不附带商业系统字体。跨平台输出字体会有差异，需检查换行。
- 模板固定 Remotion 4.0.549 并保留 package-lock.json；同一工程所有 `@remotion/*` 包保持同版本。
- 依赖下载、安装和浏览器启动按智能体权限机制执行，遇到限制要说明具体原因，不能声称用户必须手动编写代码。

## 从素材创建

下列命令中的 `<技能目录>`、`<工程目录>` 等应替换为真实路径。Python 在 Windows 也可以用 `py -3`；npm 调用以所在系统支持的方式执行。

```bash
python "<技能目录>/scripts/doctor.py" "<素材目录>"
python "<技能目录>/scripts/create_project.py" --video "<口播视频>" --audio "<最终配音>" --script "<文案.txt>" --out "<新的工程目录>" --title "<课程名称>" --style "<本次用户选择的风格ID>" --layout "<本次布局ID>" --switching "<fixed或adaptive>"
```

无独立配音时省略 `--audio`，从视频提取音轨。脚本拒绝覆盖已有工程。时长一致不等于内容一致，仍要核验声音与口型。

在新工程中创建隔离 Python 环境，安装 ASR；避免修改全局环境：

```bash
python -m venv .venv
# macOS/Linux
.venv/bin/python -m pip install faster-whisper==1.2.1
.venv/bin/python "<技能目录>/scripts/transcribe.py" "public/media/voice.wav" "transcript.raw.json" --model small --language zh
```

Windows 的 Python 路径为 `.venv/Scripts/python.exe`。输入非 WAV 时，使用创建脚本打印的实际文件名。

```bash
python "<技能目录>/scripts/align_captions.py" "transcript.raw.json" "script.txt" "src/captions.json"
```

检查 `src/captions.alignment.json`，抽查所有替换和插入位置；低匹配度会停止。字级匹配是辅助校正，并非强制对齐模型，遇到整句差异应修正文案或更换更准确的转写。按内容填写 `src/project.json` 后验证：

```bash
python "<技能目录>/scripts/validate_project.py" "<工程目录>"
npm ci
npx tsc --noEmit
npx remotion studio --no-open
```

打开命令输出的实际预览 URL。校验未通过，不渲染。空 `scenes` 是待设计状态，不是可用成片。

创建时必须显式传入 `--style tech|minimal|business|warm|whiteboard|vivid`，参数只能来自本次用户明确选择；没有默认值。主要讲解的分镜可选择 split 或 focus；后者为动画主画面＋圆形人物小窗。

## 样片与全片

```bash
npx remotion render src/index.ts StyleSample out/sample.mp4 --codec=h264 --crf=20 --concurrency=3
npx remotion render src/index.ts DigitalHumanCourse out/final.mp4 --codec=h264 --crf=19 --concurrency=3
```

首次渲染可能下载 Remotion 使用的浏览器。若复用普通新版 Chrome 可执行文件，需与版本相容的 `--chrome-mode=chrome-for-testing --browser-executable="<浏览器路径>"`；不要把作者机器路径写进分享包。系统运行权限、端口绑定问题须按平台处理，不盲目尝试100个端口。

导出后用 ffprobe 核对时长、尺寸、音视频轨；用 FFmpeg 完整解码检查容器/编码错误。抽帧检查所有场景与边界，并试听实际输出。`validate_project.py` 只验证结构与素材时长，不能证明口型或视觉效果正确。

## 修改现有工程

只改涉及的文案、时间点或组件。换配音后重新对齐；人物视频与新配音不匹配时不能用剪辑假装修复口型。用户在工程中做过的修改必须保留。新工程、样片、全片使用不同输出名称。
