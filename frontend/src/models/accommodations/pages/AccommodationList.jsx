import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import ErrorState from '../../../components/shared/ErrorState';
import Skeleton from '../../../components/shared/Skeleton';
import Select from '../../booking/components/Select';
import useFilters from '../../booking/hooks/useFilters';
import { useAccommodations } from '../hooks/useAccommodations';
import { confirmAction } from '../../../utils/SweetAlert';

const statusOptions = new Map([
  ['scheduled', 'Programado'],
  ['active', 'En curso'],
  ['completed', 'Completado'],
  ['cancelled', 'Cancelado'],
  ['published', 'Publicado']
]);

function getStatusLabel(status) {
  return statusOptions.get(status) || status || 'Sin estado';
}

function formatCreatedDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date);
}

function getDateKey(value) {
  if (value === null || value === undefined || value === '') return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function AccommodationList() {
  const {
    accommodations,
    deletedAccommodations,
    loading,
    error,
    deletedError,
    loadAccommodations,
    setAccommodationActive,
    setAccommodationStatus,
    removeAccommodation,
    restoreAccommodation
  } = useAccommodations();
  const {
    filters,
    categories,
    countries,
    cities,
    hosts,
    priceBounds,
    filteredProducts: filteredAccommodations,
    updateFilter,
    updateFilters
  } = useFilters(accommodations, {}, { includeUnavailable: true });
  const [actionError, setActionError] = useState('');
  const [pendingActions, setPendingActions] = useState({});
  const [priceInputs, setPriceInputs] = useState({ min: '', max: '' });
  const [viewMode, setViewMode] = useState('list');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    setPriceInputs({
      min: String(filters.priceMin ?? priceBounds.min),
      max: String(filters.priceMax ?? priceBounds.max)
    });
  }, [filters.priceMin, filters.priceMax, priceBounds.min, priceBounds.max]);

  const activeFiltersCount = [
    filters.search,
    filters.category,
    filters.country || filters.city,
    filters.host,
    filters.priceMin !== null,
    filters.priceMax !== null,
    filters.sort !== 'recommended'
  ].filter(Boolean).length;
  const minPriceText = priceInputs.min || String(priceBounds.min);
  const maxPriceText = priceInputs.max || String(priceBounds.max);
  const monthLabel = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric'
  }).format(calendarMonth);
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const daysFromMonday = (firstOfMonth.getDay() + 6) % 7;
    const firstVisibleDay = new Date(year, month, 1 - daysFromMonday);
    const todayKey = getDateKey(new Date());

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(firstVisibleDay);
      date.setDate(firstVisibleDay.getDate() + index);
      const dateKey = getDateKey(date);

      return {
        date,
        dateKey,
        isCurrentMonth: date.getMonth() === month,
        isToday: dateKey === todayKey,
        accommodations: filteredAccommodations.filter(
          (accommodation) => getDateKey(accommodation.createdAt) === dateKey
        )
      };
    });
  }, [calendarMonth, filteredAccommodations]);

  function commitPriceInput(bound) {
    const rawValue = priceInputs[bound];
    if (rawValue === '') {
      updateFilter(bound === 'min' ? 'priceMin' : 'priceMax', null);
      return;
    }

    const value = Number(rawValue);
    if (!Number.isFinite(value)) return;

    const boundedValue = Math.max(priceBounds.min, Math.min(value, priceBounds.max));
    if (bound === 'min') {
      updateFilter('priceMin', Math.min(boundedValue, filters.priceMax ?? priceBounds.max));
      return;
    }
    updateFilter('priceMax', Math.max(boundedValue, filters.priceMin ?? priceBounds.min));
  }

  function setPending(id, action, pending) {
    setPendingActions((current) => ({ ...current, [`${id}:${action}`]: pending }));
  }

  async function toggleActive(accommodation) {
    setActionError('');
    setPending(accommodation._id, 'active', true);
    try {
      await setAccommodationActive(accommodation._id, !accommodation.isActive);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setPending(accommodation._id, 'active', false);
    }
  }

  async function changeStatus(accommodation) {
    const options = new Map(statusOptions);
    if (accommodation.status && !options.has(accommodation.status)) {
      options.set(accommodation.status, `Mantener estado actual: ${accommodation.status}`);
    }

    const result = await Swal.fire({
      title: 'Cambiar estado del alojamiento',
      input: 'select',
      inputOptions: Object.fromEntries(options),
      inputValue: accommodation.status || 'scheduled',
      inputPlaceholder: 'Selecciona un estado',
      showCancelButton: true,
      confirmButtonText: 'Guardar estado',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#003b95',
      inputValidator: (value) => value ? undefined : 'Selecciona un estado.'
    });

    if (!result.isConfirmed || result.value === accommodation.status) return;

    setActionError('');
    setPending(accommodation._id, 'status', true);
    try {
      await setAccommodationStatus(accommodation._id, result.value);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setPending(accommodation._id, 'status', false);
    }
  }

  async function remove(accommodation) {
    const confirmed = await confirmAction({
      title: '¿Mover este alojamiento a eliminados?',
      text: `"${accommodation.title}" dejará de aparecer en la lista principal. Podrás recuperarlo más tarde.`,
      confirmButtonText: 'Eliminar'
    });
    if (!confirmed) return;

    setActionError('');
    setPending(accommodation._id, 'delete', true);
    try {
      await removeAccommodation(accommodation._id);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setPending(accommodation._id, 'delete', false);
    }
  }

  async function restore(accommodation) {
    setActionError('');
    setPending(accommodation._id, 'restore', true);
    try {
      await restoreAccommodation(accommodation._id);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setPending(accommodation._id, 'restore', false);
    }
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-card">
        <header className="dashboard-heading">
          <div>
            <p className="eyebrow">GESTIÓN DE ALOJAMIENTOS</p>
            <h1>Alojamientos</h1>
            <p className="dashboard-subtitle">Administra la disponibilidad y el estado de tus alojamientos.</p>
          </div>
          <Link className="button create-button" to="/accommodations/new">
            <span aria-hidden="true">＋</span> Crear alojamiento
          </Link>
        </header>

        {actionError && <div className="alert error" role="alert">{actionError}</div>}
        {error && <ErrorState message={error} onRetry={() => loadAccommodations()} />}

        <div className="booking-shop-layout admin-accommodation-layout">
          <aside className="booking-toolbar" aria-label="Filtros de alojamientos">
            <div className="booking-filter-heading">
              <div className="booking-filter-title">
                <span>GESTIONA TU CATÁLOGO</span>
                <h2>Filtros</h2>
              </div>
              {activeFiltersCount > 0 && (
                <span className="booking-filter-count" aria-label={`${activeFiltersCount} filtros activos`}>
                  {activeFiltersCount}
                </span>
              )}
              <button
                type="button"
                className="booking-filter-reset"
                onClick={() => updateFilters({
                  search: '',
                  category: '',
                  country: '',
                  city: '',
                  host: '',
                  priceMin: null,
                  priceMax: null,
                  sort: 'recommended'
                })}
              >
                Limpiar
              </button>
            </div>
            <label className="booking-inline-search">
              <span className="visually-hidden">Buscar destino o alojamiento</span>
              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter('search', event.target.value)}
                placeholder="Destino, alojamiento..."
              />
              <svg className="booking-filter-search-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </label>
            <details className="booking-price-filter" open>
              <summary>Precio</summary>
              <div className="booking-price-range">
                <div className="booking-price-rail" aria-hidden="true">
                  <span
                    style={{
                      left: `${priceBounds.max > priceBounds.min
                        ? ((filters.priceMin ?? priceBounds.min) - priceBounds.min) / (priceBounds.max - priceBounds.min) * 100
                        : 0}%`,
                      right: `${priceBounds.max > priceBounds.min
                        ? 100 - ((filters.priceMax ?? priceBounds.max) - priceBounds.min) / (priceBounds.max - priceBounds.min) * 100
                        : 0}%`
                    }}
                  />
                </div>
                <input
                  className="booking-price-slider-min"
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  value={filters.priceMin ?? priceBounds.min}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    const maximum = filters.priceMax ?? priceBounds.max;
                    updateFilter('priceMin', Math.min(value, maximum));
                  }}
                  aria-label="Precio mínimo"
                />
                <input
                  className="booking-price-slider-max"
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  value={filters.priceMax ?? priceBounds.max}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    const minimum = filters.priceMin ?? priceBounds.min;
                    updateFilter('priceMax', Math.max(value, minimum));
                  }}
                  aria-label="Precio máximo"
                />
                <span
                  className="booking-price-slider-thumb booking-price-slider-thumb-min"
                  style={{
                    left: `${priceBounds.max > priceBounds.min
                      ? ((filters.priceMin ?? priceBounds.min) - priceBounds.min) / (priceBounds.max - priceBounds.min) * 100
                      : 0}%`
                  }}
                  aria-hidden="true"
                />
                <span
                  className="booking-price-slider-thumb booking-price-slider-thumb-max"
                  style={{
                    left: `${priceBounds.max > priceBounds.min
                      ? ((filters.priceMax ?? priceBounds.max) - priceBounds.min) / (priceBounds.max - priceBounds.min) * 100
                      : 100}%`
                  }}
                  aria-hidden="true"
                />
              </div>
              <div className="booking-price-values">
                <label className="booking-price-input">
                  <span className="visually-hidden">Precio mínimo en euros</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={priceBounds.min}
                    max={filters.priceMax ?? priceBounds.max}
                    step="1"
                    value={priceInputs.min}
                    style={{ width: `${Math.max(minPriceText.length, 2)}ch` }}
                    onChange={(event) => setPriceInputs((current) => ({ ...current, min: event.target.value }))}
                    onBlur={() => commitPriceInput('min')}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur();
                    }}
                    aria-label="Precio mínimo"
                  />
                  <span aria-hidden="true">€</span>
                </label>
                <span className="booking-price-separator" aria-hidden="true">–</span>
                <label className="booking-price-input">
                  <span className="visually-hidden">Precio máximo en euros</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={filters.priceMin ?? priceBounds.min}
                    max={priceBounds.max}
                    step="1"
                    value={priceInputs.max}
                    style={{ width: `${Math.max(maxPriceText.length, 2)}ch` }}
                    onChange={(event) => setPriceInputs((current) => ({ ...current, max: event.target.value }))}
                    onBlur={() => commitPriceInput('max')}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur();
                    }}
                    aria-label="Precio máximo"
                  />
                  <span aria-hidden="true">€</span>
                </label>
              </div>
            </details>
            <details className="booking-filter-section" open>
              <summary>
                <span>Categoría</span>
                <small>{filters.category || 'Todas'}</small>
              </summary>
              <Select
                name="admin-booking-category"
                label="Seleccionar categoría"
                value={filters.category}
                onChange={(value) => updateFilter('category', value)}
                options={[
                  { value: '', label: 'Todas las categorías' },
                  ...categories.map((category) => ({ value: category, label: category }))
                ]}
              />
            </details>
            <details className="booking-filter-section">
              <summary>
                <span>Ubicación</span>
                <small>{filters.city || filters.country || 'Todas'}</small>
              </summary>
              <div className="booking-location-fields">
                <Select
                  name="admin-booking-country"
                  label="País"
                  value={filters.country}
                  onChange={(value) => updateFilters({ country: value, city: '' })}
                  options={[
                    { value: '', label: 'Todos los países' },
                    ...countries.map((country) => ({ value: country, label: country }))
                  ]}
                />
                <Select
                  name="admin-booking-city"
                  label="Ciudad"
                  value={filters.city}
                  disabled={!filters.country}
                  onChange={(value) => updateFilter('city', value)}
                  options={[
                    { value: '', label: filters.country ? 'Todas las ciudades' : 'Elige un país primero' },
                    ...cities.map((city) => ({ value: city, label: city }))
                  ]}
                />
              </div>
            </details>
            <details className="booking-filter-section">
              <summary>
                <span>Anfitrión</span>
                <small>{filters.host || 'Todos'}</small>
              </summary>
              <Select
                name="admin-booking-host"
                label="Seleccionar anfitrión"
                value={filters.host}
                onChange={(value) => updateFilter('host', value)}
                options={[
                  { value: '', label: 'Todos los anfitriones' },
                  ...hosts.map((host) => ({ value: host, label: host }))
                ]}
              />
            </details>
            <div className="booking-sort-section">
              <Select
                name="admin-booking-sort"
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
          </aside>

          <div className="admin-accommodation-results">
            {loading ? (
              <Skeleton rows={4} />
            ) : error ? null : accommodations.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">✦</span>
                <h2>Aún no hay alojamientos</h2>
                <p>Crea el primer alojamiento para empezar a administrar tu catálogo.</p>
                <Link className="button" to="/accommodations/new">Crear alojamiento</Link>
              </div>
            ) : (
              <>
                <div className="admin-view-toolbar">
                  <p className="booking-results-count">
                    {filteredAccommodations.length} {filteredAccommodations.length === 1 ? 'alojamiento' : 'alojamientos'}
                  </p>
                  <div className="admin-view-switch" role="group" aria-label="Formato de vista">
                    {[
                      ['list', 'Lista'],
                      ['grid', 'Cuadrícula'],
                      ['calendar', 'Calendario']
                    ].map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        className={viewMode === mode ? 'is-selected' : ''}
                        aria-pressed={viewMode === mode}
                        onClick={() => setViewMode(mode)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAccommodations.length === 0 ? (
                  <p className="booking-empty">No encontramos alojamientos con esos filtros. Prueba otra búsqueda.</p>
                ) : viewMode === 'list' ? (
                  <div className="table-scroll">
                    <table className="accommodations-table details-table accommodation-details-table">
                      <thead>
                        <tr>
                          <th scope="col">Nombre</th>
                          <th scope="col">Categoría</th>
                          <th scope="col">Anfitrión</th>
                          <th scope="col">Fecha de alta</th>
                          <th scope="col">Estado</th>
                          <th scope="col">Disponibilidad</th>
                          <th scope="col">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAccommodations.map((accommodation) => (
                          <tr key={accommodation._id}>
                            <td>
                              <div className="accommodation-name">
                                <strong>{accommodation.title}</strong>
                              </div>
                            </td>
                            <td className="table-detail">{accommodation.category_id?.name || '—'}</td>
                            <td className="table-detail">{accommodation.host_id?.user_id?.name || '—'}</td>
                            <td className="accommodation-date">{formatCreatedDate(accommodation.createdAt)}</td>
                            <td>
                              <button
                                className="status-badge"
                                type="button"
                                onClick={() => changeStatus(accommodation)}
                                disabled={Boolean(pendingActions[`${accommodation._id}:status`])}
                                title="Cambiar estado"
                              >
                                {pendingActions[`${accommodation._id}:status`] ? 'Guardando…' : getStatusLabel(accommodation.status)}
                              </button>
                            </td>
                            <td>
                              <button
                                className={`active-badge ${accommodation.isActive ? 'is-active' : 'is-inactive'}`}
                                type="button"
                                onClick={() => toggleActive(accommodation)}
                                disabled={Boolean(pendingActions[`${accommodation._id}:active`])}
                                aria-label={`${accommodation.isActive ? 'Desactivar' : 'Activar'} ${accommodation.title}`}
                                aria-pressed={Boolean(accommodation.isActive)}
                                title="Cambiar disponibilidad"
                              >
                                {pendingActions[`${accommodation._id}:active`]
                                  ? 'Guardando…'
                                  : accommodation.isActive ? 'Disponible' : 'No disponible'}
                              </button>
                            </td>
                            <td>
                              <div className="row-actions">
                                <Link
                                  className="icon-button edit-action"
                                  to={`/accommodations/${accommodation._id}/edit`}
                                  aria-label={`Editar ${accommodation.title}`}
                                  title="Editar alojamiento"
                                >
                                  <span aria-hidden="true">✎</span>
                                </Link>
                                <button
                                  className="icon-button delete-action"
                                  type="button"
                                  onClick={() => remove(accommodation)}
                                  aria-label={`Eliminar ${accommodation.title}`}
                                  title="Eliminar alojamiento"
                                  disabled={Boolean(pendingActions[`${accommodation._id}:delete`])}
                                >
                                  <span aria-hidden="true">⌫</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="admin-accommodation-grid">
                    {filteredAccommodations.map((accommodation) => (
                      <article className="admin-accommodation-card" key={accommodation._id}>
                        <div className="admin-accommodation-card-heading">
                          <p>{accommodation.category_id?.name || 'Alojamiento'}</p>
                          <h2>{accommodation.title}</h2>
                          <span>{accommodation.host_id?.user_id?.name || 'Anfitrión sin asignar'}</span>
                        </div>
                        <p className="admin-accommodation-card-date">
                          Fecha de alta <strong>{formatCreatedDate(accommodation.createdAt)}</strong>
                        </p>
                        <div className="admin-accommodation-card-status">
                          <button
                            className="status-badge"
                            type="button"
                            onClick={() => changeStatus(accommodation)}
                            disabled={Boolean(pendingActions[`${accommodation._id}:status`])}
                            title="Cambiar estado"
                          >
                            {pendingActions[`${accommodation._id}:status`] ? 'Guardando…' : getStatusLabel(accommodation.status)}
                          </button>
                          <button
                            className={`active-badge ${accommodation.isActive ? 'is-active' : 'is-inactive'}`}
                            type="button"
                            onClick={() => toggleActive(accommodation)}
                            disabled={Boolean(pendingActions[`${accommodation._id}:active`])}
                            aria-label={`${accommodation.isActive ? 'Desactivar' : 'Activar'} ${accommodation.title}`}
                            aria-pressed={Boolean(accommodation.isActive)}
                          >
                            {pendingActions[`${accommodation._id}:active`]
                              ? 'Guardando…'
                              : accommodation.isActive ? 'Disponible' : 'No disponible'}
                          </button>
                        </div>
                        <div className="row-actions">
                          <Link
                            className="icon-button edit-action"
                            to={`/accommodations/${accommodation._id}/edit`}
                            aria-label={`Editar ${accommodation.title}`}
                            title="Editar alojamiento"
                          >
                            <span aria-hidden="true">✎</span>
                          </Link>
                          <button
                            className="icon-button delete-action"
                            type="button"
                            onClick={() => remove(accommodation)}
                            aria-label={`Eliminar ${accommodation.title}`}
                            title="Eliminar alojamiento"
                            disabled={Boolean(pendingActions[`${accommodation._id}:delete`])}
                          >
                            <span aria-hidden="true">⌫</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <>
                    <header className="admin-calendar-heading">
                      <div>
                        <h2>{monthLabel}</h2>
                        <p>Los alojamientos se muestran según su fecha de alta.</p>
                      </div>
                      <div className="admin-calendar-controls">
                        <button
                          type="button"
                          aria-label="Mes anterior"
                          onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date();
                            setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                          }}
                        >
                          Hoy
                        </button>
                        <button
                          type="button"
                          aria-label="Mes siguiente"
                          onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                        >
                          ›
                        </button>
                      </div>
                    </header>
                    <div className="admin-calendar-scroll">
                      <div className="admin-calendar-grid">
                        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day) => (
                          <div className="admin-calendar-weekday" key={day}>{day}</div>
                        ))}
                        {calendarDays.map(({ date, dateKey, isCurrentMonth, isToday, accommodations: dayAccommodations }) => (
                          <div
                            className={`admin-calendar-day${isCurrentMonth ? '' : ' is-outside-month'}${isToday ? ' is-today' : ''}`}
                            key={dateKey}
                            aria-label={`${new Intl.DateTimeFormat('es-ES', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            }).format(date)}: ${dayAccommodations.length} alojamientos`}
                          >
                            <div className="admin-calendar-day-number">
                              <time dateTime={dateKey}>{date.getDate()}</time>
                              {dayAccommodations.length > 0 && <span>{dayAccommodations.length}</span>}
                            </div>
                            <div className="admin-calendar-events">
                              {dayAccommodations.map((accommodation) => (
                                <Link
                                  className="admin-calendar-event"
                                  key={accommodation._id}
                                  to={`/accommodations/${accommodation._id}/edit`}
                                  title={`Editar ${accommodation.title}`}
                                >
                                  <strong>{accommodation.title}</strong>
                                  <small>{accommodation.category_id?.name || getStatusLabel(accommodation.status)}</small>
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <section className="deleted-section" aria-labelledby="deleted-heading">
          <header className="deleted-heading">
            <div>
              <h2 id="deleted-heading">Alojamientos eliminados</h2>
              <p>Los alojamientos eliminados se conservan y puedes recuperarlos cuando quieras.</p>
            </div>
            <span className="deleted-count">{deletedAccommodations.length}</span>
          </header>

          {deletedError && <div className="alert error" role="alert">{deletedError}</div>}
          {deletedAccommodations.length > 0 && (
            <div className="table-scroll">
              <table className="accommodations-table deleted-table details-table accommodation-details-table">
                <thead>
                  <tr>
                    <th scope="col">Nombre</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Anfitrión</th>
                    <th scope="col">Fecha de eliminación</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {deletedAccommodations.map((accommodation) => (
                    <tr key={accommodation._id}>
                      <td>
                        <div className="accommodation-name">
                          <strong>{accommodation.title}</strong>
                        </div>
                      </td>
                      <td className="table-detail">{accommodation.category_id?.name || '—'}</td>
                      <td className="table-detail">{accommodation.host_id?.user_id?.name || '—'}</td>
                      <td className="accommodation-date">{formatCreatedDate(accommodation.deletedAt)}</td>
                      <td>
                        <button
                          className="button restore-button"
                          type="button"
                          onClick={() => restore(accommodation)}
                          disabled={Boolean(pendingActions[`${accommodation._id}:restore`])}
                        >
                          {pendingActions[`${accommodation._id}:restore`] ? 'Recuperando…' : 'Recuperar alojamiento'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
