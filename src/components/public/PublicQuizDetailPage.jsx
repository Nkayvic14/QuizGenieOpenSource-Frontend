/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import PublicLayout from "./PublicLayout";
import Button from "../ui/Button";
import {
  FileText,
  Clock,
  Users,
  Award,
  Play,
  Info,
  BookOpen,
  Star,
  Brain,
  ArrowRight,
  CheckCircle,
  Trophy,
  Loader,
  AlertCircle,
} from "lucide-react";
import { quizAPI } from "../../api/quiz";

const { VariantButton } = Button;

const DIFFICULTY_STYLES = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  hard: "bg-red-100 text-red-700",
  mixed: "bg-purple-100 text-purple-700",
};

const PublicQuizDetailPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await quizAPI.getQuizById(quizId);
        const quiz = response.data || response;
        setQuizData(quiz);
      } catch (err) {
        console.error("Error fetching quiz:", err);
        if (
          err.response?.status === 403 &&
          err.response?.data?.requiresAccessCode
        ) {
          setError("private");
        } else if (err.response?.status === 404) {
          setError("notfound");
        } else {
          setError("general");
        }
      } finally {
        setLoading(false);
      }
    };

    if (quizId) fetchQuiz();
  }, [quizId]);

  const handleTakeQuiz = () => {
    navigate(`/public/quiz/${quizId}/take`);
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <Loader className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Loading quiz details...</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center max-w-md">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {error === "private"
                ? "This quiz is private"
                : error === "notfound"
                  ? "Quiz not found"
                  : "Failed to load quiz"}
            </h2>
            <p className="text-gray-600 mb-6">
              {error === "private"
                ? "This quiz requires an access code. Please log in or contact the quiz creator."
                : error === "notfound"
                  ? "The quiz you're looking for doesn't exist or has been removed."
                  : "Something went wrong. Please try again."}
            </p>
            <Link
              to="/"
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Go Home
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!quizData) return null;

  const difficulty = quizData.settings?.difficulty || "medium";
  const difficultyLabel =
    difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const difficultyColor =
    DIFFICULTY_STYLES[difficulty] || DIFFICULTY_STYLES.medium;

  const creatorName = quizData.creator
    ? `${quizData.creator.firstName || ""} ${quizData.creator.lastName || ""}`.trim() ||
      quizData.creator.email
    : "Unknown";

  const creatorInitials = quizData.creator
    ? `${(quizData.creator.firstName || "?")[0]}${(quizData.creator.lastName || "?")[0]}`.toUpperCase()
    : "??";

  const timeLimit = quizData.settings?.timeLimit
    ? `${quizData.settings.timeLimit} minutes`
    : "No time limit";

  const passingScore = quizData.settings?.passingScore || 70;
  const totalQuestions =
    quizData.totalQuestions || quizData.questions?.length || 0;
  const totalAttempts = quizData.stats?.totalAttempts || 0;
  const avgScore = quizData.stats?.averageScore
    ? Math.round(quizData.stats.averageScore)
    : null;

  // Derive question types from questionTypes breakdown
  const questionTypeLabels = {
    multipleChoice: {
      label: "Multiple Choice",
      color: "bg-blue-50 text-blue-700",
    },
    trueFalse: { label: "True/False", color: "bg-purple-50 text-purple-700" },
    shortAnswer: { label: "Short Answer", color: "bg-green-50 text-green-700" },
  };

  const activeTypes = Object.entries(quizData.questionTypes || {})
    .filter(([, count]) => count > 0)
    .map(([type]) => questionTypeLabels[type])
    .filter(Boolean);

  const accountBenefits = [
    { icon: Trophy, text: "Save your scores and track progress over time" },
    { icon: Users, text: "Compete on leaderboards with other students" },
    { icon: Star, text: "Get personalized quiz recommendations" },
    { icon: Award, text: "Earn badges and achievements" },
  ];

  const instructions = [
    "Read each question carefully before answering",
    "You can flag questions to review later",
    "Once you submit, you cannot change your answers",
    `You must score at least ${passingScore}% to pass`,
    ...(quizData.settings?.timeLimit
      ? [`Your timer will start when you begin the quiz`]
      : []),
  ];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Anonymous Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">
                Taking this quiz anonymously
              </h3>
              <p className="text-sm text-blue-800">
                Your results will be recorded but not linked to any personal
                information. Want to track your progress?{" "}
                <Link
                  to="/signup"
                  className="underline font-semibold hover:text-blue-900"
                >
                  Create a free account
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quiz Header */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                  <Brain className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColor}`}
                    >
                      {difficultyLabel}
                    </span>
                    {quizData.course?.subject && (
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                        {quizData.course.subject}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                    {quizData.title}
                  </h1>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-xs">
                      {creatorInitials}
                    </div>
                    <span>Created by {creatorName}</span>
                    {quizData.creator?.title && (
                      <span className="text-gray-400">
                        · {quizData.creator.title}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {quizData.description && (
                <p className="text-gray-600 leading-relaxed">
                  {quizData.description}
                </p>
              )}
            </div>

            {/* Quiz Information */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Quiz Information
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-3">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {totalQuestions}
                  </div>
                  <p className="text-sm text-gray-600">Questions</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg mb-3">
                    <Clock className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {quizData.settings?.timeLimit || "∞"}
                  </div>
                  <p className="text-sm text-gray-600">
                    {quizData.settings?.timeLimit ? "Minutes" : "No Limit"}
                  </p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-3">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {totalAttempts}
                  </div>
                  <p className="text-sm text-gray-600">Attempts</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-3">
                    <Award className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {passingScore}%
                  </div>
                  <p className="text-sm text-gray-600">To Pass</p>
                </div>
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
            {activeTypes.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Question Types
                </h2>
                <div className="flex flex-wrap gap-3">
                  {activeTypes.map((qt, index) => (
                    <span
                      key={index}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold ${qt.color}`}
                    >
                      {qt.label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Account Benefits CTA */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Want to track your progress?
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Create a free account to save your scores, compete on
                leaderboards, and get personalized recommendations.
              </p>
              <div className="grid md:grid-cols-2 gap-3 mb-6">
                {accountBenefits.map((benefit, index) => {
                  const BenefitIcon = benefit.icon;
                  return (
                    <div key={index} className="flex items-center gap-2">
                      <BenefitIcon className="w-5 h-5 text-blue-600 shrink-0" />
                      <span className="text-sm text-gray-700">
                        {benefit.text}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Link to="/signup">
                <VariantButton className="w-full md:w-auto">
                  Create Free Account
                </VariantButton>
              </Link>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Ready to Start */}
            <div className="bg-white rounded-xl p-6 shadow-sm text-center sticky top-24">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Play className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Ready to Start?
              </h3>
              <p className="text-gray-600 text-sm mb-6">
                Take this quiz anonymously to test your knowledge
              </p>
              <button
                onClick={handleTakeQuiz}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition mb-3 flex items-center justify-center gap-2"
              >
                <span>Take Quiz Now</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-600 mb-3">
                  Want to track your progress and compete with others?
                </p>
                <Link to="/signup">
                  <button className="w-full px-6 py-2 bg-white border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition text-sm">
                    Create Free Account
                  </button>
                </Link>
              </div>
            </div>

            {/* Student Performance */}
            {avgScore !== null && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Student Performance
                </h3>
                <div className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600">Average Score</span>
                    <span className="text-lg font-bold text-gray-900">
                      {avgScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${avgScore}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-400" />
                    <span className="text-sm text-gray-600">Difficulty</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {difficultyLabel}
                  </span>
                </div>
              </div>
            )}

            {/* Quick Tips */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900">Quick Tips</h3>
              </div>
              <ul className="space-y-2">
                {[
                  "Review the topics covered before starting",
                  "Find a quiet place to take the quiz",
                  "Manage your time wisely",
                  "Read questions carefully before answering",
                ].map((tip, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-700"
                  >
                    <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicQuizDetailPage;
