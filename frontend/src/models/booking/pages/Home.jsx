import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorState from '../../../components/shared/ErrorState';
import Skeleton from '../../../components/shared/Skeleton';
import CardCarousel from '../components/CardCarousel';
import CatalogCard from '../components/CatalogCard';
import ProductCard from '../components/ProductCard';
import Search from '../components/Search';
import useHomeCatalog from '../hooks/useHomeCatalog';
import useProdsSearch from '../hooks/useProdsSearch';
import { resolveAssetUrl } from '../../../services/apiService';

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { products, loading, error } = useProdsSearch();
  const {
    categories,
    hosts,
    locations,
    loading: sectionsLoading,
    error: sectionsError
  } = useHomeCatalog();

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    const queryString = params.toString();
    navigate(`/booking/shop${queryString ? `?${queryString}` : ''}`);
  }

  return (
    <section className="booking-page booking-home-grid">
      <div className="booking-home-main">
        <div className="booking-home-topbar">
          <div>
            <p className="eyebrow">BUUQUEEN · ESCAPADAS CON ENCANTO</p>
            <h1>Tu próxima historia empieza aquí</h1>
          </div>
          <Search value={query} onChange={setQuery} onSubmit={search} />
        </div>

        <header className="booking-hero">
          <div className="booking-hero-copy">
            <span className="booking-hero-badge">NUEVO · TEMPORADA DE VIAJES</span>
            <h2>Viaje de tu vida</h2>
            <p>Encuentra un alojamiento especial y descubre tu próximo destino favorito.</p>
            <Link className="button" to="/booking/shop">
              Explorar alojamientos <span aria-hidden="true">→</span>
            </Link>
          </div>
          <img src="/images/travel-hero.jpg" alt="" />
        </header>

        {sectionsError ? <ErrorState message={sectionsError} /> : (
          <>
            <section className="booking-section" aria-labelledby="booking-categories-title">
              <div className="booking-section-heading">
                <div>
                  <p className="eyebrow">ENCUENTRA TU ESTILO</p>
                  <h2 id="booking-categories-title">Categorías de alojamientos</h2>
                </div>
                <Link className="booking-text-link" to="/booking/shop">
                  Ver todas <span aria-hidden="true">→</span>
                </Link>
              </div>
              {sectionsLoading ? <Skeleton rows={2} /> : categories.length === 0 ? (
                <p className="booking-empty">Todavía no hay categorías disponibles.</p>
              ) : (
                <CardCarousel label="Categorías">
                  {categories.map((category) => (
                    <CatalogCard
                      key={category._id}
                      item={category}
                      fallbackImage="/images/category-fallback.jpg"
                      title={category.name}
                      description={category.description}
                      to={`/booking/shop?q=${encodeURIComponent(category.name)}`}
                    />
                  ))}
                </CardCarousel>
              )}
            </section>

            <section className="booking-section" aria-labelledby="booking-featured-title">
              <div className="booking-section-heading">
                <div>
                  <p className="eyebrow">INSPIRACIÓN PARA TU VIAJE</p>
                  <h2 id="booking-featured-title">Alojamientos destacados</h2>
                </div>
                <Link className="booking-text-link" to="/booking/shop">
                  Ver todos <span aria-hidden="true">→</span>
                </Link>
              </div>
              {error && <ErrorState message={error} />}
              {loading ? <Skeleton rows={3} /> : error ? null : products.length === 0 ? (
                <p className="booking-empty">Todavía no hay alojamientos publicados.</p>
              ) : (
                <CardCarousel label="Alojamientos">
                  {products.slice(0, 10).map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </CardCarousel>
              )}
            </section>
          </>
        )}
      </div>

      <aside className="booking-home-rail" aria-label="Inspiración para tu viaje">
        <section className="booking-home-rail-panel">
          <div className="booking-home-rail-heading">
            <div>
              <p className="eyebrow">DESCUBRE TU PRÓXIMO DESTINO</p>
              <h2>Destinos populares</h2>
            </div>
            <span aria-hidden="true">⌖</span>
          </div>
          {sectionsLoading ? <Skeleton rows={2} /> : locations.length === 0 ? (
            <p className="booking-empty">Pronto habrá nuevos destinos.</p>
          ) : (
            <div className="booking-home-destinations">
              {locations.slice(0, 5).map((location) => {
                const image = location.images?.find((item) => item?.url_image)?.url_image;
                const imageSource = image
                  ? resolveAssetUrl(image)
                  : '/images/destination-fallback.jpg';
                return (
                  <Link
                    className="booking-home-destination"
                    key={location._id}
                    to={`/booking/shop?q=${encodeURIComponent(location.city || location.name)}`}
                  >
                    <img src={imageSource} alt="" loading="lazy" />
                    <span>
                      <strong>{location.city || location.name}</strong>
                      <small>{location.country || 'Descubre alojamientos'}</small>
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="booking-home-rail-panel">
          <div className="booking-home-rail-heading">
            <div>
              <p className="eyebrow">PERSONAS QUE TE RECIBEN</p>
              <h2>Anfitriones destacados</h2>
            </div>
            <span aria-hidden="true">♙</span>
          </div>
          {sectionsLoading ? <Skeleton rows={2} /> : hosts.length === 0 ? (
            <p className="booking-empty">Todavía no hay anfitriones disponibles.</p>
          ) : (
            <div className="booking-home-hosts">
              {hosts.slice(0, 5).map((host) => {
                const image = host.images?.find((item) => item?.url_image)?.url_image;
                return (
                  <Link
                    className="booking-home-host"
                    key={host._id}
                    to={`/booking/shop?host=${encodeURIComponent(host.name)}`}
                  >
                    <span className="booking-home-avatar">
                      {image
                        ? <img src={resolveAssetUrl(image)} alt="" loading="lazy" />
                        : (host.name || 'A').charAt(0).toUpperCase()}
                    </span>
                    <span>
                      <strong>{host.name}</strong>
                      <small>{host.bio || host.description || 'Anfitrión BuuQueen'}</small>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <Link className="booking-home-browse-link" to="/booking/shop">
          Encuentra tu próxima estancia <span aria-hidden="true">→</span>
        </Link>
      </aside>
    </section>
  );
}
