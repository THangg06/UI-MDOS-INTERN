// Lists t("...") keys in src that have no Vietnamese entry. Usage: npx tsx scripts/missing-keys.ts [out.json]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { exportedForCheck } from '../src/features/quality/i18n';

const keys = new Set<string>();
const walk = (d: string) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.tsx') && !p.endsWith('i18n.tsx')) {
      const s = readFileSync(p, 'utf8');
      for (const m of s.matchAll(/\bt\("((?:[^"\\\n]|\\.)*)"\)/g)) keys.add(JSON.parse(`"${m[1]}"`));
      for (const m of s.matchAll(/\bt\('((?:[^'\\\n]|\\.)*)'\)/g)) keys.add(m[1].replace(/\\'/g, "'"));
    }
  }
};
walk('src');
const miss = [...keys].filter((k) => !(k in exportedForCheck.VI) && /[A-Za-z]{2}/.test(k) && !/^[a-z0-9_]+$/.test(k)).sort();
console.log(keys.size, 'keys,', miss.length, 'missing');
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(miss, null, 0));
