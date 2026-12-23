// npm test: monta as duas versões (publicada e sem número confirmado) ao mesmo tempo e roda os testes de regras e de HTML.
import { spawn } from 'node:child_process';
const node = (args, env = {}) => new Promise(ok => spawn(process.execPath, args, { stdio: 'inherit', env: { ...process.env, ...env } }).on('close', ok));
const montagens = await Promise.all([node(['scripts/build.mjs']), node(['scripts/build.mjs'], { TESTE: '1' })]);
if (montagens.some(Boolean)) process.exit(1);
process.exit(await node(['--test', 'tests/logic.test.mjs', 'tests/contato.test.mjs', 'tests/pendencias.test.mjs', 'tests/medir.test.mjs', 'tests/site.test.mjs', 'tests/hero.test.mjs']));
