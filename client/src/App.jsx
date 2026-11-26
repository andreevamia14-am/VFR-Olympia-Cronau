import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Reserve from './pages/Reserve.jsx';
import Gallery from './pages/Gallery.jsx';
import Order from './pages/Order.jsx';
import Events from './pages/Events.jsx';
import Reviews from './pages/Reviews.jsx';
import ContactPage from './pages/ContactPage.jsx';
import QrMenu from './pages/QrMenu.jsx';
import { Impressum, Datenschutz, NotFound } from './pages/Legal.jsx';
import { AuthProvider, RequireAuth } from './pages/admin/auth.jsx';

// The admin panel is loaded only when someone opens /admin.
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const PagesAdmin = lazy(() => import('./pages/admin/PagesAdmin.jsx'));
const MenuAdmin = lazy(() => import('./pages/admin/MenuAdmin.jsx'));
const GalleryAdmin = lazy(() => import('./pages/admin/GalleryAdmin.jsx'));
const ReviewsAdmin = lazy(() => import('./pages/admin/ReviewsAdmin.jsx'));
const Reservations = lazy(() => import('./pages/admin/Reservations.jsx'));
const Orders = lazy(() => import('./pages/admin/Orders.jsx'));
const SettingsAdmin = lazy(() => import('./pages/admin/SettingsAdmin.jsx'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="speisekarte" element={<Order />} />
        <Route path="reservieren" element={<Reserve />} />
        <Route path="galerie" element={<Gallery />} />
        <Route path="bestellen" element={<Order />} />
        <Route path="feiern" element={<Events />} />
        <Route path="bewertungen" element={<Reviews />} />
        <Route path="kontakt" element={<ContactPage />} />
        <Route path="impressum" element={<Impressum />} />
        <Route path="datenschutz" element={<Datenschutz />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="karte" element={<QrMenu />} />
      <Route
        path="admin/*"
        element={
          <AuthProvider>
            <Suspense fallback={<div className="loading">…</div>}>
              <Routes>
                <Route path="login" element={<Login />} />
                <Route
                  element={
                    <RequireAuth>
                      <AdminLayout />
                    </RequireAuth>
                  }
                >
                  <Route index element={<Dashboard />} />
                  <Route path="pages" element={<PagesAdmin />} />
                  <Route path="menu" element={<MenuAdmin />} />
                  <Route path="gallery" element={<GalleryAdmin />} />
                  <Route path="reviews" element={<ReviewsAdmin />} />
                  <Route path="reservations" element={<Reservations />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="settings" element={<SettingsAdmin />} />
                </Route>
              </Routes>
            </Suspense>
          </AuthProvider>
        }
      />
    </Routes>
  );
}
