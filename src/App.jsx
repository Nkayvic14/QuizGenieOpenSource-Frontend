import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import HomePage from "./components/home/HomePage";
import Login from "./components/login/LoginPage";
import SignUpPage from "./components/signup/SignUpPage";
import DashboardPage from "./components/dashboard/DashboardPage";
import UploadNotesPage from "./components/upload note/UploadNotesPage";
import QuizGenerationPage from "./components/quizgeneration/QuizGenerationPage ";
import QuizReviewPage from "./components/quizreview/QuizReviewPage";
import QuizSuccessPage from "./components/approvequiz/QuizSuccessPage";
import QuizAnalyticsPage from "./components/quizanalytics/QuizAnalyticsPage";
import ProfileSettingsPage from "./components/profilesettings/ProfileSettingsPage";
import QuizTakingPage from "./components/takequiz/QuizTakingPage";
import QuizResultsPage from "./components/quizresult/QuizResultsPage";
import RecentQuizzesPage from "./components/recentquizzes/RecentQuizzesPage";
import MyCreatedQuizzesPage from "./components/mycreatedquizzes/MyCreatedQuizzesPage";
import RecentActivityPage from "./components/recentactivity/RecentActivityPage";
import AvailableQuizzesPage from "./components/availableQuizzesPage/AvailableQuizzesPage";
import QuizDetailPage from "./components/quizdetailpage/QuizDetailPage";
import PublicQuizDetailPage from "./components/public/PublicQuizDetailPage";
import PublicQuizTakePage from "./components/public/PublicQuizTakePage";
import PublicQuizResultsPage from "./components/public/PublicQuizResultsPage";
import ChatPage from "./components/chat/ChatPage";
import LeaderboardPage from "./components/leaderboard/LeaderboardPage";
import FlashcardsPage from "./components/flashcards/FlashcardsPage";
import MyFlashcardsPage from "./components/flashcards/MyFlashcardsPage";
import ChallengePage from "./components/challenge/ChallengePage";

// Auth guard: redirects logged-in users away from public-only pages (/, /login, /signup)
const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// Auth guard: redirects unauthenticated users to /login
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <PublicOnlyRoute>
              <HomePage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <SignUpPage />
            </PublicOnlyRoute>
          }
        />
        <Route path="/public/quiz/:quizId" element={<PublicQuizDetailPage />} />
        <Route
          path="/public/quiz/:quizId/take"
          element={<PublicQuizTakePage />}
        />
        <Route
          path="/public/quiz/:quizId/results"
          element={<PublicQuizResultsPage />}
        />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <UploadNotesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz"
          element={
            <ProtectedRoute>
              <QuizGenerationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/approvequiz"
          element={
            <ProtectedRoute>
              <QuizSuccessPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizreview"
          element={
            <ProtectedRoute>
              <QuizReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizreview/:quizId"
          element={
            <ProtectedRoute>
              <QuizReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <QuizAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/takequiz/:quizId"
          element={
            <ProtectedRoute>
              <QuizTakingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizresult/:attemptId"
          element={
            <ProtectedRoute>
              <QuizResultsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recent-quizzes"
          element={
            <ProtectedRoute>
              <RecentQuizzesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-quizzes"
          element={
            <ProtectedRoute>
              <MyCreatedQuizzesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recent-activity"
          element={
            <ProtectedRoute>
              <RecentActivityPage />
            </ProtectedRoute>
          }
        />
        {/* Fixed typo: was /avaliable-quiz everywhere internally, keep consistent */}
        <Route
          path="/avaliable-quiz"
          element={
            <ProtectedRoute>
              <AvailableQuizzesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz-details/:quizId"
          element={
            <ProtectedRoute>
              <QuizDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/flashcards"
          element={
            <ProtectedRoute>
              <MyFlashcardsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/flashcards/:id"
          element={
            <ProtectedRoute>
              <FlashcardsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-flashcards"
          element={
            <ProtectedRoute>
              <MyFlashcardsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <LeaderboardPage />
            </ProtectedRoute>
          }
        />

        {/* Challenge link — public, but ChallengePage handles unauth internally */}
        <Route path="/challenge/:token" element={<ChallengePage />} />

        {/* Chat */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
