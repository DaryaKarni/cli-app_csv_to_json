import { getCliOption } from "./src/cli.js";

try {
  const options = await getCliOption();
  console.log(options);
} catch (err) {
  console.error(`Error ${err.message}`);
  process.exit(1);
}