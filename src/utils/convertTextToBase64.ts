import { loadEnv } from 'vite';

const env = loadEnv('', process.cwd(), '');
const ENV_BASE64 = env.GLOBAL_CONFIG;

export { ENV_BASE64 };
