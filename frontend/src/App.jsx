import { BrowserRouter, Routes, Route } from "react-router-dom";

import About from "./pages/About";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";

import Protected from "./components/auth/Protected";

import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";

function App() {
  return (
    <BrowserRouter>
      <Header />

      <main className="mt-16 py-2 min-h-96">
        <Routes>
          {/* Public routes */}

          <Route path="/" element={<Home />} />

          <Route path="/products" element={<Products />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/about" element={<About />} />

          <Route path="/signin" element={<SignIn />} />

          <Route path="/signup" element={<SignUp />} />

          {/* Authenticated routes */}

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
                <div>Favorites</div>
              </Protected>
            }
          />

          <Route
            path="/settings"
            element={
              <Protected>
                <div>Settings</div>
              </Protected>
            }
          />

          {/* Admin route example — implement dashboard later */}
          {/*
          <Route
            path="/admin"
            element={
              <Protected allowedRoles={["admin"]}>
                <div>Admin Dashboard</div>
              </Protected>
            }
          />
          */}

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
