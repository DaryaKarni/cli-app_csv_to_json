import { createReadStream, createWriteStream } from "node:fs";
import { csvToJsonStream } from './src/csvToJsonStream.js'
import { getCliOptions } from "./src/cli.js";
import { detectSeparator } from "./src/detectSeparator.js";
import { pipeline } from 'node:stream/promises';
try {
  const options = await getCliOptions();
  console.log(options);
  const separator = options.separator ?? await detectSeparator(options.sourcePath);
  console.log(separator);

  await pipeline(
    createReadStream(options.sourcePath),
    csvToJsonStream(separator),
    createWriteStream(options.resultPath)
  );
  
} catch (err) {

  console.error(`Error ${err.message}`);
  process.exit(1);
}

