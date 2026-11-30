import { Command } from 'commander';
import path from 'node:path';
import { access, constants } from 'node:fs/promises';

export async function getCliOption(){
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

  if(path.extname(sourcePath).toLowerCase() !== '.csv' 
  || path.extname(resultPath).toLowerCase() !== '.json') {
    throw new Error('Wrong extentions must be csv/json');
  }

  if (options.separator === '') {
    throw new Error ('Separator cannot be empty string');
  }

  try {
    await access(sourcePath, constants.R_OK);
  } catch (err) {
    if(err.code === 'ENOENT') {
      throw new Error(`Source file not found ${sourcePath}`);
    }
    if(err.code === 'EACCES') {
      throw new Error(`No rights to read file ${sourcePath}`);
    }
    throw err;
  }

  const resultDir = path.dirname(resultPath);

  try {
    await access(resultDir, constants.W_OK);
  } catch (err) {
    if(err.code === 'ENOENT') {
      throw new Error(`Result directory not found ${resultDir}`);
    }
    if(err.code === 'EACCES') {
      throw new Error(`No rights to write into file ${resultDir}`);
    }
    throw err;
  }
  return {
    sourcePath,
    resultPath,
    separator: options.separator
  };
}
