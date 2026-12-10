import Select from '../Select';
import FilterSection from './FilterSection';
import PriceRangeFilter from './PriceRangeFilter';
import './filters.css';

function priceLabel(value) {
  return `${value} €`;
}

export default function FilterPanel({
  id,
  isOpen,
  filters,
  categories,
  countries,
  cities,
  hosts,
  priceBounds,
  activeFiltersCount,
  onFilterChange,
  onFiltersChange,
  onClear
}) {
  const priceValue = filters.priceMin !== null || filters.priceMax !== null
    ? `${priceLabel(filters.priceMin ?? priceBounds.min)} – ${priceLabel(filters.priceMax ?? priceBounds.max)}`
    : '';

  return (
    <aside
      id={id}
      className={`bqf-panel${isOpen ? ' is-open' : ''}`}
      aria-label="Filtros de alojamientos"
    >
      <div className="bqf-panel-header">
        <h2>Filtros <span aria-label={`${activeFiltersCount} filtros activos`}>{activeFiltersCount}</span></h2>
        <button className="bqf-clear-button" type="button" onClick={onClear}>
          Limpiar
        </button>
      </div>

      <label className="bqf-search">
        <span className="bqf-visually-hidden">Buscar destino o alojamiento</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onFilterChange('search', event.target.value)}
          placeholder="Destino o alojamiento"
        />
        <svg className="bqf-search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </label>

      <FilterSection title="Precio por noche" value={priceValue} defaultOpen className="bqf-price-section">
        <PriceRangeFilter
          bounds={priceBounds}
          priceMin={filters.priceMin}
          priceMax={filters.priceMax}
          onChangeMin={(value) => onFilterChange('priceMin', value)}
          onChangeMax={(value) => onFilterChange('priceMax', value)}
        />
      </FilterSection>

      <FilterSection title="Categoría" value={filters.category || 'Todas'} defaultOpen>
        <Select
          name="booking-category"
          label="Seleccionar categoría"
          value={filters.category}
          onChange={(value) => onFilterChange('category', value)}
          options={[
            { value: '', label: 'Todas las categorías' },
            ...categories.map((category) => ({ value: category, label: category }))
          ]}
        />
      </FilterSection>

      <FilterSection title="Ubicación" value={filters.city || filters.country || 'Todas'}>
        <div className="bqf-location-fields">
          <Select
            name="booking-country"
            label="País"
            value={filters.country}
            onChange={(value) => onFiltersChange({ country: value, city: '' })}
            options={[
              { value: '', label: 'Todos los países' },
              ...countries.map((country) => ({ value: country, label: country }))
            ]}
          />
          <Select
            name="booking-city"
            label="Ciudad"
            value={filters.city}
            disabled={!filters.country}
            onChange={(value) => onFilterChange('city', value)}
            options={[
              { value: '', label: filters.country ? 'Todas las ciudades' : 'Elige un país primero' },
              ...cities.map((city) => ({ value: city, label: city }))
            ]}
          />
        </div>
      </FilterSection>

      <FilterSection title="Anfitrión" value={filters.host || 'Todos'}>
        <Select
          name="booking-host"
          label="Seleccionar anfitrión"
          value={filters.host}
          onChange={(value) => onFilterChange('host', value)}
          options={[
            { value: '', label: 'Todos los anfitriones' },
            ...hosts.map((host) => ({ value: host, label: host }))
          ]}
        />
      </FilterSection>
    </aside>
  );
}
