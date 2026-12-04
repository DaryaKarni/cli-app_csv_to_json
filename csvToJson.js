import { createReadStream, createWriteStream } from "node:fs";
import { csvToJsonStream } from './src/csvToJsonStream.js'
import { getCliOptions } from "./src/cli.js";
import { detectSeparator } from "./src/detectSeparator.js";
import { uploadToDrive } from "./src/driveUploader.js";
import { pipeline } from 'node:stream/promises';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import 'dotenv/config' 

let options;

try {
  options = await getCliOptions();
  console.log(options);
  const separator = options.separator ?? await detectSeparator(options.sourcePath);
  console.log(separator);

  await pipeline(
    createReadStream(options.sourcePath),
    csvToJsonStream(separator),
    createWriteStream(options.resultPath)
  );

  console.log(`Converting from CSV file ${path.basename(options.sourcePath)} to JSON file ${path.basename(options.resultPath)} succeeded`);

  const uploadedFile = await uploadToDrive(options.resultPath);
  console.log(uploadedFile.webViewLink);
} catch (err) {
  if (options?.resultPath) {
    await unlink(options.resultPath).catch(() => {});
  }
  console.error(`Error ${err.message}`);
  process.exit(1);
}

