/**
 * The separate APIs this service may use, as `npm start` and `npm run serve` both read them from
 * the settings: what each one says on start, and the options for `startServer`.
 */

/** The options of `startServer` for the APIs that are set, and the key the files and backups APIs need. */
export function apiOptions(env = process.env) {
  return {
    filesApi: env.FILES_API_URL || undefined,
    backupsApi: env.BACKUPS_API_URL || undefined,
    authApi: env.AUTH_API_URL || undefined,
    dataApi: env.DATA_API_URL || undefined,
    internalApiKey: env.INTERNAL_API_KEY || undefined,
  };
}

/** Says which APIs are used, and warns when the files or backups API is set without the key. */
export function announceApis(env = process.env, log = console.log, warn = console.warn) {
  const { filesApi, backupsApi, authApi, dataApi, internalApiKey } = apiOptions(env);
  if (filesApi) log(`Las fotos se guardan con la API de fotos en ${filesApi}.`);
  if (backupsApi) log(`Los respaldos los hace la API de respaldos en ${backupsApi}.`);
  if ((filesApi || backupsApi) && !internalApiKey) {
    warn(
      'Falta INTERNAL_API_KEY: las APIs de fotos y de respaldos rechazarán lo que este servicio les pida.',
    );
  }
  if (authApi) log(`El inicio de sesión lo hace la API de inicio de sesión en ${authApi}.`);
  if (dataApi) log(`Los datos los guarda la API de datos en ${dataApi}.`);
}
