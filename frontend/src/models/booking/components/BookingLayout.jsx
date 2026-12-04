import { Outlet } from 'react-router-dom';
import BookingHeader from './BookingHeader';

export default function BookingLayout({ children }) {
  return (
    <div className="booking-shell">
      <a className="visually-hidden app-skip-link" href="#booking-main">
        Saltar al contenido
      </a>
      <BookingHeader />
      <div className="booking-workspace">
        <main className="booking-main" id="booking-main">{children || <Outlet />}</main>
        <footer className="booking-site-footer">BUUQUEEN · Encuentra tu próxima estancia</footer>
      </div>
    </div>
  );
}
