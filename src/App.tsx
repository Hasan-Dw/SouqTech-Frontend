import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from './components/layout/SiteLayout'
import { HomePage } from './pages/HomePage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { ProductsPage } from './pages/ProductsPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ComparePage } from './pages/ComparePage'
import { SparePartsPage } from './pages/SparePartsPage'
import { DeviceFinderPage } from './pages/DeviceFinderPage'
import { DeviceDetailPage } from './pages/DeviceDetailPage'
import { MerchantsPage } from './pages/MerchantsPage'
import { MerchantDetailPage } from './pages/MerchantDetailPage'
import { WorkshopsPage } from './pages/WorkshopsPage'
import { WorkshopDetailPage } from './pages/WorkshopDetailPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { FaqPage } from './pages/FaqPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { AccountPage } from './pages/account/AccountPage'
import { ProfilePage } from './pages/account/ProfilePage'
import { FavoritesPage } from './pages/account/FavoritesPage'
import { ComparisonsPage } from './pages/account/ComparisonsPage'
import { SettingsPage } from './pages/account/SettingsPage'
import { MerchantDashboardPage } from './pages/merchant/MerchantDashboardPage'
import { MerchantProductsPage } from './pages/merchant/MerchantProductsPage'
import { MerchantProductNewPage } from './pages/merchant/MerchantProductNewPage'
import { MerchantProductEditPage } from './pages/merchant/MerchantProductEditPage'
import { MerchantOffersPage } from './pages/merchant/MerchantOffersPage'
import { MerchantWorkshopServicesPage } from './pages/merchant/MerchantWorkshopServicesPage'
import { MerchantAnalyticsPage } from './pages/merchant/MerchantAnalyticsPage'
import { MerchantProfilePage } from './pages/merchant/MerchantProfilePage'
import { MerchantSettingsPage } from './pages/merchant/MerchantSettingsPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminMerchantsPage } from './pages/admin/AdminMerchantsPage'
import { AdminMerchantApplicationsPage } from './pages/admin/AdminMerchantApplicationsPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage'
import { AdminBrandsPage } from './pages/admin/AdminBrandsPage'
import { AdminDevicesPage } from './pages/admin/AdminDevicesPage'
import { AdminCompatibilityPage } from './pages/admin/AdminCompatibilityPage'
import { AdminOffersPage } from './pages/admin/AdminOffersPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { AdminReportsPage } from './pages/admin/AdminReportsPage'
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'
import { useAuthStore, roleHome } from './store/useAuthStore'
import { useMarketStore } from './store/useMarketStore'
import { useFavorites } from './lib/hooks/useApi'
import type { UserRole } from './types'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  return null
}

function RequireAuth({ roles, children }: { roles?: UserRole[]; children: ReactNode }) {
  const user = useAuthStore((state) => state.user)
  const hydrated = useAuthStore((state) => state.hydrated)

  if (!hydrated) {
    return <div className="section-void min-h-[60vh]" />
  }
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />
  }
  return <>{children}</>
}

function FavoritesSync() {
  const { data: products = [] } = useFavorites()
  const syncFavorites = useMarketStore((state) => state.syncFavorites)
  const token = useAuthStore((state) => state.token)

  useEffect(() => {
    if (!token) {
      syncFavorites([])
      return
    }
    syncFavorites(products.map((product) => product.id))
  }, [products, token, syncFavorites])

  return null
}

export default function App() {
  const location = useLocation()

  return (
    <>
      <ScrollToTop />
      <FavoritesSync />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />

          {/* Public marketplace */}
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:slug" element={<ProductDetailPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="spare-parts" element={<SparePartsPage />} />
          <Route path="device-finder" element={<DeviceFinderPage />} />
          <Route path="devices/:slug" element={<DeviceDetailPage />} />
          <Route path="merchants" element={<MerchantsPage />} />
          <Route path="merchants/:slug" element={<MerchantDetailPage />} />
          <Route path="workshops" element={<WorkshopsPage />} />
          <Route path="workshops/:slug" element={<WorkshopDetailPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FaqPage />} />

          {/* Authentication */}
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />

          {/* Customer dashboard */}
          <Route path="account" element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="account/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="account/favorites" element={<RequireAuth><FavoritesPage /></RequireAuth>} />
          <Route path="account/comparisons" element={<RequireAuth><ComparisonsPage /></RequireAuth>} />
          <Route path="account/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />

          {/* Merchant dashboard */}
          <Route path="merchant/dashboard" element={<RequireAuth roles={['merchant']}><MerchantDashboardPage /></RequireAuth>} />
          <Route path="merchant/products" element={<RequireAuth roles={['merchant']}><MerchantProductsPage /></RequireAuth>} />
          <Route path="merchant/products/new" element={<RequireAuth roles={['merchant']}><MerchantProductNewPage /></RequireAuth>} />
          <Route path="merchant/products/:id/edit" element={<RequireAuth roles={['merchant']}><MerchantProductEditPage /></RequireAuth>} />
          <Route path="merchant/offers" element={<RequireAuth roles={['merchant']}><MerchantOffersPage /></RequireAuth>} />
          <Route path="merchant/profile" element={<RequireAuth roles={['merchant']}><MerchantProfilePage /></RequireAuth>} />
          <Route path="merchant/workshop-services" element={<RequireAuth roles={['merchant']}><MerchantWorkshopServicesPage /></RequireAuth>} />
          <Route path="merchant/analytics" element={<RequireAuth roles={['merchant']}><MerchantAnalyticsPage /></RequireAuth>} />
          <Route path="merchant/settings" element={<RequireAuth roles={['merchant']}><MerchantSettingsPage /></RequireAuth>} />

          {/* Admin dashboard */}
          <Route path="admin/dashboard" element={<RequireAuth roles={['admin']}><AdminDashboardPage /></RequireAuth>} />
          <Route path="admin/merchants" element={<RequireAuth roles={['admin']}><AdminMerchantsPage /></RequireAuth>} />
          <Route path="admin/merchant-applications" element={<RequireAuth roles={['admin']}><AdminMerchantApplicationsPage /></RequireAuth>} />
          <Route path="admin/products" element={<RequireAuth roles={['admin']}><AdminProductsPage /></RequireAuth>} />
          <Route path="admin/categories" element={<RequireAuth roles={['admin']}><AdminCategoriesPage /></RequireAuth>} />
          <Route path="admin/brands" element={<RequireAuth roles={['admin']}><AdminBrandsPage /></RequireAuth>} />
          <Route path="admin/devices" element={<RequireAuth roles={['admin']}><AdminDevicesPage /></RequireAuth>} />
          <Route path="admin/compatibility" element={<RequireAuth roles={['admin']}><AdminCompatibilityPage /></RequireAuth>} />
          <Route path="admin/offers" element={<RequireAuth roles={['admin']}><AdminOffersPage /></RequireAuth>} />
          <Route path="admin/users" element={<RequireAuth roles={['admin']}><AdminUsersPage /></RequireAuth>} />
          <Route path="admin/reports" element={<RequireAuth roles={['admin']}><AdminReportsPage /></RequireAuth>} />
          <Route path="admin/audit-logs" element={<RequireAuth roles={['admin']}><AdminAuditLogsPage /></RequireAuth>} />
          <Route path="admin/settings" element={<RequireAuth roles={['admin']}><AdminSettingsPage /></RequireAuth>} />

          <Route path="*" element={<PlaceholderPage path={location.pathname} />} />
        </Route>
      </Routes>
    </>
  )
}
