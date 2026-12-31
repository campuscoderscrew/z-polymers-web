import { useId, useState } from 'react';
import { Link } from 'react-router';
import { CircleCheck, CircleMinus } from 'lucide-react';
import { data } from '@/lib/specs';
import { cx } from '@/lib/cx';
import { fieldClass } from '@/lib/styles';

type Item = { chemical: string; rating: string; condition: string };

const byChemical = new Map<string, Item[]>();
for (const item of data.chemicalResistance.items) {
  byChemical.set(item.chemical, [...(byChemical.get(item.chemical) ?? []), item]);
}
const items = [...byChemical].sort(([a], [b]) => a.localeCompare(b));

const formulas: Record<string, string> = data.chemicalResistance.formulas;

const contact = (
  <Link to="/contact" className="text-accent underline underline-offset-2 hover:text-link-hover">
    contact page
  </Link>
);

export default function ChemicalLookup() {
  const id = useId();
  const [query, setQuery] = useState('');

  const words = query.normalize('NFKC').toLowerCase().replaceAll('sulph', 'sulf').split(/[\s(),]+/).filter(Boolean);
  const matches = items.filter(([chemical]) => {
    const text = `${chemical} ${formulas[chemical] ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <div className="flex flex-col gap-5 rounded-card border border-border bg-surface p-6 md:p-8">
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-q`} className="font-display font-semibold text-fg-strong">
          Find a chemical by name or formula
        </label>
        <input
          id={`${id}-q`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-controls={`${id}-list`}
          className={fieldClass}
        />
      </div>
      <p role="status" className="type-caption">
        {words.length ? `${matches.length} of ${items.length} chemicals ${matches.length === 1 ? 'matches' : 'match'}.` : `${items.length} chemicals.`}
      </p>
      {matches.length ? (
        <ul id={`${id}-list`} tabIndex={0} aria-label="Chemicals tested" className="flex max-h-112 flex-col overflow-y-auto pr-2">
          {matches.map(([chemical, tests]) => (
            <li key={chemical} className="grid gap-x-6 gap-y-1 border-t border-border py-3 sm:grid-cols-2">
              <span className="font-display font-semibold text-fg-strong">{chemical}</span>
              <ul>
                {tests.map(({ condition, rating }) => {
                  const pass = rating === 'Pass';
                  const Icon = pass ? CircleCheck : CircleMinus;
                  return (
                    <li key={condition} className="flex items-center justify-between gap-4">
                      <span className="type-caption">{condition}</span>
                      <span className={cx('flex items-center gap-1.5 font-display text-sm font-semibold', pass ? 'text-ok' : 'text-fg-muted')}>
                        <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                        {rating}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <p id={`${id}-list`} className="type-body">
          No match for “{query.trim()}”. Ask us about it on the {contact}.
        </p>
      )}
      <p className="type-caption">
        Pass means less than 2% change in weight and dimensions and less than 5% change in mechanical properties, at the
        time and temperature shown. No rating means none was assigned for that condition. All tests follow
        Z-Polymers' internal Tullomer protocol. Long exposure to strong acids, strong bases or halogenated solvents at higher
        temperatures can degrade Tullomer, so test your own conditions.
      </p>
    </div>
  );
}
