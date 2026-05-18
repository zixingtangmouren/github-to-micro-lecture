// === Stage 1: Clone ===

export interface CloneResult {
  repoPath: string;
  repoName: string;
  defaultBranch: string;
  fileTree: string;
  fileCount: number;
}

// === Stage 2: Macro Analysis ===

export interface MacroAnalysis {
  projectName: string;
  summary: string;
  primaryLanguage: string;
  techStack: TechStackItem[];
  architecture: ArchitectureOverview;
  coreModules: CoreModule[];
  entryPoints: string[];
  dataFlow: string;
}

export interface TechStackItem {
  name: string;
  role: string;
}

export interface ArchitectureOverview {
  pattern: string;
  description: string;
  layers: ArchitectureLayer[];
}

export interface ArchitectureLayer {
  name: string;
  responsibility: string;
  keyFiles: string[];
}

export interface CoreModule {
  name: string;
  path: string;
  responsibility: string;
  keyFiles: string[];
  dependsOn: string[];
}

// === Stage 3: Detailed Analysis ===

export interface DetailedAnalysis {
  modules: ModuleAnalysis[];
}

export interface ModuleAnalysis {
  moduleName: string;
  modulePath: string;
  designPatterns: DesignPattern[];
  keyAbstractions: Abstraction[];
  technicalPrinciples: string[];
  codeHighlights: CodeHighlight[];
}

export interface DesignPattern {
  name: string;
  description: string;
  fileLocations: string[];
}

export interface Abstraction {
  name: string;
  type: 'class' | 'interface' | 'function' | 'module';
  purpose: string;
  signature?: string;
}

export interface CodeHighlight {
  filePath: string;
  startLine: number;
  endLine: number;
  code: string;
  explanation: string;
}

// === Stage 4: Course Plan ===

export interface CoursePlan {
  title: string;
  totalLectures: number;
  lectures: LectureDocument[];
}

export interface LectureDocument {
  index: number;
  title: string;
  type: 'overview' | 'architecture' | 'module-deep-dive';
  targetDurationMinutes: number;
  outline: string[];
  relatedModules: string[];
  prerequisiteLectures: number[];
}

// === Stage 5: Storyboard ===

export interface Storyboard {
  lectureIndex: number;
  lectureTitle: string;
  segments: StoryboardSegment[];
}

export interface StoryboardSegment {
  id: string;
  sequenceIndex: number;
  title: string;
  durationSeconds: number;
  narrationText: string;
  renderType: 'title-card' | 'code-demo' | 'principle-demo';
  renderContent: TitleCardContent | CodeDemoContent | PrincipleDemoContent;
}

export interface TitleCardContent {
  heading: string;
  subtitle?: string;
  bulletPoints?: string[];
}

export interface CodeDemoContent {
  language: string;
  code: string;
  highlightLines?: number[];
  annotations?: CodeAnnotation[];
  revealStrategy: 'all-at-once' | 'line-by-line' | 'block-by-block';
}

export interface CodeAnnotation {
  line: number;
  text: string;
  appearsAtFraction: number;
}

export interface PrincipleDemoContent {
  visualType: 'flow-diagram' | 'layer-diagram' | 'comparison' | 'bullet-reveal';
  elements: DiagramElement[];
  revealOrder: number[];
}

export interface DiagramElement {
  id: number;
  type: 'box' | 'arrow' | 'label' | 'group';
  text: string;
  position?: { x: number; y: number };
  connectsTo?: number[];
}

// === Stage 6: TTS ===

export interface TTSResult {
  segmentId: string;
  audioFilePath: string;
  durationSeconds: number;
}

// === Stage 7: Render ===

export interface RenderInput {
  lectureIndex: number;
  lectureTitle: string;
  segments: ResolvedSegment[];
}

export interface ResolvedSegment extends Omit<StoryboardSegment, 'durationSeconds'> {
  durationSeconds: number;
  audioFilePath: string;
  shikiTokens?: ShikiTokenData;
}

export interface ShikiTokenData {
  lines: ShikiLine[];
  theme: string;
}

export interface ShikiLine {
  tokens: Array<{
    content: string;
    color: string;
    fontStyle?: number;
  }>;
}

// === Pipeline Infrastructure ===

export interface PipelineContext {
  repoUrl: string;
  outputDir: string;
  cacheDir: string;
  repoDir: string;
  videosDir: string;
}

export interface StageResult<T> {
  data: T;
  cached: boolean;
  durationMs: number;
}
