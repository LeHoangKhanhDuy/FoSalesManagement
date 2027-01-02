import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'
import { GuestOnly, RequireAuth } from '@/components/common/RouteGuards'
import { MainLayout } from '@/components/layout/MainLayout'
import { PATHS } from '@/routes/paths'

const PlatformPage = lazy(() => import('@/modules/platform/pages/PlatformPage'))
const RevenuePage = lazy(() => import('@/modules/statistics/pages/RevenuePage'))
const StoreAdministrationPage = lazy(() => import('@/modules/stores/pages/StoreAdministrationPage'))
const StoreSettingsPage = lazy(() => import('@/modules/stores/pages/StoreSettingsPage'))
const LoginPage = lazy(() => import('@/modules/auth/pages/LoginPage'))
const DeliveryPage = lazy(() => import('@/modules/delivery/pages/DeliveryPage'))
const ShiftsPage = lazy(() => import('@/modules/shifts/pages/ShiftsPage'))
const CustomerDisplayPage = lazy(() => import('@/modules/sales/pages/CustomerDisplayPage'))
const SalesPage = lazy(() => import('@/modules/sales/pages/SalesPage'))
const ReturnsPage = lazy(() => import('@/modules/orders/pages/ReturnsPage'))
const DashboardPage = lazy(() => import('@/modules/orders/pages/DashboardPage'))
const OrdersPage = lazy(() => import('@/modules/orders/pages/OrdersPage'))
const ProductsPage = lazy(() => import('@/modules/products/pages/ProductsPage'))
const CategoriesPage = lazy(() => import('@/modules/categories/pages/CategoriesPage'))
const ReceivingPage = lazy(() => import('@/modules/purchasing/pages/ReceivingPage'))
const InventoryPage = lazy(() => import('@/modules/inventory/pages/InventoryPage'))
const SuppliersPage = lazy(() => import('@/modules/suppliers/pages/SuppliersPage'))
const PromotionsPage = lazy(() => import('@/modules/promotions/pages/PromotionsPage'))
const CustomersPage = lazy(() => import('@/modules/customers/pages/CustomersPage'))
const ProfilePage = lazy(() => import('@/modules/profile/pages/ProfilePage'))

const Loadable = ({ children }: { children: ReactNode }) => (
  <Suspense
    fallback={
      <div className="grid flex-1 place-items-center py-20">
        <LoaderCircle className="size-8 animate-spin text-primary-600" />
      </div>
    }
  >
    {children}
  </Suspense>
)

export const router = createBrowserRouter([
  {
    path: PATHS.customerDisplay,
    element: <RequireAuth><Loadable><CustomerDisplayPage /></Loadable></RequireAuth>,
  },
  {
    path: PATHS.superAdmin,
    element: <RequireAuth platform><Loadable><PlatformPage /></Loadable></RequireAuth>,
  },

  {
    path: PATHS.login,
    element: (
      <GuestOnly>
        <Loadable>
          <LoginPage />
        </Loadable>
      </GuestOnly>
    ),
  },
  {
    element: (
      <RequireAuth>
        <MainLayout />
      </RequireAuth>
    ),
    children: [
      { path: PATHS.delivery, element: <Loadable><DeliveryPage /></Loadable> },
      { path: PATHS.shifts, element: <Loadable><ShiftsPage /></Loadable> },
      { path: PATHS.home, element: <Navigate to={PATHS.pos} replace /> },
      {
        path: PATHS.pos,
        element: (
          <Loadable>
            <SalesPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.dashboard,
        element: (
          <Loadable>
            <DashboardPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.returns,
        element: (
          <Loadable>
            <ReturnsPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.orders,
        element: (
          <Loadable>
            <OrdersPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.products,
        element: (
          <Loadable>
            <ProductsPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.categories,
        element: (
          <Loadable>
            <CategoriesPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.receiving + '/:id?',
        element: (
          <Loadable>
            <ReceivingPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.inventory,
        element: (
          <Loadable>
            <InventoryPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.suppliers,
        element: (
          <Loadable>
            <SuppliersPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.promotions,
        element: (
          <Loadable>
            <PromotionsPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.customers,
        element: (
          <Loadable>
            <CustomersPage />
          </Loadable>
        ),
      },
      {
        path: PATHS.profile,
        element: (
          <Loadable>
            <ProfilePage />
          </Loadable>
        ),
      },
      {
        path: PATHS.revenueReport,
        element: (
          <Loadable>
            <RevenuePage />
          </Loadable>
        ),
      },
      { path: PATHS.storeAdministration + '/:storeId?', element: <Loadable><StoreAdministrationPage /></Loadable> },
      { path: '/reports/revenue', element: <Navigate to={PATHS.revenueReport} replace /> },
      {
        path: PATHS.settings,
        element: (
          <Loadable>
            <StoreSettingsPage />
          </Loadable>
        ),
      },
      { path: '*', element: <ComingSoon /> },
    ],
  },
])
