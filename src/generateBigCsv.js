import { once } from 'node:events';
import { createWriteStream} from 'node:fs';
import { readFile, stat } from 'node:fs/promises';

const TARGET_SIZE_BYTES = 10 * 1024 * 1024 * 1024;
const CHUNK_SIZE_BYTES = 1024 * 1024;
const MOCK_PATH = './data/mock.csv';
const OUTPUT_PATH = './data/big.csv';

async function generateBigCsv(mockPath, outputPath, targetSizeBytes) {
  const content = await readFile(mockPath, 'utf8');
  const lines = content
  .split(/\r?\n/)
  .filter((line) => line.trim() !== '');

  if (lines.length < 2) {
    throw new Error('Mock CSV must contain a header and at least one data row');
  }

  const headerLine = lines[0];
  const bodyChunk = `${lines.slice(1).join('\n')}\n`;

  const repeats = Math.max(1, Math.floor(CHUNK_SIZE_BYTES / Buffer.byteLength(bodyChunk, 'utf8')));
  const chunkBuffer = Buffer.from(bodyChunk.repeat(repeats), 'utf8');
  const headerBuffer = Buffer.from(`${headerLine}\n`, 'utf8');

  const writeStream = createWriteStream(outputPath);
  
  writeStream.write(headerBuffer);
  let writtenBytes = headerBuffer.length;

  while(writtenBytes < targetSizeBytes){
    const canContinue = writeStream.write(chunkBuffer);
    writtenBytes += chunkBuffer.length;
    if(!canContinue){
      await once(writeStream, 'drain');
    }
  }
  writeStream.end();
  await once(writeStream, 'finish');

  const { size } = await stat(outputPath);
  const sizeInMb = (size / (1024 * 1024)).toFixed(2);
  console.log(`Generated ${outputPath} ${sizeInMb} MB`);
}

try {
  await generateBigCsv(MOCK_PATH, OUTPUT_PATH, TARGET_SIZE_BYTES);
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}