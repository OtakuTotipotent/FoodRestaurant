import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import About from "./pages/About";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Account from "./pages/Account";
import Orders from "./pages/Orders";
import Checkout from "./pages/Checkout";
import Favorites from "./pages/Favorites";
import AdminProducts from "./pages/admin/Products";
import ProductForm from "./pages/admin/ProductForm";
import AdminOrders from "./pages/admin/Orders";
import Inventory from "./pages/admin/Inventory";
import Customers from "./pages/admin/Customers";

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";

import Protected from "./components/auth/Protected";

import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";

// Admin
import AdminLayout from "./components/layout/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";

const AppContent = () => {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && <Header />}

      <main className={isAdminRoute ? "min-h-screen" : "mt-16 py-2 min-h-96"}>
        <Routes>
          {/* Customer routes */}

          <Route path="/" element={<Home />} />

          <Route path="/products" element={<Products />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/about" element={<About />} />

          <Route path="/signin" element={<SignIn />} />

          <Route path="/signup" element={<SignUp />} />

          {/* Protected routes */}

          <Route
            path="/checkout"
            element={
              <Protected>
                <Checkout />
              </Protected>
            }
          />

          <Route
            path="/orders"
            element={
              <Protected>
                <Orders />
              </Protected>
            }
          />

          <Route
            path="/favorites"
            element={
              <Protected>
                <Favorites />
              </Protected>
            }
          />

          <Route
            path="/account"
            element={
              <Protected>
                <Account />
              </Protected>
            }
          />

          {/* Admin area */}
          <Route
            path="/admin"
            element={
              <Protected allowedRoles={["admin"]}>
                <AdminLayout />
              </Protected>
            }
          >
            <Route index element={<Dashboard />} />

            <Route path="products" element={<AdminProducts />} />

            <Route path="products/new" element={<ProductForm />} />

            <Route path="products/:id/edit" element={<ProductForm />} />

            <Route path="orders" element={<AdminOrders />} />

            <Route path="inventory" element={<Inventory />} />

            <Route path="customers" element={<Customers />} />

            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>

          {/* Pages Not Found */}

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
