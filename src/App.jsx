import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import UploadRecord from './pages/UploadRecord';
import HealthRecords from './pages/HealthRecords';
import RecordViewer from './pages/RecordViewer';
import ConsultationForm from './pages/ConsultationForm';
import AdminDashboard from './pages/AdminDashboard';
import DoctorPortal from './pages/DoctorPortal';
import Reminders from './pages/Reminders';
import Profile from './pages/Profile';
import HowItWorks from './pages/HowItWorks';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import PresentationDeck from './pages/PresentationDeck';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/presentation" element={<PresentationDeck />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/upload" 
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <UploadRecord />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/records" 
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <HealthRecords />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/reminders" 
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Reminders />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/record/:id" 
          element={
            <ProtectedRoute>
              <RecordViewer />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/doctor/portal" 
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorPortal />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/consultation/:id" 
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <ConsultationForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

export default App;

