/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useCallback, useRef } from "react";
import {
  ArrowLeft,
  MoreHorizontal,
  Users,
  Eye,
  Target,
  Database,
  Globe,
  BarChart3,
  Lock,
  Cloud,
  Cpu,
  Server,
  Smartphone,
  Brain,
  Key,
  Trash2,
  Plus,
  Loader,
  RefreshCw,
  AlertTriangle,
  FileText,
  BookOpen,
  Calculator,
  Atom,
  Code,
  Music,
  Palette,
  Book,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "../ui/Header";
import { quizAPI } from "../../api/quiz";
import { analyticsAPI } from "../../api/analytics";
import toast from "react-hot-toast";

const MyCreatedQuizzesPage = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [stats, setStats] = useState({
    totalQuizzes: 0,
    activeQuizzes: 0,
    totalAttempts: 0,
    averageScore: 0,
  });
  const menuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Map quiz subjects to icons
  const subjectIconMap = {
    "Computer Science": {
      icon: "Code",
      color: "bg-blue-100",
      textColor: "text-blue-600",
    },
    Mathematics: {
      icon: "Calculator",
      color: "bg-purple-100",
      textColor: "text-purple-600",
    },
    Physics: { icon: "Atom", color: "bg-red-100", textColor: "text-red-600" },
    Chemistry: {
      icon: "Atom",
      color: "bg-green-100",
      textColor: "text-green-600",
    },
    Biology: {
      icon: "BookOpen",
      color: "bg-emerald-100",
      textColor: "text-emerald-600",
    },
    History: {
      icon: "Book",
      color: "bg-amber-100",
      textColor: "text-amber-600",
    },
    English: {
      icon: "Book",
      color: "bg-indigo-100",
      textColor: "text-indigo-600",
    },
    Art: { icon: "Palette", color: "bg-pink-100", textColor: "text-pink-600" },
    Music: { icon: "Music", color: "bg-teal-100", textColor: "text-teal-600" },
    default: {
      icon: "FileText",
      color: "bg-gray-100",
      textColor: "text-gray-600",
    },
  };

  const iconMap = {
    Target,
    Database,
    Globe,
    Brain,
    BarChart3,
    Lock,
    Cloud,
    Cpu,
    Server,
    Key,
    Smartphone,
    FileText,
    BookOpen,
    Calculator,
    Atom,
    Code,
    Music,
    Palette,
    Book,
  };

  // Get icon based on quiz subject
  const getQuizIcon = (quiz) => {
    const subject = quiz.subject || quiz.category || quiz.topic;
    const iconInfo = subjectIconMap[subject] || subjectIconMap.default;

    // Check if icon exists in iconMap
    if (iconMap[iconInfo.icon]) {
      return {
        icon: iconInfo.icon,
        color: iconInfo.color,
        textColor: iconInfo.textColor,
      };
    }

    return {
      icon: "FileText",
      color: "bg-gray-100",
      textColor: "text-gray-600",
    };
  };

  // Fetch quizzes and analytics
  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch user's quizzes
      const quizzesResponse = await quizAPI.getMyQuizzes();
      let quizzesData = [];

      if (quizzesResponse.data && Array.isArray(quizzesResponse.data)) {
        quizzesData = quizzesResponse.data;
      } else if (
        quizzesResponse.quizzes &&
        Array.isArray(quizzesResponse.quizzes)
      ) {
        quizzesData = quizzesResponse.quizzes;
      } else if (Array.isArray(quizzesResponse)) {
        quizzesData = quizzesResponse;
      }

      // Transform quiz data for display
      const transformedQuizzes = await Promise.all(
        quizzesData.map(async (quiz) => {
          // Get quiz analytics
          let analytics = { attempts: 0, avgScore: 0 };
          try {
            const analyticsResponse = await analyticsAPI.getQuizAnalytics(
              quiz._id || quiz.id,
            );
            analytics = {
              attempts:
                analyticsResponse.data?.totalAttempts ||
                analyticsResponse.totalAttempts ||
                0,
              avgScore:
                analyticsResponse.data?.averageScore ||
                analyticsResponse.averageScore ||
                0,
            };
          } catch (analyticsError) {
            console.warn(
              `Could not fetch analytics for quiz ${quiz._id}:`,
              analyticsError,
            );
          }

          const iconInfo = getQuizIcon(quiz);

          return {
            id: quiz._id || quiz.id,
            originalData: quiz,
            title: quiz.title || "Untitled Quiz",
            questions:
              quiz.numQuestions ||
              quiz.questions?.length ||
              quiz.questionCount ||
              0,
            attempts: analytics.attempts,
            avgScore: Math.round(analytics.avgScore),
            status:
              quiz.status ||
              quiz.visibility ||
              (quiz.isPublished ? "Active" : "Draft"),
            icon: iconInfo.icon,
            iconColor: iconInfo.color,
            iconTextColor: iconInfo.textColor,
            subject: quiz.subject || quiz.category || "General",
            createdAt: quiz.createdAt || quiz.created_at,
            updatedAt: quiz.updatedAt || quiz.updated_at,
          };
        }),
      );

      setQuizzes(transformedQuizzes);

      // Calculate statistics
      const totalQuizzes = transformedQuizzes.length;
      const activeQuizzes = transformedQuizzes.filter(
        (q) =>
          q.status === "Active" ||
          q.status === "Published" ||
          q.status === "public",
      ).length;
      const totalAttempts = transformedQuizzes.reduce(
        (sum, q) => sum + q.attempts,
        0,
      );
      const avgScoreSum = transformedQuizzes.reduce(
        (sum, q) => sum + q.avgScore,
        0,
      );
      const averageScore =
        totalQuizzes > 0 ? Math.round(avgScoreSum / totalQuizzes) : 0;

      setStats({
        totalQuizzes,
        activeQuizzes,
        totalAttempts,
        averageScore,
      });
    } catch (err) {
      console.error("Error fetching quizzes:", err);
      setError("Failed to load your quizzes. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const toggleMenu = (quizId) => {
    setMenuOpen(menuOpen === quizId ? null : quizId);
  };

  const handleDeleteClick = (quiz) => {
    setDeleteModal(quiz);
    setMenuOpen(null);
  };

  const confirmDelete = async () => {
    if (!deleteModal) return;

    setDeleting(true);
    try {
      // Call delete API
      await quizAPI.deleteQuiz(deleteModal.id);

      // Update local state
      setQuizzes((prev) => prev.filter((q) => q.id !== deleteModal.id));
      setDeleteModal(null);

      // Refresh stats
      const updatedStats = {
        totalQuizzes: stats.totalQuizzes - 1,
        activeQuizzes:
          deleteModal.status === "Active"
            ? stats.activeQuizzes - 1
            : stats.activeQuizzes,
        totalAttempts: stats.totalAttempts - deleteModal.attempts,
        averageScore: stats.averageScore, // Will need to recalculate
      };
      setStats(updatedStats);
    } catch (err) {
      console.error("Error deleting quiz:", err);
      toast.error("Failed to delete quiz. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 85) return "text-green-600";
    if (score >= 75) return "text-blue-600";
    if (score >= 65) return "text-orange-600";
    return "text-red-600";
  };

  const handleBackClick = () => {
    navigate("/dashboard");
  };

  const handleNavigatePage = (quiz) => {
    // Determine quiz status from multiple possible fields
    const status =
      quiz.status?.toLowerCase() ||
      quiz.originalData?.status?.toLowerCase() ||
      quiz.originalData?.visibility?.toLowerCase() ||
      "draft";

    console.log("Navigating to quiz:", quiz.id, "Status:", status);

    // Define navigation logic based on status
    if (
      status === "published" ||
      status === "public" ||
      status === "active" ||
      status === "live"
    ) {
      // Published quizzes - go to public quiz details
      navigate(`/quiz-details/${quiz.id}`);
    } else if (
      status === "review" ||
      status === "pending" ||
      status.includes("review")
    ) {
      // Review quizzes - go to review page with quiz ID in URL
      navigate(`/quizreview/${quiz.id}`);
    } else {
      // Draft quizzes - go to approve/edit page
      navigate("/approvequiz", {
        state: {
          quizId: quiz.id,
          quizData: quiz.originalData,
          title: quiz.title,
          status: status,
        },
      });
    }
  };

  const handleCreateQuiz = () => {
    navigate("/upload");
  };

  const handleEditQuiz = (quizId) => {
    navigate(`/quizreview/${quizId}`);
  };

  const handleRetry = () => {
    fetchQuizzes();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Back Button */}
        <button
          onClick={handleBackClick}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              My Created Quizzes
            </h1>
            <p className="text-gray-600">
              Manage and view statistics for all your created quizzes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRetry}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={handleCreateQuiz}
              className="flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              <Plus className="w-5 h-5" />
              <span>Create New Quiz</span>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600">Loading your quizzes...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="font-bold text-red-800">Error Loading Quizzes</h3>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && !error && (
          <>
            {/* Quiz Grid - Desktop */}
            <div className="hidden md:grid md:grid-cols-2 gap-6">
              {quizzes.map((quiz) => {
                const IconComponent = iconMap[quiz.icon];
                return (
                  <div
                    key={quiz.id}
                    className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition relative"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={`w-12 h-12 ${quiz.iconColor} rounded-xl flex items-center justify-center`}
                      >
                        <IconComponent
                          className={`w-6 h-6 ${quiz.iconTextColor}`}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 text-sm font-medium rounded-full ${
                            quiz.status === "Active" ||
                            quiz.status === "Published" ||
                            quiz.status === "public"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {quiz.status}
                        </span>
                        <div className="relative">
                          <button
                            onClick={() => toggleMenu(quiz.id)}
                            className="p-1 hover:bg-gray-100 rounded-lg transition"
                          >
                            <MoreHorizontal className="w-5 h-5 text-gray-600" />
                          </button>
                          {menuOpen === quiz.id && (
                            <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                              <button
                                onClick={() => handleEditQuiz(quiz.id)}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                                Edit Quiz
                              </button>
                              <button
                                onClick={() => handleDeleteClick(quiz)}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete Quiz
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1">
                      {quiz.questions} questions • {quiz.subject}
                    </p>
                    {quiz.createdAt && (
                      <p className="text-xs text-gray-500 mb-4">
                        Created: {new Date(quiz.createdAt).toLocaleDateString()}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-1 text-gray-600 text-sm mb-1">
                          <Users className="w-4 h-4" />
                          <span>Attempts</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {quiz.attempts}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-gray-600 text-sm mb-1">
                          <Eye className="w-4 h-4" />
                          <span>Avg Score</span>
                        </div>
                        <div
                          className={`text-2xl font-bold ${getScoreColor(
                            quiz.avgScore,
                          )}`}
                        >
                          {quiz.avgScore}%
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleNavigatePage(quiz)}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleEditQuiz(quiz.id)}
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition text-sm"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quiz List - Mobile */}
            <div className="md:hidden space-y-4">
              {quizzes.map((quiz) => {
                const IconComponent = iconMap[quiz.icon];
                return (
                  <div
                    key={quiz.id}
                    className="bg-white rounded-xl p-4 shadow-sm relative"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className={`w-12 h-12 ${quiz.iconColor} rounded-xl flex items-center justify-center`}
                      >
                        <IconComponent
                          className={`w-6 h-6 ${quiz.iconTextColor}`}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            quiz.status === "Active" ||
                            quiz.status === "Published" ||
                            quiz.status === "public"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {quiz.status}
                        </span>
                        <div className="relative">
                          <button
                            onClick={() => toggleMenu(quiz.id)}
                            className="p-1 hover:bg-gray-100 rounded-lg transition"
                          >
                            <MoreHorizontal className="w-5 h-5 text-gray-600" />
                          </button>
                          {menuOpen === quiz.id && (
                            <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                              <button
                                onClick={() => handleEditQuiz(quiz.id)}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                                Edit Quiz
                              </button>
                              <button
                                onClick={() => handleDeleteClick(quiz)}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete Quiz
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1">
                      {quiz.questions} questions • {quiz.subject}
                    </p>
                    {quiz.createdAt && (
                      <p className="text-xs text-gray-500 mb-3">
                        Created: {new Date(quiz.createdAt).toLocaleDateString()}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-6 mb-3 text-sm">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>Attempts</span>
                      </div>
                      <div className="font-semibold text-gray-900">
                        {quiz.attempts}
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Eye className="w-4 h-4" />
                        <span>Avg Score</span>
                      </div>
                      <div
                        className={`font-semibold ${getScoreColor(quiz.avgScore)}`}
                      >
                        {quiz.avgScore}%
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleNavigatePage(quiz)}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleEditQuiz(quiz.id)}
                        className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold text-sm"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {quizzes.length === 0 && !loading && !error && (
              <div className="bg-white rounded-xl p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No quizzes yet
                </h3>
                <p className="text-gray-600 mb-6">
                  You haven't created any quizzes yet. Get started by uploading
                  your first file!
                </p>
                <button
                  onClick={handleCreateQuiz}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Create Your First Quiz
                </button>
              </div>
            )}

            {/* Summary Stats */}
            {quizzes.length > 0 && (
              <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Overview Statistics
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-1">
                      {stats.totalQuizzes}
                    </div>
                    <div className="text-sm text-gray-600">Total Quizzes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-1">
                      {stats.activeQuizzes}
                    </div>
                    <div className="text-sm text-gray-600">Active Quizzes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-1">
                      {stats.totalAttempts}
                    </div>
                    <div className="text-sm text-gray-600">Total Attempts</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600 mb-1">
                      {stats.averageScore}%
                    </div>
                    <div className="text-sm text-gray-600">Average Score</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center">
              Delete Quiz?
            </h3>
            <p className="text-gray-600 mb-2 text-center">
              Are you sure you want to delete{" "}
              <strong>"{deleteModal.title}"</strong>?
            </p>
            <p className="text-sm text-gray-500 mb-6 text-center">
              This action cannot be undone. All quiz data and student attempts
              will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                disabled={deleting}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCreatedQuizzesPage;
