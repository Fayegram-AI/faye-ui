/** Build a local archive that can be installed into a consumer project. */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { packDistribution } from './distribution.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = fileURLToPath(new URL('../dist/', import.meta.url));
await mkdir(destination, { recursive: true });
const [result] = await packDistribution(root, destination);
console.log(`dist/${result.filename}`);
