/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import Header from "../ui/Header";
import Card from "../ui/Card";
import {
  TrendingUp,
  Users,
  Clipboard,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus,
  Loader,
  AlertCircle,
  BarChart3,
  Target,
  CheckCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import { analyticsAPI } from "../../api/analytics";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const { StatCard } = Card;

const QuizAnalyticsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [performanceTrends, setPerformanceTrends] = useState([]);
  const [subjectPerformance, setSubjectPerformance] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [quizStats, setQuizStats] = useState([]);
  const [creatorStats, setCreatorStats] = useState({
    totalQuizzesCreated: 0,
    totalAttempts: 0,
    uniqueStudents: 0,
    averageCompletionRate: 0,
  });

  // Fetch analytics data for quiz creator
  useEffect(() => {
    const fetchCreatorAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch creator dashboard analytics
        const dashboardResponse = await analyticsAPI.getCreatorDashboard();
        console.log("Creator dashboard data:", dashboardResponse);

        if (dashboardResponse.success && dashboardResponse.data) {
          const data = dashboardResponse.data;
          setDashboardData(data);

          // Set creator stats
          setCreatorStats({
            totalQuizzesCreated: data.overview?.totalQuizzesCreated || 0,
            totalAttempts: data.overview?.totalAttempts || 0,
            uniqueStudents: data.overview?.uniqueStudents || 0,
            averageCompletionRate: data.overview?.completionRate || 0,
          });

          // Process performance trends of quiz takers
          if (data.performanceTrends && Array.isArray(data.performanceTrends)) {
            const formattedTrends = data.performanceTrends.map(
              (trend, index) => ({
                period: trend.period || `Week ${index + 1}`,
                score: trend.averageScore || 0,
                attempts: trend.totalAttempts || 0,
              }),
            );
            setPerformanceTrends(formattedTrends.slice(-6)); // Last 6 periods
          }

          // Process subject performance of quiz takers
          if (
            data.subjectPerformance &&
            Array.isArray(data.subjectPerformance)
          ) {
            const formattedSubjects = data.subjectPerformance.map(
              (subject) => ({
                name: subject.subject || "General",
                value: subject.averageScore || 0,
                totalAttempts: subject.totalAttempts || 0,
                color: getSubjectColor(subject.subject),
              }),
            );
            setSubjectPerformance(formattedSubjects);
          }

          // Process quiz statistics
          if (data.quizStats && Array.isArray(data.quizStats)) {
            const formattedStats = data.quizStats.map((quiz, index) => ({
              week: quiz.quizTitle || `Quiz ${index + 1}`,
              completion: quiz.completedAttempts || 0,
              participation: quiz.participationRate || 0,
              averageScore: quiz.averageScore || 0,
            }));
            setQuizStats(formattedStats);
          }
        }

        // Fetch leaderboard for quiz takers
        try {
          const leaderboardResponse =
            await analyticsAPI.getCreatorLeaderboard();
          if (leaderboardResponse.success && leaderboardResponse.data) {
            const formattedLeaderboard = leaderboardResponse.data.map(
              (student, index) => ({
                rank: index + 1,
                name:
                  `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
                  student.email?.split("@")[0] ||
                  "Anonymous",
                email: student.email || "",
                course: student.course || "General",
                score: student.score || student.averageScore || 0,
                trend: calculateTrend(
                  student.previousScore,
                  student.score || student.averageScore,
                ),
                quizzesTaken: student.quizzesTaken || student.totalQuizzes || 0,
                lastActivity: formatLastActivity(student.lastActivity),
                avatar: getInitials(student.firstName, student.lastName),
                improvement:
                  (student.score || student.averageScore) -
                  (student.previousScore ||
                    student.score ||
                    student.averageScore ||
                    0),
              }),
            );
            setLeaderboard(formattedLeaderboard.slice(0, 10));
          }
        } catch (leaderboardError) {
          console.warn("Could not fetch leaderboard:", leaderboardError);
          // Set empty leaderboard
          setLeaderboard([]);
        }
      } catch (error) {
        console.error("Error fetching creator analytics:", error);
        setError(error.response?.data?.message || "Failed to load analytics");
        toast.error("Failed to load analytics data");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchCreatorAnalytics();
    } else {
      setError("You need to be logged in to view analytics");
      setLoading(false);
    }
  }, [user]);

  // Helper functions
  const getSubjectColor = (subject) => {
    const colors = {
      "Computer Science": "#3B82F6",
      Mathematics: "#10B981",
      Science: "#EF4444",
      History: "#F59E0B",
      English: "#8B5CF6",
      Physics: "#EC4899",
      Chemistry: "#8B5CF6",
      Biology: "#10B981",
      General: "#6B7280",
    };
    return colors[subject] || "#6B7280";
  };

  const calculateTrend = (previousScore, currentScore) => {
    if (!previousScore || previousScore === 0) return "stable";
    const change = ((currentScore - previousScore) / previousScore) * 100;
    if (change > 5) return "up";
    if (change < -5) return "down";
    return "stable";
  };

  const formatLastActivity = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      if (diffHours < 1) return "Just now";
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffHours < 168) return `${Math.floor(diffHours / 24)}d ago`;
      return "Over a week ago";
    } catch (error) {
      return "Recently";
    }
  };

  const getInitials = (firstName, lastName) => {
    if (!firstName && !lastName) return "??";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  // Calculate stats from creator dashboard data
  const calculateStats = () => {
    if (!dashboardData || !dashboardData.overview) {
      return [
        {
          icon: BarChart3,
          title: "Total Attempts",
          value: "0",
          change: "No data",
          bgColor: "bg-blue-100",
          iconColor: "text-blue-600",
        },
        {
          icon: Users,
          title: "Unique Students",
          value: "0",
          change: "No data",
          bgColor: "bg-cyan-100",
          iconColor: "text-cyan-600",
        },
        {
          icon: Target,
          title: "Avg. Score",
          value: "0%",
          change: "No data",
          bgColor: "bg-green-100",
          iconColor: "text-green-600",
        },
        {
          icon: CheckCircle,
          title: "Completion Rate",
          value: "0%",
          change: "No data",
          bgColor: "bg-yellow-100",
          iconColor: "text-yellow-600",
        },
      ];
    }

    const overview = dashboardData.overview;

    return [
      {
        icon: BarChart3,
        title: "Total Attempts",
        value: overview.totalAttempts?.toString() || "0",
        change: overview.attemptsChange
          ? `${overview.attemptsChange > 0 ? "+" : ""}${overview.attemptsChange}%`
          : "No change",
        bgColor: "bg-blue-100",
        iconColor: "text-blue-600",
      },
      {
        icon: Users,
        title: "Unique Students",
        value: overview.uniqueStudents?.toString() || "0",
        change: overview.studentsChange
          ? `${overview.studentsChange > 0 ? "+" : ""}${overview.studentsChange}%`
          : "No change",
        bgColor: "bg-cyan-100",
        iconColor: "text-cyan-600",
      },
      {
        icon: Target,
        title: "Avg. Score",
        value: `${overview.averageScore || 0}%`,
        change: overview.scoreChange
          ? `${overview.scoreChange > 0 ? "+" : ""}${overview.scoreChange}%`
          : "No change",
        bgColor: "bg-green-100",
        iconColor: "text-green-600",
      },
      {
        icon: CheckCircle,
        title: "Completion Rate",
        value: `${overview.completionRate || 0}%`,
        change: overview.completionChange
          ? `${overview.completionChange > 0 ? "+" : ""}${overview.completionChange}%`
          : "No change",
        bgColor: "bg-yellow-100",
        iconColor: "text-yellow-600",
      },
    ];
  };

  // Get question performance data from creator dashboard
  const getQuestionPerformance = () => {
    if (!dashboardData || !dashboardData.questionPerformance) {
      return [
        {
          question: "No questions available",
          correctRate: 0,
          description: "Create quizzes to see question performance data",
          color: "#6B7280",
        },
      ];
    }

    return dashboardData.questionPerformance.map((q, index) => ({
      question:
        q.questionText?.substring(0, 50) +
          (q.questionText?.length > 50 ? "..." : "") || `Question ${index + 1}`,
      correctRate: q.correctRate || 0,
      description: q.difficulty
        ? `Difficulty: ${q.difficulty}`
        : "General question",
      color: getDifficultyColor(q.difficulty),
    }));
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: "#10B981",
      medium: "#F59E0B",
      hard: "#EF4444",
    };
    return colors[difficulty?.toLowerCase()] || "#6B7280";
  };

  const getRankBadgeColor = (rank) => {
    switch (rank) {
      case 1:
        return "bg-yellow-500";
      case 2:
        return "bg-gray-400";
      case 3:
        return "bg-orange-500";
      default:
        return "bg-gray-300";
    }
  };

  const getTrendIcon = (trend) => {
    if (trend === "up") return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (trend === "down") return <ArrowDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="text-center py-20">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading creator analytics data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="text-center py-20">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Error Loading Analytics
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statsData = calculateStats();
  const questionPerformanceData = getQuestionPerformance();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-2">
            Your Quiz Analytics Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back, {user?.firstName || "Creator"}! Here's how students
            are performing on your quizzes.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              Quizzes Created: {creatorStats.totalQuizzesCreated}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              Total Attempts: {creatorStats.totalAttempts}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
              Unique Students: {creatorStats.uniqueStudents}
            </span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-4 mb-8">
          <div className="flex md:contents gap-3 sm:gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {statsData.map((stat, index) => (
              <div
                key={index}
                className="shrink-0 w-[80vw] sm:w-[60vw] md:w-auto snap-center"
              >
                <StatCard {...stat} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">
          {/* Performance Trends */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Student Performance Trends
            </h2>
            <p className="text-gray-600 text-sm mb-6">
              Average scores of students over time
            </p>
            {performanceTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={performanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "score") return [`${value}%`, "Avg. Score"];
                      if (name === "attempts") return [value, "Attempts"];
                      return [value, name];
                    }}
                    labelFormatter={(label) => `Period: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#3B82F6"
                    fill="#3B82F6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                    name="Average Score"
                  />
                  <Line
                    type="monotone"
                    dataKey="attempts"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: "#10B981", r: 4 }}
                    name="Attempts"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">
                  No performance data available. Create and publish quizzes to
                  see trends.
                </p>
              </div>
            )}
          </div>

          {/* Subject Performance */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Subject Performance
            </h2>
            <p className="text-gray-600 text-sm mb-6">
              Average scores by subject across your quizzes
            </p>
            {subjectPerformance.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectPerformance}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {subjectPerformance.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => {
                        if (name === "value")
                          return [`${value}%`, "Avg. Score"];
                        return [value, name];
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">
                  No subject performance data available
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Top Performing Students */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Top Performing Students
              </h2>
              <p className="text-gray-600 text-sm">
                Students who performed best on your quizzes
              </p>
            </div>
            {leaderboard.length > 0 && (
              <button className="text-blue-600 text-sm font-medium hover:underline hidden md:block">
                View All →
              </button>
            )}
          </div>

          {leaderboard.length > 0 ? (
            <>
              {/* Mobile View */}
              <div className="md:hidden space-y-4">
                {leaderboard.slice(0, 5).map((student) => (
                  <div
                    key={student.rank}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-8 h-8 ${getRankBadgeColor(
                          student.rank,
                        )} text-white rounded-full flex items-center justify-center font-bold text-sm`}
                      >
                        {student.rank}
                      </div>
                      <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {student.avatar}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {student.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {student.course}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-green-600">
                          {student.score}%
                        </span>
                        {getTrendIcon(student.trend)}
                        {student.improvement !== 0 && (
                          <span
                            className={`text-sm ${student.improvement > 0 ? "text-green-600" : "text-red-600"}`}
                          >
                            {student.improvement > 0 ? "+" : ""}
                            {student.improvement.toFixed(1)}%
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-600">
                        {student.lastActivity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                        Rank
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                        Student
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                        Avg. Score
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                        Quizzes Taken
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                        Last Activity
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((student) => (
                      <tr
                        key={student.rank}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="py-4 px-4">
                          <div
                            className={`w-8 h-8 ${getRankBadgeColor(
                              student.rank,
                            )} text-white rounded-full flex items-center justify-center font-bold text-sm`}
                          >
                            {student.rank}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                              {student.avatar}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {student.name}
                              </p>
                              <p className="text-sm text-gray-600">
                                {student.course}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-green-600">
                              {student.score}%
                            </span>
                            {getTrendIcon(student.trend)}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-gray-900">
                            {student.quizzesTaken}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-gray-600">
                            {student.lastActivity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-500">
                No student data available. Share your quizzes with students to
                see performance data.
              </p>
            </div>
          )}

          {leaderboard.length > 0 && (
            <button className="text-blue-600 text-sm font-medium hover:underline md:hidden mt-4 w-full text-center">
              View All →
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Question Performance Analysis */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Question Performance Analysis
            </h2>
            <p className="text-gray-600 text-sm mb-6">
              Most challenging questions across your quizzes
            </p>
            <div className="space-y-4">
              {questionPerformanceData.map((q, index) => (
                <div
                  key={index}
                  className="border-b border-gray-100 pb-4 last:border-0"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {q.question}
                    </h3>
                    <span
                      className="text-lg font-bold"
                      style={{ color: q.color }}
                    >
                      {q.correctRate}% correct
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{q.description}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${q.correctRate}%`,
                        backgroundColor: q.color,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Engagement Trends */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Quiz Engagement Trends
            </h2>
            <p className="text-gray-600 text-sm mb-6">
              Completion rates and average scores per quiz
            </p>
            {quizStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={quizStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis
                    yAxisId="left"
                    domain={[0, 100]}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "completion" || name === "participation")
                        return [
                          `${value}%`,
                          name === "completion"
                            ? "Completion Rate"
                            : "Participation",
                        ];
                      if (name === "averageScore")
                        return [`${value}%`, "Avg. Score"];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="completion"
                    fill="#3B82F6"
                    name="Completion Rate"
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="participation"
                    fill="#06B6D4"
                    name="Participation Rate"
                    radius={[8, 8, 0, 0]}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="averageScore"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: "#10B981", r: 4 }}
                    name="Avg. Score"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">No engagement data available</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizAnalyticsPage;
