import { getCliOptions } from "./src/cli.js";
import { detectSeparator } from "./src/detectSeparator.js";

try {
  const options = await getCliOptions();
  console.log(options);
  const separator = options.separator ?? await detectSeparator(options.sourcePath);
  console.log(separator);
} catch (err) {
  console.error(`Error ${err.message}`);
  process.exit(1);
}

