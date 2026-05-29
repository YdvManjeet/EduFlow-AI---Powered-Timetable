import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Courses from './pages/Courses';
import Dashboard from './pages/Dashboard';
import Faculty from './pages/Faculty';
import FacultyProfile from './pages/FacultyProfile';
import FacultyTimetable from './pages/FacultyTimetable';
import Rooms from './pages/Rooms';
import StudentProfile from './pages/StudentProfile';
import StudentTimetable from './pages/StudentTimetable';
import Students from './pages/Students';
import TimetableGenerator from './pages/TimetableGenerator';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/Courses" element={<Courses />} />
      <Route path="/" element={<Dashboard />} />
      <Route path="/Dashboard" element={<Dashboard />} />
      <Route path="/Faculty" element={<Faculty />} />
      <Route path="/FacultyProfile" element={<FacultyProfile />} />
      <Route path="/FacultyTimetable" element={<FacultyTimetable />} />
      <Route path="/Rooms" element={<Rooms />} />
      <Route path="/StudentProfile" element={<StudentProfile />} />
      <Route path="/StudentTimetable" element={<StudentTimetable />} />
      <Route path="/Students" element={<Students />} />
      <Route path="/TimetableGenerator" element={<TimetableGenerator />} />
      {/* Add your page Route elements here */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
