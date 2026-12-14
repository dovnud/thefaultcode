// "Parts that fix this code" on the 20 code pages the site's own guides cite most.
// Ranked from the homepage "questions homeowners ask most" guides, the other symptom
// guides, title mentions, and the homepage search hints. Position in each guide's
// `codes` list counts more than a late mention. The list is frozen so a later guide
// edit does not move the block onto a different page.
//
// A row is shown only when this code's parts array already records it and the page
// text (taken from the linked manufacturer document) names it. Amazon hrefs come
// only from affiliates.amazon.url, which uses thefaultcode-20. A part with no
// mapping, including limit switches, rollout switches and gas valves, is listed
// with no buy link. An empty parts array stays an empty block.
import { affiliates, AMAZON_TAG } from '../config/affiliates';
import { codePath, type CodeData } from '../config/categories';
import { partsForCode } from './partFinder';

export const COMMON_CODE_PATHS = [
  '/goodman/ee3/',
  '/carrier/33/',
  '/washers/lg/oe/',
  '/york/7-red-flashes/',
  '/washers/lg/sud/',
  '/washers/samsung/sud/',
  '/ac/carrier/32/',
  '/washers/whirlpool/sud/',
  '/ac/carrier/83/',
  '/goodman/ee2/',
  '/ac/carrier/31/',
  '/ac/goodman/01-l1/',
  '/dishwashers/bosch/e24/',
  '/bryant/14/',
  '/trane/e04/',
  '/dishwashers/bosch/e25/',
  '/washers/samsung/5c/',
  '/amana/ee0/',
  '/washers/whirlpool/f9e1/',
  '/ac/carrier/84/',
] as const;

const COMMON = new Set<string>(COMMON_CODE_PATHS);

/** Keys the part finder does not score, matched against the code's own sentences. */
const EXTRA: Record<string, RegExp> = {
  'he-detergent': /\bdetergent\b/i,
  'steel-wool': /steel wool/i,
  'washer-cleaner': /tub clean|washer cleaner|affresh/i,
  'dishwasher-detergent': /\bdetergent\b/i,
  'dishwasher-descaler': /descal|limescale|\bscale\b/i,
  'dishwasher-salt': /\bsalt\b/i,
  thermostat: /\bthermostat\b/i,
};

export type FixPart = { name: string; href: string };

function amazonHref(partKey: string): string {
  const href = affiliates.amazon.url(partKey);
  if (!href || !href.includes(`tag=${AMAZON_TAG}`)) return '';
  if (/[?&]tag=(?!thefaultcode-20(?:&|$))/.test(href)) return '';
  return href;
}

function namedExtra(partKey: string, e: CodeData): boolean {
  const re = EXTRA[partKey];
  if (!re) return false;
  const lines = [e.meaning, ...(e.causes ?? []), ...(e.diySteps ?? [])];
  return lines.some(line => line && re.test(line));
}

/** Parts for the money block, or null when this code is not one of the 20. */
export function partsThatFix(e: CodeData): FixPart[] | null {
  if (!COMMON.has(codePath(e))) return null;
  if (e.example || !e.sourceManualUrl) return [];
  const sourced = new Set(partsForCode(e).map(hit => hit.part.partKey));
  const out: FixPart[] = [];
  const seen = new Set<string>();
  for (const row of e.parts ?? []) {
    if (!row?.partKey || seen.has(row.partKey)) continue;
    if (!sourced.has(row.partKey) && !namedExtra(row.partKey, e)) continue;
    seen.add(row.partKey);
    out.push({ name: row.name, href: amazonHref(row.partKey) });
  }
  return out;
}
