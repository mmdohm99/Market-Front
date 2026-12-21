import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RouteSeo } from "./components/seo/Seo";
import CheckAuth from "./components/common/check-auth";
import PageLoader from "./components/common/page-loader";
import ErrorBoundary from "./components/common/error-boundary";
import ShopLayout from "./components/shop/layout";
import ShoppingHome from "./pages/shopping-view/home";
import { checkAuth } from "./store/auth-slice";
import { fetchCart, mergeGuestCart } from "./store/cart-slice";

// Code-split: shoppers never download admin code, and each page loads on demand.
const AuthLayout = lazy(() => import("./components/auth/layout"));
const AuthLogin = lazy(() => import("./pages/auth/login"));
const AuthRegister = lazy(() => import("./pages/auth/register"));
const ShoppingListing = lazy(() => import("./pages/shopping-view/listing"));
const ProductPage = lazy(() => import("./pages/shopping-view/product"));
const ShoppingCheckout = lazy(() => import("./pages/shopping-view/checkout"));
const ShoppingAccount = lazy(() => import("./pages/shopping-view/account"));
const OrderSuccessPage = lazy(() => import("./pages/shopping-view/order-success"));
const NotFound = lazy(() => import("./pages/not-found"));
const UnauthPage = lazy(() => import("./pages/unauth-page"));

const AdminLayout = lazy(() => import("./components/admin/layout"));
const AdminDashboard = lazy(() => import("./pages/admin-view/dashboard"));
const AdminOrders = lazy(() => import("./pages/admin-view/orders"));
const AdminProducts = lazy(() => import("./pages/admin-view/products"));
const AdminCustomers = lazy(() => import("./pages/admin-view/customers"));
const AdminReviews = lazy(() => import("./pages/admin-view/reviews"));
const AdminCoupons = lazy(() => import("./pages/admin-view/coupons"));
const AdminCatalog = lazy(() => import("./pages/admin-view/catalog"));
const AdminStorefront = lazy(() => import("./pages/admin-view/storefront"));
const AdminAnalytics = lazy(() => import("./pages/admin-view/analytics"));

function LegacySearchRedirect() {
  return <Navigate to="/shop/listing" replace />;
}
function LegacyProductRedirect() {
  const { productId } = useParams();
  return <Navigate to={`/shop/product/${productId}`} replace />;
}

function App() {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  // Sync the cart once we know who the visitor is.
  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && user?.role !== "admin") dispatch(mergeGuestCart());
    else if (!isAuthenticated) dispatch(fetchCart());
  }, [isLoading, isAuthenticated, user?.role, dispatch]);

  if (isLoading) return <PageLoader />;

  const home = user?.role === "admin" ? "/admin/dashboard" : "/shop/home";

  return (
    <ErrorBoundary>
      <RouteSeo />
      <Suspense fallback={<PageLoader fullScreen={false} />}>
        <Routes>
          <Route path="/" element={<Navigate to={home} replace />} />

          <Route path="/auth" element={<CheckAuth require="guest"><AuthLayout /></CheckAuth>}>
            <Route index element={<Navigate to="login" replace />} />
            <Route path="login" element={<AuthLogin />} />
            <Route path="register" element={<AuthRegister />} />
          </Route>

          <Route path="/admin" element={<CheckAuth require="admin"><AdminLayout /></CheckAuth>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="catalog" element={<AdminCatalog />} />
            <Route path="storefront" element={<AdminStorefront />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            {/* old URLs */}
            <Route path="banners" element={<Navigate to="/admin/catalog?tab=banners" replace />} />
            <Route path="categories" element={<Navigate to="/admin/catalog?tab=categories" replace />} />
            <Route path="brands" element={<Navigate to="/admin/catalog?tab=brands" replace />} />
            <Route path="features" element={<Navigate to="/admin/storefront" replace />} />
          </Route>

          <Route path="/shop" element={<CheckAuth require="shop"><ShopLayout /></CheckAuth>}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<ShoppingHome />} />
            <Route path="listing" element={<ShoppingListing />} />
            <Route path="product/:productId" element={<ProductPage />} />
            <Route path="order-success/:orderId" element={<OrderSuccessPage />} />
            <Route path="account" element={<CheckAuth require="user"><ShoppingAccount /></CheckAuth>} />
            <Route path="search" element={<LegacySearchRedirect />} />
            <Route path="payment-success" element={<Navigate to="/shop/account" replace />} />
          </Route>
          <Route path="/shop/checkout" element={<CheckAuth require="shop"><ShoppingCheckout /></CheckAuth>} />
          <Route path="/product/:productId" element={<LegacyProductRedirect />} />

          <Route path="/unauth-page" element={<UnauthPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
