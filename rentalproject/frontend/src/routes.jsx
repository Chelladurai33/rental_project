import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cars from './pages/Cars';
import Bikes from './pages/Bikes';
import VehicleBooking from './pages/VehicleBooking';
import VehicleRegistration from './pages/VehicleRegistration';
import Checkout from './pages/Checkout';
import WorkerDashboard from './pages/WorkerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PartTimeRequests from './pages/PartTimeRequests';
import AdminLogin from './pages/AdminLogin';
import RequestDetails from './pages/RequestDetails';
import LandingPage from './pages/LandingPage';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import WorkerRoute from './components/WorkerRoute';
import AdminRoute from './components/AdminRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/browse" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/cars" element={<Cars />} />
      <Route path="/bikes" element={<Bikes />} />
      <Route path="/vehicle/:id" element={<VehicleBooking />} />
      <Route path="/vehicle-registration" element={<ProtectedRoute><VehicleRegistration /></ProtectedRoute>} />
      <Route path="/checkout/:bookingId" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/dashboard" element={<WorkerRoute><WorkerDashboard /></WorkerRoute>} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/requests" element={<AdminRoute><PartTimeRequests /></AdminRoute>} />
      <Route path="/admin/requests/:userId" element={<AdminRoute><RequestDetails /></AdminRoute>} />
    </Routes>
  );
}