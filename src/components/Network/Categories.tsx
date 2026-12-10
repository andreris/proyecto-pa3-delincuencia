import { Backpack, Swords, UserRound, Crosshair, CarFront, Flame, CircleAlert } from 'lucide-react';
import { COMMUNITY_CATEGORIES, type CommunityCategory } from '../../../server/src/community';
import type { IncidentCategory } from '../../types';

const categories = {
  robo: { label: 'Robo', icon: Backpack, color: '#0077B6' },
  asalto: { label: 'Asalto', icon: Swords, color: '#9F1239' },
  acoso: { label: 'Acoso', icon: UserRound, color: '#6D28D9' },
  arma: { label: 'Arma', icon: Crosshair, color: '#374151' },
  accidente: { label: 'Accidente', icon: CarFront, color: '#A35308' },
  incendio: { label: 'Incendio', icon: Flame, color: '#C2410C' }
};

export function categoryInfo(category: IncidentCategory) {
  if (category === 'hurto_menor') return categories.robo;
  return Object.hasOwn(categories, category)
    ? categories[category as CommunityCategory]
    : { label: category.replaceAll('_', ' '), icon: CircleAlert, color: '#475569' };
}

export function matchesCategories(category: IncidentCategory, selected: readonly CommunityCategory[]) {
  return !selected.length || selected.includes(category === 'hurto_menor' ? 'robo' : category as CommunityCategory);
}

export function CategoryBadge({ category }: { category: IncidentCategory }) {
  const { label, color, icon: Icon } = categoryInfo(category);
  return <span className="inline-flex items-center gap-1 text-xs font-bold capitalize" style={{ color }}><Icon size={16} aria-hidden />{label}</span>;
}

export function CategoryFilters({ selected, onChange, scroll = false }: {
  selected: CommunityCategory[];
  scroll?: boolean;
  onChange: (selected: CommunityCategory[]) => void;
}) {
  return <div role="group" aria-label="Categorías de incidentes" className={scroll ? "flex gap-2 overflow-x-auto overscroll-x-contain px-3 pb-2" : "flex flex-wrap gap-2"}>
    <button type="button" aria-pressed={!selected.length} onClick={() => onChange([])}
      className="min-h-11 shrink-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold aria-pressed:border-[#0077B6] aria-pressed:bg-[#CAF0F8]">Todos</button>
    {COMMUNITY_CATEGORIES.map(category => <button key={category} type="button" aria-pressed={selected.includes(category)}
      onClick={() => onChange(selected.includes(category) ? selected.filter(value => value !== category) : [...selected, category])}
      className="min-h-11 shrink-0 rounded-xl border border-slate-200 bg-white px-3 aria-pressed:border-[#0077B6] aria-pressed:bg-[#CAF0F8]">
      <CategoryBadge category={category} />
    </button>)}
  </div>;
}
