import { resolve } from 'node:path';
import { homedir } from 'node:os';

/** Resolve DSH home the same way the official plugins do. */
export function resolveDshHome(config = {}) {
  return resolve(
    config.dshHome
      ?? process.env.DSH_HOME
      ?? resolve(homedir(), '.dsh'),
  );
}

/** Resolve this plugin's data directory. */
export function resolveDataDir(config = {}) {
  if (typeof config.dataDir === 'string' && config.dataDir.trim()) {
    return resolve(config.dataDir.trim());
  }
  return resolve(resolveDshHome(config), 'integrations', 'ai-intel');
}
