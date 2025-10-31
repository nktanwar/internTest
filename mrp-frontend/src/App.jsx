// App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import PrivateRoute from "./auth/PrivateRoute";
import Layout from "./components/Layout";
import { AuthProvider } from "./auth/AuthContext";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import BOMPage from "./pages/BOMPage";
import InventoryPage from "./pages/Inventory";
import ProductionOrdersPage from "./pages/ProductionOrdersPage";
import ProcurementDashboard from "./pages/ProcurementDashboard";


function App() {
  return (
    <BrowserRouter>
      {/* ✅ Wrap provider outside Routes, not using useNavigate inside it */}
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
               <Route path="/bom" element={<BOMPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/production-orders" element={<ProductionOrdersPage />} />
<Route path="/procurement" element={<ProcurementDashboard />} />
             

            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
