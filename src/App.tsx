import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";
import { ToastProvider } from "./context/ToastContext";
import { WarehouseProvider } from "./context/WarehouseContext";
import { HistoryPage } from "./pages/HistoryPage";
import { MovementPage } from "./pages/MovementPage";
import { ProductsPage } from "./pages/ProductsPage";

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <WarehouseProvider>
          <ToastProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<ProductsPage />} />
                <Route path="/receive" element={<MovementPage mode="in" />} />
                <Route path="/issue" element={<MovementPage mode="out" />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </ToastProvider>
        </WarehouseProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
