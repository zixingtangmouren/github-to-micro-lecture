import { parseArgs } from 'node:util';
import { runPipeline } from './pipeline/index.js';
import { log } from './utils/logger.js';

const { values } = parseArgs({
  options: {
    url: { type: 'string', short: 'u' },
    output: { type: 'string', short: 'o', default: './output' },
    'start-from': { type: 'string', default: '1' },
    'dry-run': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
  strict: true,
});

if (values.help || !values.url) {
  console.log(`
github-to-micro-lecture — GitHub 仓库 → 技术讲解视频

用法:
  npx tsx src/cli.ts -u <github-url> [选项]

选项:
  -u, --url         GitHub 仓库地址 (必填)
  -o, --output      输出目录 (默认: ./output)
  --start-from      从第 N 阶段开始 (1-7, 默认: 1)
  --dry-run         只生成文档和脚本，不渲染视频
  -h, --help        显示帮助

示例:
  npx tsx src/cli.ts -u https://github.com/sindresorhus/is
  npx tsx src/cli.ts -u https://github.com/expressjs/express --dry-run
  npx tsx src/cli.ts -u https://github.com/denoland/deno -o ./my-output
`);
  process.exit(values.help ? 0 : 1);
}

runPipeline({
  repoUrl: values.url,
  outputDir: values.output!,
  startFrom: parseInt(values['start-from']!, 10),
  dryRun: values['dry-run']!,
}).catch((err) => {
  log('error', `Pipeline 失败: ${err.message}`);
  console.error(err);
  process.exit(1);
});
