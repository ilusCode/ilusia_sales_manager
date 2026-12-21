/** `npm start`: starts the MongoDB service and the app. */
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { announceApis, apiOptions } from './apis.mjs';
import { loadConfig } from './config.mjs';
import { startServer } from './server.mjs';

// The same port as in `proxy.conf.json`.
const PORT = 4300;

const source = await loadConfig();
if (!process.env.MONGODB_URI) {
  console.error('Falta MONGODB_URI: no está en Infisical ni en el archivo config.env.');
  process.exit(1);
}
console.log(`Configuración tomada de ${source}.`);
announceApis();

await startServer({
  uri: process.env.MONGODB_URI,
  port: PORT,
  backupFolder: resolve(process.env.BACKUP_FOLDER || 'backups/auto'),
  ...apiOptions(),
  // Here the app is served over plain HTTP; the session cookie must still travel.
  secureCookies: false,
});

// The app being built needs neither the database nor the key of the APIs.
const { MONGODB_URI: _, INTERNAL_API_KEY: __, ...env } = process.env;
const app = spawn(
  process.execPath,
  ['node_modules/@angular/cli/bin/ng.js', 'serve', ...process.argv.slice(2)],
  { stdio: 'inherit', env },
);
app.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => app.kill(signal));
