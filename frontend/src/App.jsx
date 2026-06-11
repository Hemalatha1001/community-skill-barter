import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Explore from './pages/Explore';
import Sessions from './pages/Sessions';
import Exchange from './pages/Exchange';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';
import LiveSession from './pages/LiveSession';
import Materials from './pages/Materials';
import Chat from './pages/Chat';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Terms from './pages/Terms';
import Quiz from './pages/Quiz';
import Certificate from './pages/Certificate';
import Credits from './pages/Credits';
import Privacy from './pages/Privacy';
import VerificationCenter from './pages/VerificationCenter';
import Roadmap from './pages/Roadmap';
import ContactUs from './pages/ContactUs';
import About from './pages/About';
import Support from './pages/Support';
import Footer from './components/Footer';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : <Navigate to="/" />;
};



function AppContent() {
  console.log("AppContent Rendering");
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminPage && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<Login adminContext={true} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/quiz/:skillId" element={<PrivateRoute><Quiz /></PrivateRoute>} />
        <Route path="/certificate/:skillId" element={<PrivateRoute><Certificate /></PrivateRoute>} />
        
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/explore" element={<PrivateRoute><Explore /></PrivateRoute>} />
        <Route path="/sessions" element={<PrivateRoute><Sessions /></PrivateRoute>} />
        <Route path="/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
        <Route path="/materials" element={<PrivateRoute><Materials /></PrivateRoute>} />
        <Route path="/exchange" element={<PrivateRoute><Exchange /></PrivateRoute>} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/credits" element={<PrivateRoute><Credits /></PrivateRoute>} />
        <Route path="/verification" element={<PrivateRoute><VerificationCenter /></PrivateRoute>} />
        <Route path="/roadmap" element={<PrivateRoute><Roadmap /></PrivateRoute>} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/about" element={<About />} />
        <Route path="/support" element={<Support />} />
        <Route path="/privacy" element={<Privacy />} />
        
        {/* Live call page */}
        <Route path="/live/:roomId" element={<PrivateRoute><LiveSession /></PrivateRoute>} />
      </Routes>
      {!isAdminPage && <Footer />}
    </>
  );
}

function App() {
  console.log("App Rendering");
  return (
    <ThemeProvider>
      <NotificationProvider>
        <Router>
          <AppContent />
        </Router>
      </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;
