import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import './App.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

// 1. Protected Route Component
const ProtectedRoute = () => {
  let token = null;
  
  try {
    // Dono jagah se token check karein (localStorage ya sessionStorage)
    token = localStorage.getItem('token') || sessionStorage.getItem('token');
  } catch (error) {
    console.error("Storage access failed in ProtectedRoute:", error);
    // Agar storage block hai to token null rahega aur user login par chala jayega
  }

  // Agar token nahi hai to login par bhej dein
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Agar token hai to bacha (children) render karein
  return <Outlet />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          {/* Aage jo bhi secure routes banenge (jaise /contacts, /profile) woh yahan aayenge */}
        </Route>
      </Routes>
    </Router>
  );
}

export default App;