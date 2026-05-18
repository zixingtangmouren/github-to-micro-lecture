const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

type LogLevel = 'info' | 'success' | 'warn' | 'error' | 'stage';

export function log(level: LogLevel, message: string) {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  const prefix = `${COLORS.dim}[${timestamp}]${COLORS.reset}`;

  switch (level) {
    case 'info':
      console.log(`${prefix} ${message}`);
      break;
    case 'success':
      console.log(`${prefix} ${COLORS.green}✓${COLORS.reset} ${message}`);
      break;
    case 'warn':
      console.log(`${prefix} ${COLORS.yellow}⚠${COLORS.reset} ${message}`);
      break;
    case 'error':
      console.error(`${prefix} ${COLORS.red}✗${COLORS.reset} ${message}`);
      break;
    case 'stage':
      console.log(`\n${prefix} ${COLORS.cyan}▶${COLORS.reset} ${COLORS.blue}${message}${COLORS.reset}`);
      break;
  }
}
