import { Navigate, Routes, Route } from "react-router-dom";
import { useState } from "react";

import { Header } from "../components/Header.jsx";
import { Footer } from "../components/Footer.jsx";
import { Home } from "../pages/Home.jsx";
import { Register } from "../pages/Register.jsx";
import { Login } from "../pages/Login.jsx";
import { Shop } from "../pages/Shop.jsx";
import { Cart } from "../pages/Cart.jsx";
import { Checkout } from "../pages/Checkout.jsx";
import { Success } from "../pages/Success.jsx";
import { ProductDetails } from "../pages/ProductDetails.jsx";
import { MyOrders } from "../pages/MyOrders.jsx";

const isLoggedIn = () => {
  const token = localStorage.getItem("token");
  return !!token && token !== "undefined" && token !== "null";
};

const ProtectedRoute = ({ children }) =>
  isLoggedIn() ? children : <Navigate to="/login" replace />;

export const AppRoutes = () => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen flex flex-col">
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home searchQuery={searchQuery} />} />
          <Route path="/register" element={isLoggedIn() ? <Navigate to="/" replace /> : <Register />} />
          <Route path="/login" element={isLoggedIn() ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/shop" element={<Shop searchQuery={searchQuery} />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route path="/success" element={<Success />} />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};
