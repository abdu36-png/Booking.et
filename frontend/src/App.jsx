import React, { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

const HomePage = lazy(() => import("./pages/HomePage"));
const ListingDetailsPage = lazy(() => import("./pages/ListingDetailsPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const PaymentSuccessPage = lazy(() => import("./pages/PaymentSuccessPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const CreateListingPage = lazy(() => import("./pages/CreateListingPage"));

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={<div className="flex min-h-screen items-center justify-center text-slate-300">Loading...</div>}
      >
        <Routes>
          <Route element={<HomePage />} path="/" />
          <Route element={<ListingDetailsPage />} path="/listings/:listingId" />
          <Route element={<LoginPage />} path="/login" />
          <Route element={<PaymentSuccessPage />} path="/payment/success" />
          <Route element={<RegisterPage />} path="/register" />
          <Route element={<ProtectedRoute />} path="/">
            <Route element={<DashboardPage />} path="dashboard" />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["host"]} />} path="/">
            <Route element={<CreateListingPage />} path="dashboard/create-listing" />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
