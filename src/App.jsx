import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import RegistrationForm from './components/forms/RegistrationForm';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ApplicationsList from './pages/ApplicationsList';
import ApplicationDetails from './pages/ApplicationDetails';
import TransferQueue from './pages/TransferQueue';
import SuccessPage from './pages/SuccessPage';
import FromApp from './pages/FromApp';
import SearchPage from './pages/SearchPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/register" element={<RegistrationForm />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        {/* We will add Auth Guard later, keeping simple for now */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/applications" element={<ApplicationsList />} />
        <Route path="/admin/applications/:id" element={<ApplicationDetails />} />
        <Route path="/admin/from-app" element={<FromApp />} />
        <Route path="/admin/transfer-queue" element={<TransferQueue />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
