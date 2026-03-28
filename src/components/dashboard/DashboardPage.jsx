/* eslint-disable no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../ui/Header";
import {
  FileText,
  Clipboard,
  TrendingUp,
  Clock,
  Upload,
  Lightbulb,
  CheckCircle,
  RefreshCw,
  Users,
  Target,
} from "lucide-react";
import Button from "../ui/Button";
import Card from "../ui/Card";
import LearningGoals from "./LearningGoals";
import PerformanceTrends from "./PerformanceTrends";
import SubjectPerformance from "./SubjectPerformance";
import ActivityOverview from "./ActivityOverview";
import RecentQuizzes from "./RecentQuizzes";
import CreatedQuizzes from "./CreatedQuizzes";
import RecentActivity from "./RecentActivity";
import QuickActions from "./QuickActions";
import MotivationalQuote from "../motivational/MotivationalQuote";
import ChatRoom from "../chat/ChatRoom";
import StreakBadge from "../../streak/StreakBadge";
import { leaderboardAPI } from "../../api/leaderboard";
import { analyticsAPI } from "../../api/analytics";
import { attemptAPI } from "../../api/attempts";
import { quizAPI } from "../../api/quiz";
import { useAuth } from "../../context/AuthContext";
import cacheManager, { CACHE_KEYS, CACHE_TTL } from "../../utils/cacheManager";
import toast from "react-hot-toast";

const { VariantButton } = Button;
const { StatCard } = Card;

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userDashboardData, setUserDashboardData] = useState(null);
  const [creatorDashboardData, setCreatorDashboardData] = useState(null);
  const [recentAttempts, setRecentAttempts] = useState([]);
  const [createdQuizzes, setCreatedQuizzes] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const fetchUserDashboardData = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) cacheManager.delete(CACHE_KEYS.DASHBOARD);
      const data = await cacheManager.getOrFetch(
        CACHE_KEYS.DASHBOARD,
        () => analyticsAPI.getDashboard(),
        CACHE_TTL.LONG,
      );
      setUserDashboardData(data);
    } catch (error) {
      console.error("User dashboard fetch error:", error);
    }
  }, []);

  const fetchCreatorDashboardData = useCallback(
    async (forceRefresh = false) => {
      try {
        const cacheKey = `${CACHE_KEYS.DASHBOARD}_creator`;
        if (forceRefresh) cacheManager.delete(cacheKey);
        const data = await cacheManager.getOrFetch(
          cacheKey,
          () => analyticsAPI.getCreatorDashboard(),
          CACHE_TTL.LONG,
        );
        setCreatorDashboardData(data);
      } catch (error) {
        console.error("Creator dashboard fetch error:", error);
      }
    },
    [],
  );

  const fetchRecentAttempts = useCallback(async () => {
    try {
      const data = await cacheManager.getOrFetch(
        CACHE_KEYS.ATTEMPTS,
        () => attemptAPI.getMyAttempts({ limit: 5 }),
        CACHE_TTL.SHORT,
      );
      const attempts = data?.attempts || data?.data?.attempts || [];
      setRecentAttempts(attempts.slice(0, 5));
    } catch (error) {
      console.error("Recent attempts fetch error:", error);
      setRecentAttempts([]);
    }
  }, []);

  const fetchCreatedQuizzes = useCallback(async () => {
    try {
      const data = await cacheManager.getOrFetch(
        CACHE_KEYS.QUIZZES,
        () => quizAPI.getMyQuizzes({ limit: 5 }),
        CACHE_TTL.MEDIUM,
      );
      const quizzes = data?.quizzes || data?.data?.quizzes || [];
      setCreatedQuizzes(quizzes.slice(0, 5));
    } catch (error) {
      console.error("Created quizzes fetch error:", error);
      setCreatedQuizzes([]);
    }
  }, []);

  const fetchDashboardData = useCallback(
    async (forceRefresh = false) => {
      try {
        setRefreshing(forceRefresh);
        setLoading(true);
        await Promise.all([
          fetchUserDashboardData(forceRefresh),
          fetchCreatorDashboardData(forceRefresh),
        ]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchUserDashboardData, fetchCreatorDashboardData],
  );

  const fetchRecentActivity = useCallback(async () => {
    try {
      const activities = [];
      recentAttempts.slice(0, 2).forEach((attempt) => {
        activities.push({
          id: `attempt-${attempt._id}`,
          icon: CheckCircle,
          title: "Completed quiz",
          description: `Scored ${attempt.score || 0}% on "${attempt.quizTitle || "a quiz"}"`,
          time: getTimeAgo(attempt.completedAt || attempt.createdAt),
          color: "#10B981",
        });
      });

      const quizzesData = await cacheManager.getOrFetch(
        CACHE_KEYS.QUIZZES,
        () => quizAPI.getMyQuizzes({ limit: 5 }),
        CACHE_TTL.MEDIUM,
      );
      quizzesData.quizzes?.slice(0, 1).forEach((quiz) => {
        activities.push({
          id: `quiz-${quiz._id}`,
          icon: Lightbulb,
          title: "Generated new quiz",
          description: `Created "${quiz.title}" quiz`,
          time: getTimeAgo(quiz.createdAt),
          color: "#3B82F6",
        });
      });

      if (creatorDashboardData?.data?.overview) {
        const { totalAttempts, uniqueStudents } =
          creatorDashboardData.data.overview;
        if (totalAttempts > 0) {
          activities.push({
            id: "creator-stats",
            icon: Users,
            title: "Quiz Analytics",
            description: `${uniqueStudents} students attempted your quizzes`,
            time: "Today",
            color: "#8B5CF6",
          });
        }
      }
      setRecentActivity(activities.slice(0, 3));
    } catch (error) {
      console.error("Recent activity fetch error:", error);
      setRecentActivity([]);
    }
  }, [recentAttempts, creatorDashboardData]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
      fetchRecentAttempts();
      fetchCreatedQuizzes();
    }
  }, [user, fetchDashboardData, fetchRecentAttempts, fetchCreatedQuizzes]);

  useEffect(() => {
    if (user && (userDashboardData || creatorDashboardData)) {
      fetchRecentActivity();
    }
  }, [user, userDashboardData, creatorDashboardData, fetchRecentActivity]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchUserDashboardData();
        fetchRecentAttempts();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchUserDashboardData, fetchRecentAttempts]);

  const handleRefresh = () => {
    fetchDashboardData(true);
    fetchRecentAttempts();
    fetchCreatedQuizzes();
    toast.success("Dashboard refreshed!");
  };

  const handleViewAll = (type) => {
    const routes = {
      recentQuizzes: "/recent-quizzes",
      createdQuizzes: "/my-quizzes",
      recentActivity: "/recent-activity",
    };
    navigate(routes[type]);
  };

  const statsData = [
    {
      icon: FileText,
      title: "Quizzes Generated",
      value:
        creatorDashboardData?.data?.overview?.totalQuizzesCreated?.toString() ||
        userDashboardData?.data?.createdQuizzes?.length?.toString() ||
        "0",
      change: creatorDashboardData?.data?.overview?.scoreChange
        ? `${creatorDashboardData.data.overview.scoreChange > 0 ? "+" : ""}${creatorDashboardData.data.overview.scoreChange}%`
        : "+12%",
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      icon: creatorDashboardData?.data?.overview ? Users : Clipboard,
      title: creatorDashboardData?.data?.overview
        ? "Unique Students"
        : "Quizzes Taken",
      value: creatorDashboardData?.data?.overview
        ? (creatorDashboardData.data.overview.uniqueStudents || 0).toString()
        : (
            userDashboardData?.data?.user?.quizzesTaken ||
            userDashboardData?.data?.recentAttempts?.length ||
            "0"
          ).toString(),
      change: "+8%",
      bgColor: "bg-cyan-100",
      iconColor: "text-cyan-600",
    },
    {
      icon: TrendingUp,
      title: "Average Score",
      value: creatorDashboardData?.data?.overview
        ? `${Math.round(creatorDashboardData.data.overview.averageScore || 0)}%`
        : `${Math.round(userDashboardData?.data?.user?.averageScore || 0)}%`,
      change: "+5%",
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      icon: Clock,
      title: "Time Saved",
      value: formatTimeSaved(
        creatorDashboardData?.data?.overview?.totalQuizzesCreated ||
          userDashboardData?.data?.createdQuizzes?.length ||
          0,
      ),
      change: "This week",
      bgColor: "bg-orange-100",
      iconColor: "text-orange-600",
      isTime: true,
    },
  ];

  const performanceData = creatorDashboardData?.data?.performanceTrends
    ? creatorDashboardData.data.performanceTrends.map((trend, index) => ({
        week: trend.period || `Week ${index + 1}`,
        quizScores: trend.averageScore || 0,
        averageScore: trend.averageScore || 0,
      }))
    : userDashboardData?.data?.trends?.map((trend, index) => ({
        week: trend.date || `Week ${index + 1}`,
        quizScores: trend.score || 0,
        averageScore: trend.score || 0,
      })) || [];

  const subjectData = creatorDashboardData?.data?.subjectPerformance
    ? creatorDashboardData.data.subjectPerformance.map((subject) => ({
        subject: subject.subject || "General",
        score: Math.round(subject.averageScore || 0),
      }))
    : userDashboardData?.data?.subjectPerformance?.map((subject) => ({
        subject: subject.subject || "General",
        score: Math.round(subject.averageScore || 0),
      })) || [];

  const activityData = [
    {
      name: "Quizzes Created",
      value:
        creatorDashboardData?.data?.overview?.totalQuizzesCreated ||
        userDashboardData?.data?.createdQuizzes?.length ||
        0,
      color: "#3B82F6",
    },
    {
      name: "Quizzes Attempted",
      value:
        userDashboardData?.data?.user?.quizzesTaken ||
        userDashboardData?.data?.recentAttempts?.length ||
        0,
      color: "#10B981",
    },
    {
      name: "Total Attempts",
      value: creatorDashboardData?.data?.overview?.totalAttempts || 0,
      color: "#A855F7",
    },
  ].filter((item) => item.value > 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Welcome Section */}
        <div className="mb-6 sm:mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1">
              Welcome back, {user?.firstName || "User"}! 👋
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Track your learning progress and quiz activities
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="shrink-0 flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 text-sm"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Stats Cards — horizontal scroll on mobile */}
        <div className="mb-6 sm:mb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {statsData.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-5 sm:space-y-6">
            {/* Streak Card */}
            {user?.streak?.current >= 1 && (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-amber-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-gray-700">
                    Study Streak
                  </span>
                  <StreakBadge streak={user.streak.current} size="sm" />
                </div>
                <p className="text-xs text-gray-400">
                  Longest streak: {user.streak.longest || user.streak.current}{" "}
                  days
                </p>
              </div>
            )}

            {/* Daily Motivational Quote */}
            <MotivationalQuote variant="dashboard" />
            <QuickActions />
            <LearningGoals />

            {/* Leaderboard CTA */}
            <div
              onClick={() => navigate("/leaderboard")}
              className="bg-linear-to-br from-blue-600 to-indigo-700 rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition group"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <span className="text-lg">🏆</span>
                </div>
                <span className="text-white font-semibold text-sm">
                  Leaderboard
                </span>
              </div>
              <p className="text-white/70 text-xs">
                See how you rank against other students globally
              </p>
            </div>

            {/* Flashcards CTA */}
            <div
              onClick={() => navigate("/flashcards")}
              className="bg-linear-to-br from-emerald-500 to-teal-600 rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <span className="text-lg">📚</span>
                </div>
                <span className="text-white font-semibold text-sm">
                  My Flashcards
                </span>
              </div>
              <p className="text-white/70 text-xs">
                Study with AI-generated flashcards from your notes
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-5 sm:space-y-6">
            <PerformanceTrends performanceData={performanceData} />
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              <SubjectPerformance subjectData={subjectData} />
              <ActivityOverview activityData={activityData} />
            </div>
          </div>
        </div>

        {/* Recent & Created Quizzes */}
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-8 mt-6 sm:mt-8">
          <RecentQuizzes
            recentQuizzes={recentAttempts}
            onViewAll={() => handleViewAll("recentQuizzes")}
          />
          <CreatedQuizzes
            createdQuizzes={createdQuizzes}
            onViewAll={() => handleViewAll("createdQuizzes")}
          />
        </div>

        {/* Recent Activity */}
        <RecentActivity
          recentActivity={recentActivity}
          onViewAll={() => handleViewAll("recentActivity")}
        />
      </main>

      {/* Floating Chat Button */}
      <ChatRoom mode="floating" />
    </div>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTimeAgo(date) {
  if (!date) return "Recently";
  try {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    return `${Math.floor(seconds / 604800)} weeks ago`;
  } catch {
    return "Recently";
  }
}

function formatTimeSaved(quizzesCreated) {
  const hoursSaved = (quizzesCreated || 0) * 2;
  if (hoursSaved < 1) return "< 1h";
  return `${hoursSaved}h`;
}

export default DashboardPage;
