// import { generateDeliveryModelsAsync } from '@kontent-ai/model-generator';

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// recursiverly delete all files in the src/models directory going up to 2 levels deep
const deleteFiles = (dir: string) => {
  fs.readdir(dir, (err: any, files: string[]) => {
    if (err) {
      console.error('Error reading directory:', err);
      return;
    }
    files.forEach((file: string) => {
      const filePath = path.join(dir, file);
      fs.stat(filePath, (err: any, stats: any) => {
        if (err) {
          console.error('Error getting file stats:', err);
          return;
        }
        if (stats.isDirectory()) {
          // Recursively delete files in the subdirectory
          deleteFiles(filePath);
          fs.rmdir(filePath, (err: any) => {
            if (err) {
              console.error('Error deleting directory:', err);
            } else {
              console.log('Deleted directory:', filePath);
            }
          });
        } else {
          // Delete the file
          fs.unlink(filePath, (err: any) => {
            if (err) {
              console.error('Error deleting file:', err);
            } else {
              console.log('Deleted file:', filePath);
            }
          });
        }
      });
    });
  });
};

const ensureRequiredDirs = (baseDir: string) => {
  const requiredDirs = ['content-type-snippets', 'content-types', 'system', 'taxonomies'];

  requiredDirs.forEach((subDir) => {
    const fullPath = path.join(baseDir, subDir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};

const runAsync = async () => {
  console.log('Regenerating kontent types on first load');

  // get current directory
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  const dir = path.join(__dirname, 'src', 'models');

  // Delete all files in the src/models directory before generating new ones
  deleteFiles(dir);

  // Ensure required directory structure exists
  ensureRequiredDirs(dir);

  // Manually read and parse the .env file to find PLAIN_ENV_TEXT
  const envFilePath = path.join(process.cwd(), '.env');
  const envFileContent = fs.readFileSync(envFilePath, 'utf8');
  const match = envFileContent.match(/^PLAIN_ENV_TEXT=([\s\S]*?)^SSR/m);

  if (!match || !match[1]) {
    throw new Error('Could not find or parse PLAIN_ENV_TEXT in .env file');
  }
  // const envConfig = JSON.parse(match[1]);

  // Generate the ts models
  // await generateDeliveryModelsAsync({
  //   // required
  //   environmentId: envConfig.PUBLIC_KONTENT_ENVIRONMENT_ID || '',
  //   moduleFileExtension: 'js',
  //   addTimestamp: false,
  //   createFiles: true,
  //   outputDir: '/src/models', // only required when createFiles is true
  // });

  console.log('Regenerating kontent types done!!!!');
};

// Self-invocation async function
(async () => {
  await runAsync();
})().catch((err) => {
  console.error(err);
  throw err;
});
