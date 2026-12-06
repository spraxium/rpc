import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execute = promisify(execFile);

export function pnpm(args: Array<string>, cwd: string): Promise<{ stdout: string; stderr: string }> {
  const cli = process.env.npm_execpath;
  if (!cli) throw new Error('Run package tests through pnpm.');

  return /\.[cm]?js$/i.test(cli)
    ? execute(process.execPath, [cli, ...args], { cwd })
    : execute(cli, args, { cwd });
}
