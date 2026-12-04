import { createReadStream, createWriteStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { getCliOptions } from './src/cli.js';
import { jsonToCsvStream } from './src/jsonToCsvStream.js';
import { uploadToDrive } from './src/driveUploader.js';
import 'dotenv/config' 

let options;

try {
  options = await getCliOptions({ sourceExt: '.json', resultExt: '.csv' });
  const separator = options.separator ?? ',';

  await pipeline(
    createReadStream(options.sourcePath),
    jsonToCsvStream(separator),
    createWriteStream(options.resultPath)
  );

  console.log(
    `Converting from JSON file ${path.basename(options.sourcePath)} to CSV file ${path.basename(options.resultPath)} succeeded`
  );

  const uploadedFile = await uploadToDrive(options.resultPath);
  console.log(uploadedFile.webViewLink);
} catch (err) {
  if (options?.resultPath) {
    await unlink(options.resultPath).catch(() => {});
  }
  console.error(`Error: ${err.message}`);
  process.exit(1);
}