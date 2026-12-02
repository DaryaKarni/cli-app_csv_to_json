import { Command } from 'commander';
import path from 'node:path';
import { access, constants, stat } from 'node:fs/promises';

function validateExtensions(sourcePath, resultPath, expectedSourceExt, expectedResultExt) {
  const sourceExt = path.extname(sourcePath).toLowerCase();
  const resultExt = path.extname(resultPath).toLowerCase();
  if (sourceExt !== expectedSourceExt || resultExt !== expectedResultExt) {
    throw new Error(
      `Invalid file extensions: source must be ${expectedSourceExt} and result must be ${expectedResultExt}`
    );
  }
}
async function validateSourceFile(sourcePath) {
  try {
    await access(sourcePath, constants.R_OK);
    const fileStats = await stat(sourcePath);

    if (!fileStats.isFile()) {
      throw new Error(`Source path is not a file: ${sourcePath}`);
    }

    if (fileStats.size === 0) {
      throw new Error(`Source file is empty: ${sourcePath}`);
    }

  } catch (err) {
    if(err.code === 'ENOENT') {
      throw new Error(`Source file not found ${sourcePath}`);
    }
    if(err.code === 'EACCES') {
      throw new Error(`No rights to read file ${sourcePath}`);
    }
    throw err;
  }
}

async function validateResultDirectory(resultPath) {
  const resultDir = path.dirname(resultPath);
  try {
    await access(resultDir, constants.W_OK);
  } catch (err) {
    if(err.code === 'ENOENT') {
      throw new Error(`Result directory not found ${resultDir}`);
    }
    if(err.code === 'EACCES') {
      throw new Error(`No rights to write into directory ${resultDir}`);
    }
    throw err;
  }
}
export async function getCliOptions({
  sourceExt = '.csv',
  resultExt = '.json',
} = {}){
  const program = new Command();

  program
      .name('csv2json')
      .description('cli-app for converting csv files to json')
      .version('1.0.0')
      .requiredOption('--sourceFile <path>', 'path to source file')
      .requiredOption('--resultFile <path>', 'path to result file')
      .option('--separator <string>', 'csv separator');

  program.parse();
  const options = program.opts();

  const sourcePath = path.resolve(options.sourceFile);
  const resultPath = path.resolve(options.resultFile);

  validateExtensions(sourcePath, resultPath, sourceExt, resultExt);

  if (options.separator === '') {
    throw new Error ('Separator cannot be empty string');
  }

  await validateSourceFile(sourcePath);
  await validateResultDirectory(resultPath);
  
  return {
    sourcePath,
    resultPath,
    separator: options.separator
  };
}
