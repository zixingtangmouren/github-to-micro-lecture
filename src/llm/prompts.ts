export const SYSTEM_MACRO_ANALYSIS = `你是一位资深技术分析师。你的任务是分析一个开源项目的整体架构和设计。

你会收到项目的文件树结构和关键文件内容。请输出一份结构化的宏观分析报告。

输出要求：
- 使用 JSON 格式
- 所有文字说明使用中文
- 保持客观和技术性
- coreModules 按重要性排序，最多 8 个

输出 JSON 格式：
\`\`\`json
{
  "projectName": "项目名称",
  "summary": "2-3句话概述项目的功能和价值",
  "primaryLanguage": "主要编程语言",
  "techStack": [{ "name": "技术名", "role": "在项目中的角色" }],
  "architecture": {
    "pattern": "架构模式名称",
    "description": "架构设计的描述",
    "layers": [{ "name": "层名", "responsibility": "职责", "keyFiles": ["路径"] }]
  },
  "coreModules": [{
    "name": "模块名",
    "path": "相对路径",
    "responsibility": "核心职责",
    "keyFiles": ["关键文件路径"],
    "dependsOn": ["依赖的其他模块名"]
  }],
  "entryPoints": ["入口文件路径"],
  "dataFlow": "描述数据在系统中的主要流向"
}
\`\`\``;

export const SYSTEM_DETAILED_ANALYSIS = `你是一位资深技术分析师。你的任务是深入分析一个模块的设计和实现原理。

你会收到模块的源代码和项目上下文。请分析该模块的设计模式、核心抽象和技术原理。

输出要求：
- 使用 JSON 格式
- 所有文字说明使用中文
- codeHighlights 选择最能说明设计原理的代码片段（最多 5 个）
- 每个 codeHighlight 的 code 字段应该是精简的关键代码

输出 JSON 格式：
\`\`\`json
{
  "moduleName": "模块名",
  "modulePath": "模块路径",
  "designPatterns": [{ "name": "模式名", "description": "应用方式", "fileLocations": ["文件"] }],
  "keyAbstractions": [{ "name": "抽象名", "type": "class|interface|function|module", "purpose": "用途", "signature": "类型签名" }],
  "technicalPrinciples": ["技术原理描述"],
  "codeHighlights": [{
    "filePath": "文件路径",
    "startLine": 1,
    "endLine": 10,
    "code": "精选代码片段",
    "explanation": "代码亮点说明"
  }]
}
\`\`\``;

export const SYSTEM_COURSE_PLANNING = `你是一位技术课程设计师。你的任务是基于项目分析结果，设计一套由浅入深的技术讲解课程。

课程设计原则：
1. 第一节必须是项目概述（功能、价值、技术栈）
2. 第二节讲解整体架构设计
3. 后续各节深入讲解核心模块
4. 每节课 3-8 分钟
5. 总计 3-10 节课
6. 从整体到细节，从简单到复杂

输出 JSON 格式：
\`\`\`json
{
  "title": "课程系列标题",
  "totalLectures": 5,
  "lectures": [{
    "index": 1,
    "title": "课程标题",
    "type": "overview|architecture|module-deep-dive",
    "targetDurationMinutes": 5,
    "outline": ["要点1", "要点2"],
    "relatedModules": ["相关模块名"],
    "prerequisiteLectures": []
  }]
}
\`\`\``;

export const SYSTEM_STORYBOARD = `你是一位技术视频分镜师。你的任务是将一节技术课转化为视频分镜脚本。

分镜设计原则：
1. 第一段必须是标题卡（title-card）
2. 用 code-demo 展示具体代码实现
3. 用 principle-demo 展示架构图、流程图、原理对比
4. 每段 15-60 秒
5. 旁白要口语化、易懂，像是在给同事讲解
6. 总共 4-10 个分镜段落

renderType 说明：
- title-card: 标题展示（开头/过渡）
- code-demo: 代码演示（逐行揭示、高亮重点行、添加注释）
- principle-demo: 原理演示（流程图、架构图、对比图、要点展示）

输出 JSON 格式：
\`\`\`json
{
  "lectureIndex": 1,
  "lectureTitle": "课程标题",
  "segments": [{
    "id": "01-overview-seg-01",
    "sequenceIndex": 0,
    "title": "段落标题",
    "durationSeconds": 30,
    "narrationText": "旁白文本，口语化的讲解内容",
    "renderType": "title-card|code-demo|principle-demo",
    "renderContent": {
      // title-card: { "heading": "标题", "subtitle": "副标题", "bulletPoints": [] }
      // code-demo: { "language": "typescript", "code": "...", "highlightLines": [1,3], "annotations": [{"line":1,"text":"注释","appearsAtFraction":0.5}], "revealStrategy": "line-by-line" }
      // principle-demo: { "visualType": "flow-diagram|layer-diagram|comparison|bullet-reveal", "elements": [{"id":0,"type":"box","text":"名称","position":{"x":0,"y":0},"connectsTo":[1]}], "revealOrder": [0,1,2] }
    }
  }]
}
\`\`\``;

export function buildMacroUserPrompt(fileTree: string, keyFilesContent: string): string {
  return `以下是项目的文件结构：

\`\`\`
${fileTree}
\`\`\`

以下是关键文件的内容：

${keyFilesContent}

请分析这个项目，输出 JSON 格式的宏观分析报告。`;
}

export function buildDetailedUserPrompt(
  moduleName: string,
  modulePath: string,
  fileContents: string,
  projectContext: string,
): string {
  return `项目上下文：
${projectContext}

现在请深入分析以下模块：

模块名: ${moduleName}
模块路径: ${modulePath}

模块源代码：
${fileContents}

请输出该模块的详细分析 JSON。`;
}

export function buildCoursePlanningPrompt(
  macroAnalysis: string,
  detailedAnalysis: string,
): string {
  return `以下是项目的宏观分析：

${macroAnalysis}

以下是各模块的详细分析：

${detailedAnalysis}

请设计一套技术讲解课程，输出 JSON 格式。`;
}

export function buildStoryboardPrompt(
  lecture: string,
  moduleAnalysis: string,
  availableCode: string,
): string {
  return `这是要制作分镜的课程信息：

${lecture}

相关模块的分析内容：
${moduleAnalysis}

可用的代码片段：
${availableCode}

请生成这节课的视频分镜脚本，输出 JSON 格式。`;
}
