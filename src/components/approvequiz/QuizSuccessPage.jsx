/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  Check,
  Copy,
  CheckCircle,
  Clock,
  Star,
  BarChart3,
  Share2,
  Eye,
  Plus,
  Lightbulb,
  Loader,
  AlertCircle,
  ExternalLink,
  Lock,
  Globe,
} from "lucide-react";
import { quizAPI } from "../../api/quiz";
import { analyticsAPI } from "../../api/analytics";
import toast from "react-hot-toast";

const { VariantButton } = Button;

const QuizSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const quizId = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [quizAnalytics, setQuizAnalytics] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Fetch quiz data
  useEffect(() => {
    const fetchQuizData = async () => {
      if (!quizId) {
        setError("Quiz ID is missing");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch quiz details
        const quizResponse = await quizAPI.getQuizById(quizId);
        console.log("Quiz Data:", quizResponse.data);

        if (quizResponse.success && quizResponse.data) {
          setQuizData(quizResponse.data);

          // Fetch analytics for this quiz
          try {
            const analyticsResponse =
              await analyticsAPI.getQuizAnalytics(quizId);
            if (analyticsResponse.success) {
              setQuizAnalytics(analyticsResponse.data);
            }
          } catch (analyticsError) {
            console.warn("Could not fetch analytics:", analyticsError);
            // Analytics are optional, continue without them
          }
        } else {
          setError(quizResponse.message || "Failed to load quiz data");
        }
      } catch (error) {
        console.error("Error fetching quiz data:", error);
        setError(error.response?.data?.message || "Failed to load quiz data");
        toast.error("Failed to load quiz data");
      } finally {
        setLoading(false);
      }
    };

    fetchQuizData();
  }, [quizId]);

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return "Recently";
    }
  };

  const handleCopyLink = () => {
    const quizLink = `${window.location.origin}/quiz/${quizId}`;
    navigator.clipboard.writeText(quizLink);
    setCopiedLink(true);
    toast.success("Quiz link copied to clipboard!");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    // From the console.log, I don't see accessCode in the data structure
    // Using a placeholder for now
    const placeholderCode = "QUIZ" + quizId?.slice(-4).toUpperCase();
    navigator.clipboard.writeText(placeholderCode);
    setCopiedCode(true);
    toast.success("Access code copied to clipboard!");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handlePreviewQuiz = () => {
    if (quizId) {
      navigate(`/quizreview/${quizId}`);
    }
  };

  const handleCreateAnotherQuiz = () => {
    navigate("/quiz");
  };

  const handleViewDashboard = () => {
    navigate("/dashboard");
  };

  const handleShareWithParticipants = () => {
    const shareText = `Take my quiz "${quizData?.title || "Quiz"}"`;
    const shareUrl = `${window.location.origin}/quiz/${quizId}`;

    // Generate a placeholder access code if quiz is private
    const placeholderCode =
      quizData?.visibility === "private"
        ? "QUIZ" + quizId?.slice(-4).toUpperCase()
        : null;

    const finalText = placeholderCode
      ? `${shareText} using access code: ${placeholderCode}\n\n${shareUrl}`
      : `${shareText}\n\n${shareUrl}`;

    if (navigator.share) {
      navigator.share({
        title: quizData?.title || "Quiz",
        text: finalText,
        url: shareUrl,
      });
    } else {
      navigator.clipboard.writeText(finalText);
      toast.success("Quiz details copied to clipboard!");
    }
  };

  // Get question types from quiz data
  const getQuestionTypes = () => {
    if (!quizData) return "Multiple Choice, True/False";

    const types = [];
    if (quizData.questionTypes?.multipleChoice > 0) {
      types.push("Multiple Choice");
    }
    if (quizData.questionTypes?.trueFalse > 0) {
      types.push("True/False");
    }
    if (quizData.questionTypes?.shortAnswer > 0) {
      types.push("Short Answer");
    }

    return types.join(", ") || "Multiple Choice, True/False";
  };

  // Get topics from quiz data
  const getKeyTopics = () => {
    if (!quizData)
      return [
        "Neural Network Architecture",
        "Backpropagation Algorithm",
        "Activation Functions",
        "Gradient Descent",
        "Deep Learning Concepts",
        "Loss Functions",
      ];

    // Use topics from quiz data
    if (quizData.topics && quizData.topics.length > 0) {
      return quizData.topics.slice(0, 6);
    }

    // Fallback based on title
    if (quizData.title) {
      const words = quizData.title.split(" ");
      return words.slice(0, Math.min(6, words.length));
    }

    // Default topics
    return [
      "General Knowledge",
      "Assessment",
      "Learning",
      "Study",
      "Review",
      "Quiz",
    ];
  };

  // Get stats from quiz data
  const getStats = () => {
    const stats = {
      completed: quizData?.stats?.totalAttempts || 0,
      averageTime: quizData?.stats?.averageTime
        ? `${Math.round(quizData.stats.averageTime / 60)}m`
        : "--",
      averageScore: quizData?.stats?.averageScore
        ? `${Math.round(quizData.stats.averageScore)}%`
        : "--",
    };

    // Use analytics if available
    if (quizAnalytics?.overview) {
      const overview = quizAnalytics.overview;
      stats.completed =
        overview.totalAttempts || overview.quizzesCompleted || stats.completed;
      stats.averageTime = overview.averageTime
        ? `${Math.round(overview.averageTime / 60)}m`
        : stats.averageTime;
      stats.averageScore = overview.averageScore
        ? `${Math.round(overview.averageScore)}%`
        : stats.averageScore;
    }

    return stats;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading quiz data...</p>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Error Loading Quiz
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

  const keyTopics = getKeyTopics();
  const quizLink = `${window.location.origin}/quiz/${quizId}`;
  const placeholderCode =
    quizData?.visibility === "private"
      ? "QUIZ" + quizId?.slice(-4).toUpperCase()
      : null;
  const stats = getStats();
  const questionTypes = getQuestionTypes();

  const nextSteps = [
    {
      number: 1,
      title: "Share quiz link with your students",
      description: "Students can access the quiz using the unique link",
    },
    {
      number: 2,
      title: "Monitor student progress",
      description: "Track completion rates and scores in real-time",
    },
    {
      number: 3,
      title: "Review analytics and insights",
      description: "Analyze performance data to improve teaching",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-xl md:text-4xl font-bold text-gray-900 mb-2">
            Quiz Successfully Created!
          </h1>
          <p className="text-sm md:text-base text-gray-600 mb-2">
            {quizData?.title || "Your quiz"} is now ready{" "}
            {quizData?.status === "published" ? "for students" : "for review"}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>Created on {formatDate(quizData?.createdAt)}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="order-2 md:order-1 lg:col-span-2 space-y-6">
            {/* Quiz Overview */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Quiz Overview
                </h2>
                <span
                  className={`px-3 py-1 text-sm font-medium rounded-full ${
                    quizData?.status === "published"
                      ? "bg-green-100 text-green-700"
                      : quizData?.status === "review"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {quizData?.status === "published"
                    ? "Active"
                    : quizData?.status === "review"
                      ? "In Review"
                      : "Draft"}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">Quiz Title:</h3>
                  <p className="font-semibold text-gray-900">
                    {quizData?.title || "Quiz from file(s)"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">
                    Question Types:
                  </h3>
                  <p className="font-semibold text-gray-900">{questionTypes}</p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">Course:</h3>
                  <p className="font-semibold text-gray-900">
                    {quizData?.course?.name || "General"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">Difficulty:</h3>
                  <p className="font-semibold text-gray-900">
                    {quizData?.settings?.difficulty?.charAt(0).toUpperCase() +
                      quizData?.settings?.difficulty?.slice(1) || "Mixed"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">
                    Total Questions:
                  </h3>
                  <p className="font-semibold text-gray-900">
                    {quizData?.totalQuestions ||
                      quizData?.questions?.length ||
                      10}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">Quiz ID:</h3>
                  <p className="font-semibold text-gray-900">
                    {quizId?.slice(-8).toUpperCase() || "QUIZ-001"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">Time Limit:</h3>
                  <p className="font-semibold text-gray-900">
                    {quizData?.settings?.timeLimit
                      ? `${quizData.settings.timeLimit} minutes`
                      : "45 minutes"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-600 mb-1">Visibility:</h3>
                  <p className="font-semibold text-gray-900 flex items-center gap-1">
                    {quizData?.visibility === "private" ? (
                      <>
                        <Lock className="w-4 h-4" />
                        Private
                      </>
                    ) : (
                      <>
                        <Globe className="w-4 h-4" />
                        Public
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Key Topics Covered */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Key Topics Covered
              </h2>
              <div className="flex flex-wrap gap-2">
                {keyTopics.map((topic, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg border border-blue-100"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <VariantButton
                onClick={handleShareWithParticipants}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <Share2 className="w-5 h-5" />
                <span>Share with participants</span>
              </VariantButton>
              <VariantButton
                variant="secondary"
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handlePreviewQuiz}
              >
                <Eye className="w-5 h-5" />
                <span>Preview Quiz</span>
              </VariantButton>
            </div>

            {/* What's Next */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  What's Next?
                </h2>
              </div>
              <div className="space-y-4">
                {nextSteps.map((step) => (
                  <div key={step.number} className="flex gap-4">
                    <div className="shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      {step.number}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {step.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <VariantButton
                variant="secondary"
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handleCreateAnotherQuiz}
              >
                <Plus className="w-5 h-5" />
                <span>Create Another Quiz</span>
              </VariantButton>
              <VariantButton
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handleViewDashboard}
              >
                <BarChart3 className="w-5 h-5" />
                <span>View Dashboard</span>
              </VariantButton>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="order-1 md:order-2 lg:col-span-1 space-y-6">
            {/* Share Options */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Share Options
              </h2>

              {/* Quiz Link */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quiz Link
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm text-gray-600 overflow-hidden">
                    <div className="truncate">{quizLink}</div>
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    {copiedLink ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <button
                  onClick={() => window.open(quizLink, "_blank")}
                  className="mt-2 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in new tab
                </button>
              </div>

              {/* Access Code - only show if quiz is private */}
              {quizData?.visibility === "private" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Access Code
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50">
                      <span className="text-2xl font-bold text-blue-600">
                        {placeholderCode}
                      </span>
                    </div>
                    <button
                      onClick={handleCopyCode}
                      className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      {copiedCode ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Note: Access codes are generated when quiz is published
                  </p>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Quick Stats
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-700">Completed</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {stats.completed}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-cyan-600" />
                    <span className="text-gray-700">Average Time</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {stats.averageTime}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    <span className="text-gray-700">Average Score</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {stats.averageScore}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Recent Activity
              </h2>
              {stats.completed > 0 ? (
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    <p className="font-medium text-green-600">
                      {stats.completed} attempts
                    </p>
                    <p className="mt-1">
                      Last attempt: {stats.averageScore} average score
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/analytics`)}
                    className="w-full py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View detailed analytics →
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-3">
                    <Clock className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="font-medium text-gray-900 mb-1">
                    No student activity yet
                  </p>
                  <p className="text-sm text-gray-500">
                    Students will appear here once they start taking the quiz
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizSuccessPage;
