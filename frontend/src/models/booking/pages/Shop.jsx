import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ErrorState from '../../../components/shared/ErrorState';
import Skeleton from '../../../components/shared/Skeleton';
import ActiveFilterChips from '../components/filters/ActiveFilterChips';
import FilterPanel from '../components/filters/FilterPanel';
import Pagination from '../components/Pagination';
import ProductCard from '../components/ProductCard';
import Select from '../components/Select';
import useProdsSearch from '../hooks/useProdsSearch';

const PAGE_SIZE = 6;

function getFiltersFromSearchParams(searchParams) {
  const getPrice = (key) => {
    const value = searchParams.get(key);
    if (value === null || value.trim() === '') return null;
    const price = Number(value);
    return Number.isFinite(price) ? price : null;
  };
  const legacyLocation = searchParams.get('location') || '';
  const [legacyCity, ...legacyCountry] = legacyLocation.split(',').map((part) => part.trim());

  return {
    search: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    country: searchParams.get('country') || legacyCountry.join(', '),
    city: searchParams.get('city') || legacyCity || '',
    host: searchParams.get('host') || '',
    priceMin: getPrice('priceMin'),
    priceMax: getPrice('priceMax'),
    sort: searchParams.get('sort') || 'recommended'
  };
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialFilters] = useState(() => getFiltersFromSearchParams(searchParams));
  const {
    products,
    filters,
    categories,
    countries,
    cities,
    hosts,
    priceBounds,
    updateFilter,
    updateFilters,
    loading,
    error
  } = useProdsSearch(initialFilters);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('cards');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const syncingFromUrl = useRef(false);

  useEffect(() => {
    setPage(1);
  }, [filters.search, filters.category, filters.country, filters.city, filters.host, filters.priceMin, filters.priceMax, filters.sort]);

  useEffect(() => {
    syncingFromUrl.current = true;
    updateFilters(getFiltersFromSearchParams(searchParams));
  }, [searchParams, updateFilters]);

  useEffect(() => {
    if (syncingFromUrl.current) {
      syncingFromUrl.current = false;
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    ['q', 'category', 'location', 'country', 'city', 'host', 'priceMin', 'priceMax', 'sort']
      .forEach((key) => nextParams.delete(key));

    const filtersToParams = [
      ['q', filters.search],
      ['category', filters.category],
      ['country', filters.country],
      ['city', filters.city],
      ['host', filters.host],
      ['priceMin', filters.priceMin],
      ['priceMax', filters.priceMax],
      ['sort', filters.sort === 'recommended' ? '' : filters.sort]
    ];
    filtersToParams.forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        nextParams.set(key, String(value));
      }
    });

    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [filters, searchParams, setSearchParams]);

  const pageCount = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const visibleProducts = useMemo(
    () => products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [page, products]
  );
  const activeFiltersCount = [
    Boolean(filters.search.trim()),
    Boolean(filters.category),
    Boolean(filters.country || filters.city),
    Boolean(filters.host),
    filters.priceMin !== null || filters.priceMax !== null
  ].filter(Boolean).length;

  function clearFilters() {
    updateFilters({
      search: '',
      category: '',
      country: '',
      city: '',
      host: '',
      priceMin: null,
      priceMax: null,
      sort: 'recommended'
    });
  }

  return (
    <section className="booking-page">
      <header className="booking-page-heading">
        <p className="eyebrow">DESCUBRE TU PRÓXIMA ESTANCIA</p>
        <h1>Explora alojamientos</h1>
        <p>Filtra el catálogo y encuentra el lugar perfecto para tu viaje.</p>
      </header>

      <div className="bqf-layout">
        <button
          className="bqf-filter-toggle"
          type="button"
          aria-expanded={mobileFiltersOpen}
          aria-controls="booking-filter-panel"
          onClick={() => setMobileFiltersOpen((isOpen) => !isOpen)}
        >
          Filtros ({activeFiltersCount})
        </button>
        <FilterPanel
          id="booking-filter-panel"
          isOpen={mobileFiltersOpen}
          filters={filters}
          categories={categories}
          countries={countries}
          cities={cities}
          hosts={hosts}
          priceBounds={priceBounds}
          activeFiltersCount={activeFiltersCount}
          onFilterChange={updateFilter}
          onFiltersChange={updateFilters}
          onClear={clearFilters}
        />

        <div className="booking-catalog">
          {error && <ErrorState message={error} />}
          {loading ? <Skeleton rows={4} /> : error ? null : (
            <>
              <div className="bqf-catalog-toolbar">
                <p className="booking-results-count">
                  {products.length} {products.length === 1 ? 'alojamiento' : 'alojamientos'}
                </p>
                <div className="bqf-results-controls">
                  <div className="bqf-sort">
                    <Select
                      name="booking-sort"
                      label="Ordenar por"
                      value={filters.sort}
                      onChange={(value) => updateFilter('sort', value)}
                      options={[
                        { value: 'recommended', label: 'Recomendados' },
                        { value: 'price-asc', label: 'Precio: menor a mayor' },
                        { value: 'price-desc', label: 'Precio: mayor a menor' },
                        { value: 'title', label: 'Nombre' }
                      ]}
                    />
                  </div>
                  <div className="booking-view-switch" role="group" aria-label="Cambiar vista de alojamientos">
                    <button
                      type="button"
                      className={viewMode === 'cards' ? 'is-selected' : ''}
                      aria-pressed={viewMode === 'cards'}
                      onClick={() => setViewMode('cards')}
                    >
                      Tarjetas
                    </button>
                    <button
                      type="button"
                      className={viewMode === 'list' ? 'is-selected' : ''}
                      aria-pressed={viewMode === 'list'}
                      onClick={() => setViewMode('list')}
                    >
                      Lista
                    </button>
                  </div>
                </div>
              </div>

              <ActiveFilterChips
                filters={filters}
                priceBounds={priceBounds}
                onFilterChange={updateFilter}
                onFiltersChange={updateFilters}
              />

              {products.length === 0 ? (
                <div className="bqf-empty-state">
                  <p className="booking-empty">No encontramos alojamientos con esos filtros. Prueba otra búsqueda.</p>
                  <button className="bqf-clear-results" type="button" onClick={clearFilters}>
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                <>
                  <div className={`booking-product-grid${viewMode === 'list' ? ' is-list' : ''}`}>
                    {visibleProducts.map((product) => <ProductCard key={product._id} product={product} />)}
                  </div>
                  <Pagination page={page} pageCount={pageCount} onChange={setPage} />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
