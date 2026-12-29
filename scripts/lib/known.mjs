/**
 * The "ratchet": old problems are listed in scripts/known-problems.json, new ones fail.
 *  - A problem that isn't on the list fails the check, so nothing new gets in.
 *  - A listed problem that is gone also fails, so the list can only get shorter.
 */
import { readFileSync } from 'node:fs';

export function finish(name, problems) {
  const known = JSON.parse(readFileSync('scripts/known-problems.json', 'utf8'))[name];
  const found = new Map();
  for (const problem of problems) {
    const id = `${problem.rule} | ${problem.file} | ${problem.what}`;
    // A second copy of a known problem is a new problem, so each one gets a number.
    let copy = 1;
    while (found.has(copy > 1 ? `${id} (${copy})` : id)) copy += 1;
    found.set(copy > 1 ? `${id} (${copy})` : id, problem);
  }
  const fresh = [...found].filter(([id]) => !known.includes(id));
  const fixed = known.filter((id) => !found.has(id));

  for (const [id, { line, fix }] of fresh) console.error(`NEW    ${id}${line ? ` (line ${line})` : ''}\n       ${fix}`);
  for (const id of fixed) console.error(`FIXED  ${id}\n       Well done. Delete this line from scripts/known-problems.json.`);
  if (process.argv.includes('--list')) for (const [id, { fix }] of found) console.log(`${id}\n       ${fix}`);
  if (fresh.length || fixed.length) process.exit(1);
  console.log(`${name} check passed (${known.length} known problems left).`);
}
