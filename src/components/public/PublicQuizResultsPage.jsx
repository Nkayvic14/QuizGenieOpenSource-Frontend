/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import {
  useParams,
  useSearchParams,
  Link,
  useNavigate,
} from "react-router-dom";
import {
  Clock,
  CheckCircle,
  XCircle,
  Award,
  TrendingUp,
  Users,
  Target,
  ArrowRight,
  Trophy,
  Star,
  BarChart3,
  Home,
  RefreshCw,
  Loader,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import PublicLayout from "./PublicLayout.jsx";
import api from "../../api/config";

const getCorrectAnswer = (question) => {
  if (!question) return "N/A";
  if (question.options?.length) {
    const correct = question.options.find((o) => o.isCorrect);
    return correct?.text || "N/A";
  }
  return question.correctAnswer || "N/A";
};

const formatTime = (seconds) => {
  if (!seconds) return "N/A";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
};

const PublicQuizResultsPage = () => {
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const attemptId = searchParams.get("attemptId");

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState({});

  useEffect(() => {
    const fetchResults = async () => {
      if (!attemptId || attemptId.startsWith("anon-")) {
        // Anonymous attempt that wasn't tracked — show a generic completion message
        setResults(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await api.get(`/api/attempts/${attemptId}`);
        const data = response.data?.data || response.data;

        const transformed = {
          quizTitle: data.quiz?.title || "Quiz",
          quizId: data.quiz?._id || quizId,
          score: data.score || 0,
          totalQuestions: data.answers?.length || 0,
          correctAnswers: data.answers?.filter((a) => a.isCorrect)?.length || 0,
          incorrectAnswers:
            data.answers?.filter((a) => !a.isCorrect)?.length || 0,
          timeSpent: data.timeSpent || 0,
          passingScore: data.quiz?.settings?.passingScore || 70,
          passed: data.isPassed || false,
          completedAt: data.submittedAt,
          avgScore: data.quiz?.stats?.averageScore
            ? Math.round(data.quiz.stats.averageScore)
            : null,
          questions:
            data.answers?.map((answer, index) => {
              const question = answer.question || {};
              return {
                id: question._id || answer.questionId || `q${index + 1}`,
                text: question.text || `Question ${index + 1}`,
                userAnswer: answer.userAnswer || "Not answered",
                correctAnswer: getCorrectAnswer(question),
                isCorrect: answer.isCorrect || false,
                explanation: question.explanation || "",
                type: question.type,
              };
            }) || [],
        };

        setResults(transformed);
      } catch (err) {
        console.error("Error fetching public quiz results:", err);
        setError("Could not load your results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [attemptId, quizId]);

  const toggleQuestion = (id) => {
    setExpandedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Loading your results...</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  // ─── Error ─────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h2>
            <p className="text-gray-600 mb-6">{error}</p>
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

  // ─── Anonymous / untracked attempt ────────────────────────────────────────
  if (!results) {
    return (
      <PublicLayout>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6">
            <CheckCircle className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Quiz Complete!
          </h1>
          <p className="text-gray-600 mb-8">
            You finished the quiz. Create a free account to see your detailed
            results and track your progress over time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <button className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                <span>Create Free Account</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link to="/">
              <button className="w-full sm:w-auto px-8 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition flex items-center justify-center gap-2">
                <Home className="w-5 h-5" />
                <span>Go Home</span>
              </button>
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const accountBenefits = [
    { icon: Trophy, text: "Save your scores and track progress over time" },
    { icon: BarChart3, text: "Compare your performance with other students" },
    { icon: Star, text: "Earn badges and unlock achievements" },
    { icon: Target, text: "Get personalized study recommendations" },
  ];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero */}
        <div className="text-center mb-8">
          <div
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
              results.passed ? "bg-green-100" : "bg-red-100"
            }`}
          >
            {results.passed ? (
              <CheckCircle className="w-10 h-10 text-green-600" />
            ) : (
              <XCircle className="w-10 h-10 text-red-600" />
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {results.passed ? "Congratulations!" : "Quiz Complete"}
          </h1>
          <p className="text-lg text-gray-600">
            {results.quizTitle} —{" "}
            {results.passed
              ? `You passed with ${results.score}%`
              : `You scored ${results.score}%`}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left / Main */}
          <div className="lg:col-span-2 space-y-6">
            {/* Score Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="text-center mb-6">
                <div className="inline-block relative">
                  <svg
                    className="w-32 h-32 transform -rotate-90"
                    viewBox="0 0 128 128"
                  >
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#E5E7EB"
                      strokeWidth="12"
                      fill="none"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke={results.passed ? "#10B981" : "#EF4444"}
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${(results.score / 100) * 351.86} 351.86`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl font-bold text-gray-900">
                      {results.score}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-600">
                    {results.correctAnswers}
                  </div>
                  <div className="text-sm text-gray-600">Correct</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <XCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-red-600">
                    {results.incorrectAnswers}
                  </div>
                  <div className="text-sm text-gray-600">Incorrect</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-600">
                    {formatTime(results.timeSpent)}
                  </div>
                  <div className="text-sm text-gray-600">Time</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-600">
                    {results.totalQuestions}
                  </div>
                  <div className="text-sm text-gray-600">Questions</div>
                </div>
              </div>
            </div>

            {/* Question Review */}
            {results.questions.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Question Review
                  </h2>
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="text-blue-600 text-sm font-semibold hover:underline"
                  >
                    {showDetails ? "Hide" : "Show"} Details
                  </button>
                </div>

                {/* Grid overview */}
                <div className="grid grid-cols-5 md:grid-cols-10 gap-2 mb-4">
                  {results.questions.map((q, index) => (
                    <div
                      key={q.id}
                      className={`aspect-square rounded-lg flex items-center justify-center font-semibold text-sm cursor-pointer transition hover:scale-105 ${
                        q.isCorrect
                          ? "bg-green-100 text-green-700 border border-green-300"
                          : "bg-red-100 text-red-700 border border-red-300"
                      }`}
                      onClick={() => {
                        setShowDetails(true);
                        toggleQuestion(q.id);
                      }}
                      title={q.isCorrect ? "Correct" : "Incorrect"}
                    >
                      {index + 1}
                    </div>
                  ))}
                </div>

                {/* Detailed breakdown */}
                {showDetails && (
                  <div className="space-y-3 mt-4">
                    {results.questions.map((q, index) => (
                      <div
                        key={q.id}
                        className={`rounded-xl border-2 overflow-hidden ${
                          q.isCorrect ? "border-green-200" : "border-red-200"
                        }`}
                      >
                        <button
                          className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition"
                          onClick={() => toggleQuestion(q.id)}
                        >
                          <div className="flex items-center gap-3">
                            {q.isCorrect ? (
                              <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                            )}
                            <span className="font-medium text-gray-900 text-sm">
                              Q{index + 1}. {q.text}
                            </span>
                          </div>
                          {expandedQuestions[q.id] ? (
                            <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                          )}
                        </button>

                        {expandedQuestions[q.id] && (
                          <div className="px-4 pb-4 border-t border-gray-100 space-y-2">
                            <div className="flex items-start gap-2 text-sm">
                              <span className="text-gray-500 shrink-0 w-28">
                                Your answer:
                              </span>
                              <span
                                className={`font-medium ${q.isCorrect ? "text-green-700" : "text-red-700"}`}
                              >
                                {q.userAnswer}
                              </span>
                            </div>
                            {!q.isCorrect && (
                              <div className="flex items-start gap-2 text-sm">
                                <span className="text-gray-500 shrink-0 w-28">
                                  Correct answer:
                                </span>
                                <span className="font-medium text-green-700">
                                  {q.correctAnswer}
                                </span>
                              </div>
                            )}
                            {q.explanation && (
                              <div className="mt-2 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                                <strong>Explanation:</strong> {q.explanation}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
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
                <button className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                  <span>Create Free Account</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </Link>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Link to="/" className="block">
                  <button className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                    <Home className="w-5 h-5" />
                    <span>Back to Home</span>
                  </button>
                </Link>
                <Link to={`/public/quiz/${quizId}`} className="block">
                  <button className="w-full px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition flex items-center justify-center gap-2">
                    <RefreshCw className="w-5 h-5" />
                    <span>Retake Quiz</span>
                  </button>
                </Link>
              </div>
            </div>

            {/* Performance */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Performance
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600">Your Score</span>
                    <span className="font-semibold text-gray-900">
                      {results.score}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${results.score}%` }}
                    />
                  </div>
                </div>

                {results.avgScore !== null && (
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600">Average</span>
                      <span className="font-semibold text-gray-900">
                        {results.avgScore}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gray-400 h-3 rounded-full"
                        style={{ width: `${results.avgScore}%` }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600">Passing Score</span>
                    <span className="font-semibold text-gray-900">
                      {results.passingScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-600 h-3 rounded-full"
                      style={{ width: `${results.passingScore}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Passed / Failed badge */}
            <div
              className={`rounded-xl p-6 text-center border ${
                results.passed
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              {results.passed ? (
                <>
                  <Award className="w-12 h-12 text-green-600 mx-auto mb-3" />
                  <h3 className="font-bold text-green-900 mb-2">Great Job!</h3>
                  <p className="text-sm text-green-800">
                    You passed this quiz.
                  </p>
                </>
              ) : (
                <>
                  <TrendingUp className="w-12 h-12 text-red-500 mx-auto mb-3" />
                  <h3 className="font-bold text-red-900 mb-2">
                    Keep Practicing!
                  </h3>
                  <p className="text-sm text-red-800">
                    You need {results.passingScore}% to pass. Try again!
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicQuizResultsPage;
