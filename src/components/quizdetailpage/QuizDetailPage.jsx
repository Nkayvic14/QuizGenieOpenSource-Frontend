import { useState, useEffect, useCallback } from "react";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  ArrowLeft,
  FileText,
  Clock,
  Users,
  Award,
  Play,
  Info,
  BookOpen,
  Star,
  Brain,
  Loader,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  Target,
  CheckCircle,
  Lock,
  KeyRound,
} from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { quizAPI } from "../../api/quiz";
import { analyticsAPI } from "../../api/analytics";

const { VariantButton } = Button;

const QuizDetailPage = () => {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [accessCode, setAccessCode] = useState("");
  const [inlineCode, setInlineCode] = useState("");
  const [inlineCodeError, setInlineCodeError] = useState("");
  const [inlineCodeLoading, setInlineCodeLoading] = useState(false);

  const Icon = quizData?.icon || Brain;

  // Store access code when component mounts
  useEffect(() => {
    // Check for access code in location state and store it
    if (location.state?.accessCode) {
      const code = location.state.accessCode;
      sessionStorage.setItem(`quiz_${quizId}_accessCode`, code);
      setAccessCode(code);
      console.log("Access code stored:", code);
    } else {
      // Also check sessionStorage
      const storedCode = sessionStorage.getItem(`quiz_${quizId}_accessCode`);
      if (storedCode) {
        setAccessCode(storedCode);
      }
    }
  }, [quizId, location.state]);

  // Default topics if not provided
  const defaultTopicsCovered = [
    "Multiple Choice Questions",
    "True/False Questions",
    "Conceptual Questions",
    "Application Questions",
  ];

  const defaultInstructions = [
    "Read each question carefully before answering",
    "You can flag questions to review later",
    "Once you submit, you cannot change your answers",
    "Your timer will start when you begin the quiz",
  ];

  const defaultQuestionTypes = [
    { type: "Multiple Choice", color: "bg-blue-50 text-blue-700" },
    { type: "True/False", color: "bg-purple-50 text-purple-700" },
  ];

  const quickTips = [
    "Review the topics covered before starting",
    "Find a quiet place to take the quiz",
    "Manage your time wisely",
    "Read questions carefully before answering",
  ];

  // Map difficulty to color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "bg-green-100 text-green-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "hard":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Get icon based on subject
  const getSubjectIcon = (subject) => {
    const subjectIcons = {
      "Computer Science": Brain,
      Mathematics: TrendingUp,
      Science: Target,
      Physics: Target,
      Chemistry: Target,
      Biology: CheckCircle,
      History: BookOpen,
      English: FileText,
      default: Brain,
    };

    return subjectIcons[subject] || subjectIcons.default;
  };

  // Get icon color based on subject
  const getSubjectIconColor = (subject) => {
    const colors = {
      "Computer Science": "bg-blue-100 text-blue-600",
      Mathematics: "bg-purple-100 text-purple-600",
      Science: "bg-green-100 text-green-600",
      Physics: "bg-red-100 text-red-600",
      Chemistry: "bg-orange-100 text-orange-600",
      Biology: "bg-emerald-100 text-emerald-600",
      History: "bg-amber-100 text-amber-600",
      English: "bg-indigo-100 text-indigo-600",
      default: "bg-blue-100 text-blue-600",
    };

    return colors[subject] || colors.default;
  };

  // Fetch quiz data
  const fetchQuizData = useCallback(async () => {
    if (!quizId) return;

    setLoading(true);
    setError(null);

    try {
      // Get access code from state or sessionStorage
      const code =
        location.state?.accessCode ||
        sessionStorage.getItem(`quiz_${quizId}_accessCode`) ||
        accessCode;

      // Pass access code as query parameter if it exists
      const params = {};
      if (code) {
        params.accessCode = code;
        console.log("Fetching quiz with access code:", code);
      }

      // Fetch quiz details with access code
      const quizResponse = await quizAPI.getQuizById(quizId, params);
      const quiz = quizResponse.data || quizResponse.quiz || quizResponse;

      // Fetch quiz analytics (with access code if needed)
      let quizAnalytics = null;
      try {
        const analyticsParams = {};
        if (code) {
          analyticsParams.accessCode = code;
        }
        const analyticsResponse = await analyticsAPI.getQuizAnalytics(
          quizId,
          analyticsParams,
        );
        quizAnalytics = analyticsResponse.data || analyticsResponse;

        // Handle basic vs full analytics
        if (quizAnalytics.accessLevel === "basic") {
          console.log("Got basic analytics for private quiz");
        } else if (quizAnalytics.accessLevel === "full") {
          console.log("Got full analytics (creator/admin)");
        }
      } catch (analyticsError) {
        console.warn("Could not fetch analytics:", analyticsError);
        // This might happen for private quizzes without proper access
        // We'll use the quiz's basic stats instead
        if (quiz) {
          quizAnalytics = {
            overview: {
              totalAttempts: quiz.stats?.totalAttempts || 0,
              averageScore: Math.round(quiz.stats?.averageScore || 0),
              totalQuestions: quiz.totalQuestions || 0,
            },
            accessLevel: "none",
          };
        }
      }

      // Process quiz data
      const processedQuizData = {
        id: quiz._id || quiz.id,
        icon: getSubjectIcon(
          quiz.subject || quiz.category || "Computer Science",
        ),
        iconBg: getSubjectIconColor(
          quiz.subject || quiz.category || "Computer Science",
        ).split(" ")[0],
        iconColor: getSubjectIconColor(
          quiz.subject || quiz.category || "Computer Science",
        ).split(" ")[1],
        title: quiz.title || "Untitled Quiz",
        difficulty:
          quiz.difficulty?.charAt(0).toUpperCase() +
            quiz.difficulty?.slice(1) || "Medium",
        difficultyColor: getDifficultyColor(quiz.difficulty),
        subject: quiz.subject || quiz.category || "General",
        creator: quiz.creatorName || quiz.createdBy || "Unknown Creator",
        creatorInitials: getInitials(
          quiz.creatorName || quiz.createdBy || "UC",
        ),
        description: quiz.description || "No description available.",
        questions:
          quiz.numQuestions ||
          quiz.questionCount ||
          quiz.questions?.length ||
          0,
        duration: quiz.timeLimit ? `${quiz.timeLimit} minutes` : "Untimed",
        attempts:
          quizAnalytics?.overview?.totalAttempts ||
          quizAnalytics?.overview?.attemptCount ||
          quizAnalytics?.totalAttempts ||
          quiz.attempts ||
          0,
        passingScore: quiz.passingScore || quiz.settings?.passingScore || 70,
        avgScore: Math.round(
          quizAnalytics?.overview?.averageScore ||
            quizAnalytics?.averageScore ||
            quiz.stats?.averageScore ||
            0,
        ),
        difficultyRating:
          quiz.difficulty?.charAt(0).toUpperCase() +
            quiz.difficulty?.slice(1) || "Medium",
        createdAt: quiz.createdAt,
        updatedAt: quiz.updatedAt,
        visibility: quiz.visibility || quiz.status,
        accessCode: quiz.accessCode,
        topics: quiz.topics || quiz.tags || [],
        questionTypes: quiz.questionTypes || ["multipleChoice", "trueFalse"],
      };

      setQuizData(processedQuizData);
      setAnalytics(quizAnalytics);

      // Store the quiz's access code if not already stored
      if (quiz.accessCode && !code) {
        sessionStorage.setItem(`quiz_${quizId}_accessCode`, quiz.accessCode);
        setAccessCode(quiz.accessCode);
      }
    } catch (err) {
      console.error("Error fetching quiz:", err);

      // Check if error is due to missing access code
      if (err.response?.data?.requiresAccessCode) {
        // Don't show a red error page — the inline form on the page handles this.
        // Populate basic quiz info from the error response so the page can render.
        const quizInfo = err.response.data.quizInfo;
        if (quizInfo) {
          setQuizData({
            id: quizId,
            icon: Brain,
            iconBg: "bg-blue-100",
            iconColor: "text-blue-600",
            title: quizInfo.title || "Private Quiz",
            difficulty: "Medium",
            difficultyColor: "bg-yellow-100 text-yellow-700",
            subject: "General",
            creator: quizInfo.creator || "Unknown Creator",
            creatorInitials: getInitials(quizInfo.creator || "UC"),
            description:
              "Enter the access code below to view quiz details and start.",
            questions: quizInfo.totalQuestions || 0,
            duration: quizInfo.timeLimit
              ? `${quizInfo.timeLimit} minutes`
              : "Untimed",
            attempts: 0,
            passingScore: 70,
            avgScore: 0,
            difficultyRating: "Medium",
            createdAt: null,
            updatedAt: null,
            visibility: "private",
            accessCode: null,
            topics: [],
            questionTypes: [],
          });
        }
        setError(null); // Clear error so the normal page renders
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to load quiz details. Please try again.",
        );
      }

      // Fallback to mock data only for development/debugging
      // if (process.env.NODE_ENV === "development") {
      //   setQuizData({
      //     id: quizId,
      //     icon: Brain,
      //     iconBg: "bg-blue-100",
      //     iconColor: "text-blue-600",
      //     title: "Introduction to Machine Learning",
      //     difficulty: "Medium",
      //     difficultyColor: "bg-yellow-100 text-yellow-700",
      //     subject: "Computer Science",
      //     creator: "Dr. Sarah Johnson",
      //     creatorInitials: "DSJ",
      //     description:
      //       "This comprehensive quiz covers fundamental concepts in machine learning including supervised and unsupervised learning, model evaluation, and common algorithms.",
      //     questions: 25,
      //     duration: "45 minutes",
      //     attempts: 156,
      //     passingScore: 70,
      //     avgScore: 78,
      //     difficultyRating: "Medium",
      //     visibility: "private",
      //   });
      // }
    } finally {
      setLoading(false);
    }
  }, [quizId, location.state, accessCode]);

  // Helper function to get initials
  const getInitials = (name) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  useEffect(() => {
    fetchQuizData();
  }, [fetchQuizData]);

  const handleBackButton = () => {
    navigate(-1);
  };

  const handleTakeQuiz = () => {
    if (quizData) {
      // Get access code from various sources
      const code =
        location.state?.accessCode ||
        sessionStorage.getItem(`quiz_${quizId}_accessCode`) ||
        accessCode;

      navigate(`/takequiz/${quizId}`, {
        state: { accessCode: code },
      });
    }
  };

  const handleRetry = () => {
    fetchQuizData();
  };

  // Handle inline access code submission on the detail page
  const handleInlineCodeSubmit = async () => {
    if (!inlineCode.trim()) {
      setInlineCodeError("Please enter an access code.");
      return;
    }
    setInlineCodeLoading(true);
    setInlineCodeError("");
    try {
      const response = await quizAPI.getQuizByAccessCode(inlineCode.trim());
      if (response.success && response.data) {
        const code = inlineCode.trim().toUpperCase();
        sessionStorage.setItem(`quiz_${quizId}_accessCode`, code);
        setAccessCode(code);
        setInlineCode("");
        // Re-fetch quiz data now that we have the code
        fetchQuizData();
      } else {
        setInlineCodeError("Invalid access code. Please try again.");
      }
    } catch (err) {
      setInlineCodeError(
        err.response?.data?.message || "Invalid access code. Please try again.",
      );
    } finally {
      setInlineCodeLoading(false);
    }
  };

  // Show message if quiz is private and no access code
  const showAccessCodeWarning =
    quizData?.visibility === "private" && !accessCode;

  // Process question types
  const questionTypes = (() => {
    // Safely get questionTypes from quizData
    const types = quizData?.questionTypes;

    // If it's already an array of formatted objects, return it
    if (
      Array.isArray(types) &&
      types.length > 0 &&
      typeof types[0] === "object" &&
      types[0].type
    ) {
      return types;
    }

    // If it's an array of strings, format them
    if (Array.isArray(types) && types.length > 0) {
      return types.map((type) => {
        let typeName = "";
        let color = "bg-gray-50 text-gray-700";

        // Handle different string formats
        if (typeof type === "string") {
          typeName =
            type.charAt(0).toUpperCase() +
            type.slice(1).replace(/([A-Z])/g, " $1");

          // Set color based on type
          const lowerType = type.toLowerCase();
          if (lowerType.includes("multiple") || lowerType.includes("choice")) {
            color = "bg-blue-50 text-blue-700";
          } else if (
            lowerType.includes("true") ||
            lowerType.includes("false")
          ) {
            color = "bg-purple-50 text-purple-700";
          } else if (
            lowerType.includes("short") ||
            lowerType.includes("answer")
          ) {
            color = "bg-green-50 text-green-700";
          } else if (
            lowerType.includes("fill") ||
            lowerType.includes("blank")
          ) {
            color = "bg-orange-50 text-orange-700";
          }
        } else if (typeof type === "object") {
          // Handle object format
          typeName = type.name || type.type || "Unknown";
          color = type.color || "bg-gray-50 text-gray-700";
        } else {
          typeName = "Unknown";
        }

        return { type: typeName, color };
      });
    }

    // If it's a string, try to parse it
    if (typeof types === "string") {
      try {
        const parsed = JSON.parse(types);
        if (Array.isArray(parsed)) {
          return parsed.map((type) => ({
            type:
              typeof type === "string"
                ? type.charAt(0).toUpperCase() +
                  type.slice(1).replace(/([A-Z])/g, " $1")
                : "Unknown",
            color: "bg-blue-50 text-blue-700",
          }));
        }
      } catch {
        // If not valid JSON, treat as comma-separated string
        return types.split(",").map((type) => ({
          type:
            type.trim().charAt(0).toUpperCase() +
            type
              .trim()
              .slice(1)
              .replace(/([A-Z])/g, " $1"),
          color: "bg-blue-50 text-blue-700",
        }));
      }
    }

    // Fallback to default
    return defaultQuestionTypes;
  })();

  // Use quiz data or fallback
  const topicsCovered =
    quizData?.topics?.length > 0
      ? quizData.topics.slice(0, 8)
      : defaultTopicsCovered;

  const instructions = defaultInstructions;

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="flex items-center gap-2 text-gray-600 mb-6">
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </div>
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600">Loading quiz details...</p>
          </div>
        </main>
      </div>
    );
  }

  // Render error state
  if (error && !quizData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <button
            onClick={handleBackButton}
            className="flex items-center gap-2 text-gray-600 mb-6 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Back to Available Quizzes</span>
            <span className="sm:hidden">Back</span>
          </button>

          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Error Loading Quiz
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleRetry}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
              <button
                onClick={handleBackButton}
                className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Go Back
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Back Button and Status */}
        <div className="flex flex-wrap items-start gap-2 justify-between mb-4 sm:mb-6">
          <button
            onClick={handleBackButton}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Back to Available Quizzes</span>
            <span className="sm:hidden">Back</span>
          </button>

          {/* Show access code status */}
          {showAccessCodeWarning && (
            <div className="flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-xs sm:text-sm">
              <Lock className="w-4 h-4" />
              <span>This quiz requires an access code</span>
            </div>
          )}

          {accessCode && quizData?.visibility === "private" && (
            <div className="flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-green-50 border border-green-200 rounded-lg text-green-700 text-xs sm:text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Access granted</span>
            </div>
          )}

          <button
            onClick={handleRetry}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quiz Header */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-start gap-4 mb-4">
                <div
                  className={`w-16 h-16 rounded-xl ${quizData.iconBg} flex items-center justify-center shrink-0`}
                >
                  <Icon className={`w-8 h-8 ${quizData.iconColor}`} />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${quizData.difficultyColor}`}
                    >
                      {quizData.difficulty}
                    </span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                      {quizData.subject}
                    </span>
                    {quizData.visibility === "private" && (
                      <span className="px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-semibold flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Private
                      </span>
                    )}
                    {quizData.accessCode && (
                      <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold">
                        Access Code: {quizData.accessCode}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                    {quizData.title}
                  </h1>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-xs">
                      {quizData.creatorInitials}
                    </div>
                    <span>Created by {quizData.creator}</span>
                    {quizData.createdAt && (
                      <span className="text-gray-500">
                        • Created on{" "}
                        {new Date(quizData.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {quizData.description}
              </p>
            </div>

            {/* Quiz Information */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Quiz Information
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-3">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {quizData.questions}
                  </div>
                  <p className="text-sm text-gray-600">Questions</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg mb-3">
                    <Clock className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {quizData.duration}
                  </div>
                  <p className="text-sm text-gray-600">Duration</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-3">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {quizData.attempts}
                  </div>
                  <p className="text-sm text-gray-600">Attempts</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-3">
                    <Award className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {quizData.passingScore}%
                  </div>
                  <p className="text-sm text-gray-600">To Pass</p>
                </div>
              </div>
            </div>

            {/* Topics Covered */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Topics Covered
              </h2>
              <div className="grid md:grid-cols-2 gap-3">
                {topicsCovered.map((topic, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-gray-700">{topic}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-900">
                  Instructions
                </h2>
              </div>
              <div className="space-y-3">
                {instructions.map((instruction, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 pt-0.5">{instruction}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Question Types */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Question Types
              </h2>
              <div className="flex flex-wrap gap-3">
                {questionTypes.map((qt, index) => (
                  <span
                    key={index}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold ${qt.color}`}
                  >
                    {qt.type}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Ready to Start Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm text-center sticky top-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Play className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Ready to Start?
              </h3>
              <p className="text-gray-600 text-sm mb-6">
                Take this quiz to test your knowledge
              </p>
              {quizData?.visibility === "private" && !accessCode ? (
                /* Inline access code form — shown when quiz is private and no code yet */
                <div className="w-full">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4 text-yellow-600" />
                    </div>
                    <p className="text-sm font-semibold text-gray-800">
                      This quiz is private
                    </p>
                  </div>
                  <p className="text-sm text-gray-500 mb-4 text-left">
                    Enter the access code provided by your instructor to unlock
                    this quiz.
                  </p>
                  <div className="relative mb-2">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={inlineCode}
                      onChange={(e) => {
                        setInlineCode(e.target.value.toUpperCase());
                        setInlineCodeError("");
                      }}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleInlineCodeSubmit()
                      }
                      placeholder="ENTER ACCESS CODE"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg text-sm font-mono tracking-widest uppercase focus:outline-none focus:ring-2 transition ${
                        inlineCodeError
                          ? "border-red-400 focus:ring-red-400"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                      disabled={inlineCodeLoading}
                      autoComplete="off"
                    />
                  </div>
                  {inlineCodeError && (
                    <p className="text-xs text-red-600 mb-3 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {inlineCodeError}
                    </p>
                  )}
                  <VariantButton
                    onClick={handleInlineCodeSubmit}
                    disabled={!inlineCode.trim() || inlineCodeLoading}
                    className="w-full justify-center mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {inlineCodeLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader className="w-4 h-4 animate-spin" />
                        Verifying...
                      </span>
                    ) : (
                      "Unlock Quiz"
                    )}
                  </VariantButton>
                  <VariantButton
                    onClick={handleBackButton}
                    variant="secondary"
                    className="w-full justify-center"
                  >
                    Go Back
                  </VariantButton>
                </div>
              ) : (
                <>
                  <VariantButton
                    onClick={handleTakeQuiz}
                    className="w-full justify-center mb-3"
                  >
                    Take Quiz Now
                  </VariantButton>
                  <VariantButton
                    onClick={handleBackButton}
                    variant="secondary"
                    className="w-full justify-center"
                  >
                    Go Back
                  </VariantButton>
                </>
              )}
            </div>

            {/* Student Performance */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Student Performance
              </h3>
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Average Score</span>
                  <span className="text-lg font-bold text-gray-900">
                    {quizData.avgScore}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all"
                    style={{ width: `${Math.min(quizData.avgScore, 100)}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-400" />
                  <span className="text-sm text-gray-600">
                    Difficulty Rating
                  </span>
                </div>
                <span className="font-semibold text-gray-900">
                  {quizData.difficultyRating}
                </span>
              </div>

              {/* Additional Stats */}
              {analytics && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Highest Score</span>
                    <span className="font-semibold text-gray-900">
                      {analytics.highestScore || analytics.maxScore || 0}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Completion Rate</span>
                    <span className="font-semibold text-gray-900">
                      {analytics.completionRate || 0}%
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Tips */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900">Quick Tips</h3>
              </div>
              <ul className="space-y-2">
                {quickTips.map((tip, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-700"
                  >
                    <span className="text-blue-600 mt-1">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quiz Status */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Quiz Status
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Status</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      quizData.visibility === "public"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {quizData.visibility === "public" ? "Public" : "Private"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Created</span>
                  <span className="text-sm font-medium text-gray-900">
                    {quizData.createdAt
                      ? new Date(quizData.createdAt).toLocaleDateString()
                      : "Unknown"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Last Updated</span>
                  <span className="text-sm font-medium text-gray-900">
                    {quizData.updatedAt
                      ? new Date(quizData.updatedAt).toLocaleDateString()
                      : "Never"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizDetailPage;
