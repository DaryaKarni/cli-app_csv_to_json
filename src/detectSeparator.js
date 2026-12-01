import { createReadStream } from 'node:fs';

const CANDIDATES = [',', ';', '\t', '|', ' '];

export async function detectSeparator(filePath) {
  const stream = createReadStream(filePath, {
    encoding: 'utf8',
    highWaterMark: 4096,
  });

  let buffer = '';

  for await (const chunk of stream) {
    buffer += chunk;
    if (chunk.includes('\n')) { 
      break;
    }
  }

  const firstLine = buffer.split(/\r?\n/)[0].trim();

  if (!firstLine) {
    throw new Error('Source CSV file is empty');
  }

  const counts = CANDIDATES.map((sep) => firstLine.split(sep).length - 1);
  const maxCount = Math.max(...counts);

  if (maxCount === 0) {
    throw new Error('Could not detect CSV separator automatically');
  }

  return CANDIDATES[counts.indexOf(maxCount)];
}