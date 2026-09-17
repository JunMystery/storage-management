import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localesDir = path.resolve(__dirname, '../src/i18n/locales');

function extractKeysFromTs(content) {
  const keys = new Set();
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    const match = trimmed.match(/^([a-zA-Z0-9_]+)\s*:/);
    if (match && !['import', 'export', 'const', 'type', 'interface', 'from'].includes(match[1])) {
      keys.add(match[1]);
    }
  }
  return keys;
}

function checkDirectoryParity(enSubdir, viSubdir) {
  const enFiles = fs.readdirSync(enSubdir).filter((f) => f.endsWith('.ts'));
  const viFiles = fs.readdirSync(viSubdir).filter((f) => f.endsWith('.ts'));

  let allMatched = true;
  for (const file of enFiles) {
    if (!viFiles.includes(file)) {
      console.error(`[i18n parity error] Missing locale file in vi: ${file}`);
      allMatched = false;
      continue;
    }
    const enContent = fs.readFileSync(path.join(enSubdir, file), 'utf-8');
    const viContent = fs.readFileSync(path.join(viSubdir, file), 'utf-8');
    const enKeys = extractKeysFromTs(enContent);
    const viKeys = extractKeysFromTs(viContent);

    const missingInVi = [...enKeys].filter((k) => !viKeys.has(k));
    const missingInEn = [...viKeys].filter((k) => !enKeys.has(k));

    if (missingInVi.length > 0) {
      console.error(`[i18n parity error] ${file}: Keys in EN missing in VI:`, missingInVi);
      allMatched = false;
    }
    if (missingInEn.length > 0) {
      console.error(`[i18n parity error] ${file}: Keys in VI missing in EN:`, missingInEn);
      allMatched = false;
    }
    if (missingInVi.length === 0 && missingInEn.length === 0) {
      console.log(`[i18n parity ok] ${file}: ${enKeys.size} keys verified with 100% parity.`);
    }
  }

  return allMatched;
}

const enDir = path.join(localesDir, 'en');
const viDir = path.join(localesDir, 'vi');
const ok = checkDirectoryParity(enDir, viDir);

if (!ok) {
  console.error('\nFAIL: i18n key parity check failed.');
  process.exit(1);
} else {
  console.log('\nSUCCESS: 100% i18n parity across all EN and VI locales.');
  process.exit(0);
}
