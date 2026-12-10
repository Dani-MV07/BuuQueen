import './filters.css';

export default function ActiveFilterChips({
  filters,
  priceBounds,
  onFilterChange,
  onFiltersChange
}) {
  const chips = [];

  if (filters.search.trim()) {
    chips.push({
      key: 'search',
      label: `Búsqueda: ${filters.search.trim()}`,
      remove: () => onFilterChange('search', '')
    });
  }
  if (filters.category) {
    chips.push({
      key: 'category',
      label: `Categoría: ${filters.category}`,
      remove: () => onFilterChange('category', '')
    });
  }
  if (filters.country || filters.city) {
    chips.push({
      key: 'location',
      label: `Ubicación: ${[filters.city, filters.country].filter(Boolean).join(', ')}`,
      remove: () => onFiltersChange({ country: '', city: '' })
    });
  }
  if (filters.host) {
    chips.push({
      key: 'host',
      label: `Anfitrión: ${filters.host}`,
      remove: () => onFilterChange('host', '')
    });
  }
  if (filters.priceMin !== null || filters.priceMax !== null) {
    chips.push({
      key: 'price',
      label: `Precio: ${filters.priceMin ?? priceBounds.min} € – ${filters.priceMax ?? priceBounds.max} €`,
      remove: () => onFiltersChange({ priceMin: null, priceMax: null })
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="bqf-active-filters" aria-label="Filtros activos">
      {chips.map((chip) => (
        <button
          className="bqf-chip"
          key={chip.key}
          type="button"
          onClick={chip.remove}
          aria-label={`Quitar filtro. ${chip.label}`}
        >
          <span>{chip.label}</span>
          <span aria-hidden="true">×</span>
        </button>
      ))}
    </div>
  );
}
