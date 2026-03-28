/* eslint-disable no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  CheckCircle,
  FileText,
  Upload,
  Trophy,
  AlertCircle,
  Clock,
  Loader,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "../ui/Header";
import { quizAPI } from "../../api/quiz";
import { fileAPI } from "../../api/files";
import { analyticsAPI } from "../../api/analytics";
import { attemptAPI } from "../../api/attempts";

const RecentActivityPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [visibleActivities, setVisibleActivities] = useState(10);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    quizzes: 0,
    uploads: 0,
    achievements: 0,
    total: 0,
  });

  const tabs = [
    { id: "all", label: "All Activities" },
    { id: "quizzes", label: "Quizzes" },
    { id: "uploads", label: "Uploads" },
    { id: "achievements", label: "Achievements" },
  ];

  // Helper function to calculate time ago
  const getTimeAgo = (date) => {
    if (!date) return "Recently";

    const now = new Date();
    const past = new Date(date);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    }
    if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }
    if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }
    if (diffInSeconds < 2592000) {
      const weeks = Math.floor(diffInSeconds / 604800);
      return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
    }
    const months = Math.floor(diffInSeconds / 2592000);
    return `${months} month${months > 1 ? "s" : ""} ago`;
  };

  // Transform quiz data to activity format
  const transformQuizToActivity = (quiz) => {
    return {
      id: `quiz_${quiz._id || quiz.id}`,
      type: "quiz_generated",
      icon: "FileText",
      iconColor: "bg-blue-100",
      iconTextColor: "text-blue-600",
      title: `Generated "${quiz.title || "New Quiz"}"`,
      description: `Created quiz with ${quiz.numQuestions || 0} questions`,
      timeAgo: getTimeAgo(
        quiz.createdAt || quiz.createdAt || quiz.date || new Date(),
      ),
      timestamp: quiz.createdAt || quiz.createdAt || quiz.date,
      category: "quizzes",
      quizData: quiz,
    };
  };

  // Transform file data to activity format
  const transformFileToActivity = (file) => {
    return {
      id: `file_${file._id || file.id}`,
      type: "upload",
      icon: "Upload",
      iconColor: "bg-purple-100",
      iconTextColor: "text-purple-600",
      title: `Uploaded ${file.originalName || file.name || file.filename || "file"}`,
      description: `Subject: ${file.subject || "General"}`,
      timeAgo: getTimeAgo(
        file.uploadedAt ||
          file.createdAt ||
          file.created_at ||
          file.date ||
          new Date(),
      ),
      timestamp:
        file.uploadedAt || file.createdAt || file.created_at || file.date,
      category: "uploads",
      fileData: file,
    };
  };

  // Transform attempt data to activity format
  const transformAttemptToActivity = (attempt) => {
    const score = attempt.score || attempt.finalScore || 0;
    let icon = "CheckCircle";
    let iconColor = "bg-green-100";
    let iconTextColor = "text-green-600";

    // Change icon for low scores
    if (score < 70) {
      icon = "AlertCircle";
      iconColor = "bg-red-100";
      iconTextColor = "text-red-600";
    } else if (score >= 90) {
      icon = "Trophy";
      iconColor = "bg-yellow-100";
      iconTextColor = "text-yellow-600";
    }

    return {
      id: `attempt_${attempt._id || attempt.id}`,
      type: "quiz_completed",
      icon: icon,
      iconColor: iconColor,
      iconTextColor: iconTextColor,
      title: `Completed "${attempt.quizTitle || attempt.quizName || "Quiz"}"`,
      description: `Scored ${score}%${score < 70 ? " - Needs review" : ""}`,
      timeAgo: getTimeAgo(
        attempt.completedAt ||
          attempt.submittedAt ||
          attempt.updatedAt ||
          attempt.date ||
          new Date(),
      ),
      timestamp:
        attempt.completedAt ||
        attempt.submittedAt ||
        attempt.updatedAt ||
        attempt.date,
      category: "quizzes",
      attemptData: attempt,
    };
  };

  // Mock achievements data (since we don't have API)
  const getMockAchievements = () => {
    // Check if we have quiz attempts to generate realistic achievements
    const quizCount = activities.filter(
      (a) => a.category === "quizzes" && a.type === "quiz_completed",
    ).length;

    const achievements = [];

    if (quizCount >= 1) {
      achievements.push({
        id: "ach_first_quiz",
        type: "achievement",
        icon: "Trophy",
        iconColor: "bg-yellow-100",
        iconTextColor: "text-yellow-600",
        title: "First Quiz Completed!",
        description: "You completed your first quiz on QuizGenie",
        timeAgo: "Recently",
        timestamp: new Date().toISOString(),
        category: "achievements",
      });
    }

    if (quizCount >= 5) {
      achievements.push({
        id: "ach_quiz_master",
        type: "achievement",
        icon: "Trophy",
        iconColor: "bg-yellow-100",
        iconTextColor: "text-yellow-600",
        title: "Quiz Master!",
        description: "Completed 5 quizzes on QuizGenie",
        timeAgo: "Recently",
        timestamp: new Date().toISOString(),
        category: "achievements",
      });
    }

    // Default achievement if none earned yet
    if (achievements.length === 0) {
      achievements.push({
        id: "ach_welcome",
        type: "achievement",
        icon: "Trophy",
        iconColor: "bg-yellow-100",
        iconTextColor: "text-yellow-600",
        title: "Welcome to QuizGenie!",
        description: "Start your learning journey by taking your first quiz",
        timeAgo: "Just now",
        timestamp: new Date().toISOString(),
        category: "achievements",
      });
    }

    return achievements;
  };

  // Fetch all activities from multiple sources
  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const allActivities = [];
      const errors = [];

      // 1. Fetch quizzes (quiz generation activities)
      try {
        const quizzesResponse = await quizAPI.getMyQuizzes();
        const quizzes = quizzesResponse.data || quizzesResponse.quizzes || [];
        if (Array.isArray(quizzes)) {
          quizzes.forEach((quiz) => {
            allActivities.push(transformQuizToActivity(quiz));
          });
        }
      } catch (quizError) {
        errors.push(`Quizzes: ${quizError.message}`);
        console.warn("Failed to fetch quizzes:", quizError);
      }

      // 2. Fetch files (upload activities)
      try {
        const filesResponse = await fileAPI.getMyFiles();
        const files = filesResponse.data || filesResponse.files || [];
        if (Array.isArray(files)) {
          files.forEach((file) => {
            allActivities.push(transformFileToActivity(file));
          });
        }
      } catch (fileError) {
        errors.push(`Files: ${fileError.message}`);
        console.warn("Failed to fetch files:", fileError);
      }

      // 3. Fetch quiz attempts (quiz completion activities)
      try {
        const attemptsResponse = await attemptAPI.getMyAttempts();
        const attempts =
          attemptsResponse.data || attemptsResponse.attempts || [];
        if (Array.isArray(attempts)) {
          attempts.forEach((attempt) => {
            if (
              attempt.status === "completed" ||
              attempt.status === "submitted"
            ) {
              allActivities.push(transformAttemptToActivity(attempt));
            }
          });
        }
      } catch (attemptError) {
        errors.push(`Attempts: ${attemptError.message}`);
        console.warn("Failed to fetch attempts:", attemptError);
      }

      // 4. Sort activities by timestamp (newest first)
      allActivities.sort((a, b) => {
        const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return timeB - timeA;
      });

      // 5. Add achievements (based on actual data)
      const achievements = getMockAchievements();
      allActivities.push(...achievements);

      // 6. Re-sort with achievements
      allActivities.sort((a, b) => {
        const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return timeB - timeA;
      });

      // 7. Calculate statistics
      const quizCount = allActivities.filter(
        (a) => a.category === "quizzes",
      ).length;
      const uploadCount = allActivities.filter(
        (a) => a.category === "uploads",
      ).length;
      const achievementCount = allActivities.filter(
        (a) => a.category === "achievements",
      ).length;

      setActivities(allActivities);
      setStats({
        quizzes: quizCount,
        uploads: uploadCount,
        achievements: achievementCount,
        total: allActivities.length,
      });

      // 8. Show warnings if some APIs failed but we have data
      if (errors.length > 0 && allActivities.length === 0) {
        setError(`Failed to load activities: ${errors.join(", ")}`);
      } else if (errors.length > 0) {
        console.warn("Partial data loaded with errors:", errors);
      }
    } catch (err) {
      console.error("Error fetching activities:", err);
      setError(
        "Failed to load activities. Please check your connection and try again.",
      );

      // Fallback to basic mock data if all APIs fail
      const fallbackData = [
        {
          id: "fallback_1",
          type: "quiz_generated",
          icon: "FileText",
          iconColor: "bg-blue-100",
          iconTextColor: "text-blue-600",
          title: "Welcome to QuizGenie!",
          description: "Upload your first file to generate a quiz",
          timeAgo: "Just now",
          category: "quizzes",
        },
      ];
      setActivities(fallbackData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const filteredActivities =
    activeTab === "all"
      ? activities
      : activities.filter((activity) => activity.category === activeTab);

  const displayedActivities = filteredActivities.slice(0, visibleActivities);
  const hasMore = visibleActivities < filteredActivities.length;

  const loadMore = () => {
    setVisibleActivities((prev) => prev + 10);
  };

  const handleBackClick = () => {
    navigate("/dashboard");
  };

  const handleRetry = () => {
    setVisibleActivities(10);
    fetchActivities();
  };

  const iconMap = {
    CheckCircle,
    FileText,
    Upload,
    Trophy,
    AlertCircle,
  };

  // Handle activity click (optional - for future enhancements)
  const handleActivityClick = (activity) => {
    if (activity.type === "quiz_completed" && activity.attemptData) {
      navigate(
        `/attempts/${activity.attemptData._id || activity.attemptData.id}/results`,
      );
    } else if (activity.type === "quiz_generated" && activity.quizData) {
      navigate(`/quiz/${activity.quizData._id || activity.quizData.id}`);
    } else if (activity.type === "upload" && activity.fileData) {
      navigate(`/files/${activity.fileData._id || activity.fileData.id}`);
    }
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

        {/* Page Header with Refresh Button */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Recent Activity
            </h1>
            <p className="text-gray-600">
              Track all your learning activities and achievements
            </p>
          </div>
          <button
            onClick={handleRetry}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600">Loading your activities...</p>
            <p className="text-sm text-gray-500 mt-2">
              Fetching data from multiple sources
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="font-bold text-red-800">
                Error Loading Activities
              </h3>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="flex gap-3">
              <button
                onClick={handleRetry}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate("/upload")}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Upload First File
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {!loading && !error && (
          <>
            {/* Tabs */}
            <div className="mb-6 overflow-x-auto scrollbar-hide">
              <div className="flex gap-2 min-w-max md:min-w-0">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setVisibleActivities(10);
                    }}
                    className={`px-4 md:px-6 py-2 rounded-lg font-semibold text-sm md:text-base transition whitespace-nowrap ${
                      activeTab === tab.id
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {tab.label}
                    <span className="ml-2 px-1.5 py-0.5 text-xs bg-gray-100 rounded-full">
                      {activeTab === tab.id || tab.id === "all"
                        ? stats[tab.id === "all" ? "total" : tab.id]
                        : activities.filter((a) => a.category === tab.id)
                            .length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Activity List */}
            <div className="space-y-4">
              {displayedActivities.map((activity) => {
                const IconComponent = iconMap[activity.icon];
                return (
                  <div
                    key={activity.id}
                    onClick={() => handleActivityClick(activity)}
                    className={`bg-white rounded-xl p-4 md:p-6 shadow-sm hover:shadow-md transition cursor-pointer ${
                      activity.type === "achievement"
                        ? "border-2 border-yellow-200"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div
                        className={`w-10 h-10 md:w-12 md:h-12 ${activity.iconColor} rounded-xl flex items-center justify-center shrink-0`}
                      >
                        <IconComponent
                          className={`w-5 h-5 md:w-6 md:h-6 ${activity.iconTextColor}`}
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 mb-1 text-sm md:text-base">
                          {activity.title}
                          {activity.type === "achievement" && (
                            <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                              Achievement
                            </span>
                          )}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {activity.description}
                        </p>
                      </div>

                      {/* Time */}
                      <div className="flex items-center gap-1 text-gray-500 text-xs md:text-sm shrink-0">
                        <Clock className="w-3 h-3 md:w-4 md:h-4" />
                        <span className="hidden md:inline">
                          {activity.timeAgo}
                        </span>
                        <span className="md:hidden">
                          {activity.timeAgo.replace(" ago", "")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  className="px-8 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition"
                >
                  Load More Activities (
                  {filteredActivities.length - visibleActivities} remaining)
                </button>
              </div>
            )}

            {/* Empty State */}
            {displayedActivities.length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No activities yet
                </h3>
                <p className="text-gray-600 mb-4">
                  Your {activeTab === "all" ? "" : activeTab} activities will
                  appear here once you start using QuizGenie.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => navigate("/upload")}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                  >
                    Upload Your First File
                  </button>
                  <button
                    onClick={() => navigate("/quiz")}
                    className="px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Browse Public Quizzes
                  </button>
                </div>
              </div>
            )}

            {/* Activity Summary */}
            <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Activity Summary
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {stats.quizzes}
                  </div>
                  <div className="text-sm text-gray-600">Quiz Activities</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-1">
                    {stats.uploads}
                  </div>
                  <div className="text-sm text-gray-600">Files Uploaded</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-1">
                    {stats.achievements}
                  </div>
                  <div className="text-sm text-gray-600">Achievements</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-1">
                    {stats.total}
                  </div>
                  <div className="text-sm text-gray-600">Total Activities</div>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500 text-center">
                  Last updated:{" "}
                  {new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default RecentActivityPage;
