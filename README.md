# GitHub to Micro Lecture

将任意 GitHub 开源项目自动转化为一套技术讲解视频系列。

输入一个 GitHub 仓库地址，AI 自动完成：项目分析 → 课程规划 → 分镜脚本 → 语音合成 → 视频渲染。

## 工作流

```
GitHub URL
    │
    ▼
┌─────────────────────┐
│  1. Clone 仓库       │
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  2. 宏观分析         │  功能、技术栈、架构、核心模块
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  3. 细化分析         │  设计模式、技术原理、关键代码
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  4. 课程规划         │  概述 → 架构 → 模块深入 (3-10节课)
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  5. 分镜脚本         │  标题卡 / 代码演示 / 原理演示
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  6. 语音合成         │  OpenAI TTS 中文旁白
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  7. 视频渲染         │  Remotion + Shiki 代码动画
└─────────────────────┘
    │
    ▼
  MP4 视频文件
```

## 快速开始

```bash
# 安装依赖
npm install

# 设置环境变量
export ANTHROPIC_API_KEY=your-key
export OPENAI_API_KEY=your-key

# 运行完整流程
npx tsx src/cli.ts -u https://github.com/sindresorhus/is

# 只生成分析和脚本（不渲染视频）
npx tsx src/cli.ts -u https://github.com/expressjs/express --dry-run
```

## CLI 参数

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `-u, --url` | GitHub 仓库地址（必填） | — |
| `-o, --output` | 输出目录 | `./output` |
| `--start-from` | 从第 N 阶段开始 (1-7) | `1` |
| `--dry-run` | 只生成文档和脚本，跳过 TTS 和渲染 | `false` |

## 输出结构

```
output/<repo-name>/
├── repo/                 # 克隆的仓库
├── cache/                # 中间结果（可断点续跑）
│   ├── macro-analysis-*.json
│   ├── detailed-analysis-*.json
│   ├── course-plan-*.json
│   ├── storyboard-*.json
│   └── tts/              # 语音文件
│       └── *.mp3
└── videos/               # 最终视频
    ├── 01-项目概述.mp4
    ├── 02-架构设计.mp4
    └── ...
```

## 技术栈

- **AI 分析**: Claude API (Anthropic SDK) + Prompt Caching
- **语音合成**: OpenAI TTS (`tts-1`, voice: `nova`)
- **视频渲染**: Remotion (React 驱动的编程式视频)
- **代码高亮**: Shiki (token 级动画)
- **仓库操作**: simple-git

## 视频分镜类型

| 类型 | 说明 | 视觉效果 |
|------|------|----------|
| `title-card` | 标题卡 | 标题 + 副标题 + 要点列表动画 |
| `code-demo` | 代码演示 | 语法高亮 + 逐行揭示 + 行内注释 |
| `principle-demo` | 原理演示 | 架构图 / 流程图 / 对比图动画 |

## 缓存机制

每个阶段的结果基于输入内容 hash 缓存到磁盘。重新运行时自动跳过已完成的步骤，只处理变更部分。如果某个阶段失败，修复后重跑即可从断点继续。

## 前置要求

- Node.js >= 18
- Git（系统安装）
- FFmpeg（Remotion 渲染需要）
- `ANTHROPIC_API_KEY` 环境变量
- `OPENAI_API_KEY` 环境变量
