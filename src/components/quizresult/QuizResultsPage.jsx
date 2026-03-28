/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  Trophy,
  TrendingUp,
  CheckCircle,
  X,
  Clock,
  Target,
  ChevronDown,
  ChevronUp,
  Home,
  RefreshCw,
  Lightbulb,
  Award,
  BarChart3,
  Users,
  Star,
  AlertCircle,
  Share2,
  Download,
  Swords,
} from "lucide-react";
import { attemptAPI } from "../../api/attempts";
import { analyticsAPI } from "../../api/analytics";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import cacheManager from "../../utils/cacheManager";
import ExplanationDrawer from "../explanation/ExplanationDrawer";
import { challengeAPI } from "../../api/challenges";
import { leaderboardAPI } from "../../api/leaderboard";

const { VariantButton } = Button;

// Helper: derive the correct answer text regardless of question type
const getCorrectAnswer = (question) => {
  if (!question || typeof question !== "object") return "Not available";
  // Short answer: correctAnswer field is the answer
  if (question.correctAnswer) return question.correctAnswer;
  // Multiple choice / True-False: find the option marked isCorrect
  if (question.options && Array.isArray(question.options)) {
    const correct = question.options.find((opt) => opt.isCorrect);
    if (correct) return correct.text || String(correct);
  }
  return "Not available";
};

// Challenge result banner — shown when arriving from a challenge link
const ChallengeResultBanner = ({ challengeResult, myScore, token }) => {
  if (!challengeResult && !myScore) return null;

  const challengerScore = challengeResult?.challenger?.score ?? null;
  const challengerName = challengeResult?.challenger?.name ?? "Challenger";
  const iWon = challengerScore !== null && myScore > challengerScore;
  const isTied = challengerScore !== null && myScore === challengerScore;
  const iLost = challengerScore !== null && myScore < challengerScore;

  if (challengerScore === null) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
          <Swords className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <p className="font-bold text-blue-900">Challenge Completed!</p>
          <p className="text-sm text-blue-600">
            You completed this challenge. The challenger has no score on record
            yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-5 mb-6 border-2 ${iWon ? "bg-green-50 border-green-300" : isTied ? "bg-yellow-50 border-yellow-300" : "bg-red-50 border-red-300"}`}
    >
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${iWon ? "bg-green-100" : isTied ? "bg-yellow-100" : "bg-red-100"}`}
          >
            {iWon ? (
              <Trophy className="w-7 h-7 text-green-600" />
            ) : isTied ? (
              <Swords className="w-7 h-7 text-yellow-600" />
            ) : (
              <Swords className="w-7 h-7 text-red-500" />
            )}
          </div>
          <div>
            <p
              className={`text-lg font-bold ${iWon ? "text-green-700" : isTied ? "text-yellow-700" : "text-red-700"}`}
            >
              {iWon
                ? "🏆 You beat the challenge!"
                : isTied
                  ? "🤝 It's a tie!"
                  : "💪 They got you this time!"}
            </p>
            <p className="text-sm text-gray-600">
              {challengerName}'s score: <strong>{challengerScore}%</strong>{" "}
              &nbsp;•&nbsp; Your score: <strong>{myScore}%</strong>
            </p>
          </div>
        </div>
        {iLost && (
          <a
            href={`/challenge/${token}`}
            className="px-4 py-2 bg-red-600 text-white rounded-xl font-semibold text-sm hover:bg-red-700 transition"
          >
            Try Again
          </a>
        )}
      </div>
    </div>
  );
};

const QuizResultsPage = () => {
  const navigate = useNavigate();
  const { attemptId } = useParams();
  const { user } = useAuth();
  const location = useLocation();

  // State
  const [results, setResults] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [explanationDrawer, setExplanationDrawer] = useState({
    open: false,
    question: null,
  });
  const [challengeLink, setChallengeLink] = useState(null);
  const [generatingChallenge, setGeneratingChallenge] = useState(false);
  const [quizLeaderboard, setQuizLeaderboard] = useState([]);
  const [challengeResult, setChallengeResult] = useState(null);
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [retrying, setRetrying] = useState(false);
  const [accessCode, setAccessCode] = useState("");

  useEffect(() => {
    const run = async () => {
      // Check location state first
      if (location.state?.accessCode) {
        setAccessCode(location.state.accessCode);
      }
      // Load challenge result if this was a challenge attempt
      if (location.state?.challengeToken && attemptId) {
        try {
          const res = await challengeAPI.getResult(
            location.state.challengeToken,
            attemptId,
          );
          if (res?.data) setChallengeResult(res.data);
        } catch {
          // non-critical, ignore
        }
      }
      // Also check sessionStorage if we have quizId
      if (results?.quizId) {
        const storedCode = sessionStorage.getItem(
          `quiz_${results.quizId}_accessCode`,
        );
        if (storedCode) setAccessCode(storedCode);
      }
    };
    run();
  }, [location.state, results?.quizId, attemptId]);

  // Fetch results and analytics
  useEffect(() => {
    const fetchResults = async () => {
      console.log(
        "QuizResultsPage mounted with attemptId from useParams:",
        attemptId,
      );
      console.log("Current URL:", window.location.href);

      if (!attemptId) {
        console.error("No attempt ID provided in QuizResultsPage");
        toast.error("No attempt ID provided");
        navigate("/dashboard");
        return;
      }

      try {
        setLoading(true);
        console.log("Fetching results for attemptId:", attemptId);

        // Fetch attempt results
        const attemptData = await attemptAPI.getAttemptResults(attemptId);
        console.log("Results data received:", attemptData);

        // Log full structure for debugging
        console.log(
          "Full data structure:",
          JSON.stringify(attemptData, null, 2),
        );

        // Transform the data to match expected structure
        let transformedResults;

        if (attemptData.success && attemptData.data) {
          // Structure is { success: true, data: {...} }
          const data = attemptData.data;
          transformedResults = {
            quizTitle: data.quiz?.title || "Quiz",
            quizId: data.quiz?._id,
            score: data.score || 0,
            correctAnswers:
              data.answers?.filter((a) => a.isCorrect)?.length || 0,
            incorrectAnswers:
              data.answers?.filter((a) => !a.isCorrect)?.length || 0,
            totalQuestions: data.answers?.length || 0,
            timeSpent: data.timeSpent || 0,
            timeLimit: data.quiz?.settings?.timeLimit,
            passingScore: data.quiz?.settings?.passingScore || 70,
            passed: data.isPassed || false,
            completedAt: data.submittedAt || new Date().toISOString(),
            answeredCount: data.answers?.length || 0,
            questions:
              data.answers?.map((answer, index) => {
                const question = answer.question || {};
                return {
                  id: question._id || answer.questionId || `q${index + 1}`,
                  question: question.text || `Question ${index + 1}`,
                  userAnswer: answer.userAnswer || "Not answered",
                  correctAnswer: getCorrectAnswer(question),
                  isCorrect: answer.isCorrect || false,
                  explanation: question.explanation || "",
                };
              }) || [],
          };
        } else if (attemptData.data) {
          // Structure is { data: {...} } without success property
          const data = attemptData.data;
          transformedResults = {
            quizTitle: data.quiz?.title || "Quiz",
            quizId: data.quiz?._id,
            score: data.score || 0,
            correctAnswers:
              data.answers?.filter((a) => a.isCorrect)?.length || 0,
            incorrectAnswers:
              data.answers?.filter((a) => !a.isCorrect)?.length || 0,
            totalQuestions: data.answers?.length || 0,
            timeSpent: data.timeSpent || 0,
            timeLimit: data.quiz?.settings?.timeLimit,
            passingScore: data.quiz?.settings?.passingScore || 70,
            passed: data.isPassed || false,
            completedAt: data.submittedAt || new Date().toISOString(),
            answeredCount: data.answers?.length || 0,
            questions:
              data.answers?.map((answer, index) => {
                const question = answer.question || {};
                return {
                  id: question._id || answer.questionId || `q${index + 1}`,
                  question: question.text || `Question ${index + 1}`,
                  userAnswer: answer.userAnswer || "Not answered",
                  correctAnswer: getCorrectAnswer(question),
                  isCorrect: answer.isCorrect || false,
                  explanation: question.explanation || "",
                };
              }) || [],
          };
        } else {
          // Direct structure
          transformedResults = {
            quizTitle: attemptData.quiz?.title || "Quiz",
            quizId: attemptData.quiz?._id,
            score: attemptData.score || 0,
            correctAnswers:
              attemptData.answers?.filter((a) => a.isCorrect)?.length || 0,
            incorrectAnswers:
              attemptData.answers?.filter((a) => !a.isCorrect)?.length || 0,
            totalQuestions: attemptData.answers?.length || 0,
            timeSpent: attemptData.timeSpent || 0,
            timeLimit: attemptData.quiz?.settings?.timeLimit,
            passingScore: attemptData.quiz?.settings?.passingScore || 70,
            passed: attemptData.isPassed || false,
            completedAt: attemptData.submittedAt || new Date().toISOString(),
            answeredCount: attemptData.answers?.length || 0,
            questions:
              attemptData.answers?.map((answer, index) => {
                const question = answer.question || {};
                return {
                  id: question._id || answer.questionId || `q${index + 1}`,
                  question: question.text || `Question ${index + 1}`,
                  userAnswer: answer.userAnswer || "Not answered",
                  correctAnswer: getCorrectAnswer(question),
                  isCorrect: answer.isCorrect || false,
                  explanation: question.explanation || "",
                };
              }) || [],
          };
        }

        console.log("Transformed results:", transformedResults);
        setResults(transformedResults);

        // Fetch analytics for comparison
        if (transformedResults.quizId) {
          try {
            const analyticsData = await analyticsAPI.getQuizAnalytics(
              transformedResults.quizId,
            );
            console.log("Analytics data received:", analyticsData);
            setAnalytics(analyticsData);
          } catch (analyticsError) {
            console.warn("Could not fetch analytics:", analyticsError);
          }
        }

        // Clear cache to show updated stats
        cacheManager.invalidatePattern(/dashboard|analytics|recent/);
      } catch (error) {
        console.error("Error fetching results:", error);
        console.error("Error details:", {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        });
        toast.error(error.response?.data?.message || "Failed to load results");
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [attemptId, navigate]);

  // Toggle explanation
  const toggleExplanation = (questionId) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // Retry quiz
  const handleRetryQuiz = async () => {
    if (!results?.quizId) return;

    try {
      setRetrying(true);

      // ✅ FIX: Clean the quizId - remove any extra quotes or whitespace
      let quizId = results.quizId;

      // Clean up the quizId
      if (typeof quizId === "string") {
        // Remove any extra quotes and trim whitespace
        quizId = quizId.trim().replace(/^["']+|["']+$/g, "");
      }

      console.log("=== DEBUG RETRY QUIZ ===");
      console.log("Original quizId:", results.quizId);
      console.log("Cleaned quizId:", quizId);
      console.log("Cleaned quizId type:", typeof quizId);
      console.log("=== END DEBUG ===");

      // Prepare attempt data
      const attemptData = {
        quizId: quizId, // Use cleaned quizId
      };

      // Add access code if we have one
      if (accessCode) {
        attemptData.accessCode = accessCode;
      } else {
        // Try to get from sessionStorage
        const storedCode = sessionStorage.getItem(`quiz_${quizId}_accessCode`);
        if (storedCode) {
          attemptData.accessCode = storedCode;
        }
      }

      console.log("Sending attemptData:", attemptData);

      // Start a new attempt
      const newAttempt = await attemptAPI.start(attemptData);
      console.log("New attempt started:", newAttempt);

      toast.success("Starting new attempt...");

      // Navigate to quiz taking page with access code
      navigate(`/takequiz/${quizId}`, {
        state: { accessCode: attemptData.accessCode || accessCode },
      });
    } catch (error) {
      console.error("Error starting retry:", error);
      console.error("Error details:", error.response?.data);

      // Handle specific errors
      if (error.response?.data?.requiresAccessCode) {
        toast.error("Access code required for this private quiz");
        // Optionally redirect to access code modal
        navigate(`/quiz-details/${results.quizId}`);
      } else {
        toast.error(
          error.response?.data?.message || "Failed to start new attempt",
        );
      }

      setRetrying(false);
    }
  };

  // Share results
  const handleShareResults = async () => {
    if (!results) return;

    const shareText = `I scored ${results.score}% on "${results.quizTitle}"! 🎯`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Quiz Results",
          text: shareText,
          url: window.location.href,
        });
        toast.success("Results shared!");
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error sharing:", error);
        }
      }
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(shareText);
      toast.success("Results copied to clipboard!");
    }
  };

  // Download results (as text)
  const handleCreateChallenge = async () => {
    if (challengeLink) {
      navigator.clipboard.writeText(challengeLink);
      toast.success("Challenge link copied!");
      return;
    }
    setGeneratingChallenge(true);
    try {
      const quizId = results.quizId || location.state?.quizId;
      const attemptId = results.attemptId || location.state?.attemptId;
      const res = await challengeAPI.create({ quizId, attemptId });
      setChallengeLink(res.data.challengeLink);
      navigator.clipboard.writeText(res.data.challengeLink);
      toast.success("Challenge link copied to clipboard!");
    } catch {
      toast.error("Could not create challenge link.");
    } finally {
      setGeneratingChallenge(false);
    }
  };

  const handleDownloadResults = () => {
    if (!results) return;

    const content = `
Quiz Results - ${results.quizTitle}
=====================================
Date: ${new Date(results.completedAt).toLocaleDateString()}
Score: ${results.score}%
Correct: ${results.correctAnswers}/${results.totalQuestions}
Time: ${formatTime(results.timeSpent)}
Status: ${results.passed ? "PASSED ✓" : "NOT PASSED ✗"}

Questions Review:
${(results.questions || [])
  .map(
    (q, i) => `
${i + 1}. ${q.question}
   Your Answer: ${q.userAnswer || "Not answered"}
   Correct Answer: ${q.correctAnswer}
   Status: ${q.isCorrect ? "✓ Correct" : "✗ Incorrect"}
`,
  )
  .join("\n")}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `quiz-results-${attemptId}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("Results downloaded!");
  };

  // Format time
  const formatTime = (seconds) => {
    if (!seconds) return "--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  // Format detailed time
  const formatDetailedTime = (seconds) => {
    if (!seconds) return "--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} minutes ${secs} seconds`;
  };

  // Get percentile
  const getPercentile = () => {
    if (!analytics?.scoreDistribution || !results?.score) return null;

    const belowScore = analytics.scoreDistribution.filter(
      (s) => s.score < results.score,
    ).length;
    const total = analytics.scoreDistribution.length;

    return total > 0 ? Math.round((belowScore / total) * 100) : null;
  };

  // Get score color
  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  // Loading state
  if (loading) {
    console.log("QuizResultsPage: Loading state");
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">
            Loading results for attempt: {attemptId}
          </p>
        </div>
      </div>
    );
  }

  // Error state - no results or no questions
  if (!results || !results.questions || results.questions.length === 0) {
    console.log("QuizResultsPage: No results or questions state");
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {results ? "No Question Data Available" : "Results Not Found"}
          </h2>
          <p className="text-gray-600 mb-6">
            {results
              ? "The quiz results don't contain any question data."
              : `The quiz results for attempt ID "${attemptId}" don't exist.`}
          </p>
          <VariantButton onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </VariantButton>
        </div>
      </div>
    );
  }

  // Safe access to results
  const displayedQuestions = showAllQuestions
    ? results.questions
    : results.questions.slice(0, 3);

  const isPassed = results.passed || false;
  const percentile = getPercentile();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Banner */}
        <div
          className={`rounded-2xl p-8 mb-8 text-center ${
            isPassed
              ? "bg-linear-to-r from-green-500 to-green-600"
              : "bg-linear-to-r from-red-500 to-red-600"
          }`}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
            {isPassed ? (
              <Trophy className="w-8 h-8 text-white" />
            ) : (
              <X className="w-8 h-8 text-white" />
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {isPassed ? "Congratulations! 🎉" : "Keep Trying! 💪"}
          </h1>
          <p className="text-xl text-white mb-2">
            {isPassed ? "You Passed!" : "You didn't pass this time"}
          </p>
          <p className="text-white opacity-90">{results.quizTitle || "Quiz"}</p>

          {/* Share & Download Buttons */}
          <div className="flex gap-3 justify-center mt-6">
            <button
              onClick={handleShareResults}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <button
              onClick={handleDownloadResults}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button
              onClick={handleCreateChallenge}
              disabled={generatingChallenge}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Swords className="w-4 h-4" />
              {generatingChallenge
                ? "Creating..."
                : challengeLink
                  ? "Copy Link"
                  : "Challenge a Friend"}
            </button>
          </div>
        </div>

        {/* Challenge Result Banner */}
        {(challengeResult || location.state?.challengeToken) && results && (
          <ChallengeResultBanner
            challengeResult={challengeResult}
            myScore={results.score}
            token={location.state?.challengeToken}
          />
        )}

        {/* Score Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-3">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div
              className={`text-3xl font-bold mb-1 ${getScoreColor(results.score || 0)}`}
            >
              {results.score || 0}%
            </div>
            <p className="text-gray-600 text-sm">Overall Score</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {results.correctAnswers || 0}/{results.totalQuestions || 0}
            </div>
            <p className="text-gray-600 text-sm">Correct Answers</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mb-3">
              <X className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {results.incorrectAnswers || 0}/{results.totalQuestions || 0}
            </div>
            <p className="text-gray-600 text-sm">Incorrect Answers</p>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Performance Summary
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Time Performance */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">
                Time Performance
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Time Taken:</span>
                  <span className="font-semibold text-gray-900">
                    {formatDetailedTime(results.timeSpent)}
                  </span>
                </div>
                {results.timeLimit && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Time Allowed:</span>
                    <span className="font-semibold text-gray-900">
                      {results.timeLimit} minutes
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Average per Question:</span>
                  <span className="font-semibold text-gray-900">
                    {formatTime(
                      Math.round(
                        (results.timeSpent || 0) /
                          (results.totalQuestions || 1),
                      ),
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Quiz Statistics */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">
                Quiz Statistics
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Questions Answered:</span>
                  <span className="font-semibold text-gray-900">
                    {results.answeredCount || results.totalQuestions || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Passing Score:</span>
                  <span className="font-semibold text-gray-900">
                    {results.passingScore || 70}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Completed:</span>
                  <span className="font-semibold text-gray-900">
                    {new Date(results.completedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison with Others */}
        {analytics && percentile !== null && (
          <div className="bg-linear-to-br from-purple-50 to-blue-50 border border-purple-100 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">
                  You're in the Top {100 - percentile}%!
                </h3>
                <p className="text-sm text-gray-700 mb-4">
                  Your score is better than {percentile}% of students who took
                  this quiz.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {analytics.averageScore || 0}%
                    </div>
                    <div className="text-xs text-gray-600">Class Average</div>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {analytics.highestScore || 0}%
                    </div>
                    <div className="text-xs text-gray-600">Highest Score</div>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-gray-600">
                      {analytics.totalAttempts || 0}
                    </div>
                    <div className="text-xs text-gray-600">Total Attempts</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Question Review */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Question Review ({results.questions.length} questions)
          </h2>

          <div className="space-y-4">
            {displayedQuestions.map((q, index) => (
              <div
                key={q.id || index}
                className={`border-2 rounded-xl p-4 ${
                  q.isCorrect
                    ? "border-green-200 bg-green-50"
                    : "border-red-200 bg-red-50"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        q.isCorrect ? "bg-green-600" : "bg-red-600"
                      }`}
                    >
                      {q.isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-white" />
                      ) : (
                        <X className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <span className="font-semibold text-gray-900">
                      Question {index + 1}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      q.isCorrect ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {q.isCorrect ? "Correct" : "Incorrect"}
                  </span>
                </div>

                <p className="text-gray-900 font-medium mb-3">{q.question}</p>

                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-gray-600">Your answer: </span>
                    <span
                      className={`text-sm font-medium ${
                        q.isCorrect ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {q.userAnswer || "Not answered"}
                    </span>
                  </div>

                  {!q.isCorrect && (
                    <div>
                      <span className="text-sm text-gray-600">
                        Correct answer:{" "}
                      </span>
                      <span className="text-sm font-medium text-green-600">
                        {q.correctAnswer}
                      </span>
                    </div>
                  )}
                </div>

                {/* AI Explanation Button */}
                {!q.isCorrect && (
                  <button
                    onClick={() =>
                      setExplanationDrawer({ open: true, question: q })
                    }
                    className="mt-3 flex items-center gap-2 text-purple-600 text-sm font-medium hover:text-purple-700 transition bg-purple-50 px-3 py-1.5 rounded-lg"
                  >
                    <span>✨</span>
                    Why was I wrong? (AI)
                  </button>
                )}

                {/* Explanation Section for Incorrect Answers */}
                {!q.isCorrect && q.explanation && (
                  <div className="mt-4">
                    <button
                      onClick={() => toggleExplanation(q.id)}
                      className="flex items-center gap-2 text-blue-600 font-medium hover:text-blue-700 transition"
                    >
                      <Lightbulb className="w-4 h-4" />
                      <span>
                        {expandedQuestions[q.id] ? "Hide" : "Show"} Explanation
                      </span>
                      {expandedQuestions[q.id] ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {expandedQuestions[q.id] && (
                      <div className="mt-3 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                        <div className="flex gap-2">
                          <Lightbulb className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!showAllQuestions && results.questions.length > 3 && (
            <div className="text-center mt-6">
              <button
                onClick={() => setShowAllQuestions(true)}
                className="inline-flex items-center gap-2 text-blue-600 font-medium hover:underline"
              >
                <span>View All Questions ({results.questions.length})</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Performance Feedback */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Performance Feedback
          </h2>

          <div className="space-y-4">
            {/* Great Job / Areas of Strength */}
            {isPassed && (
              <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Great Job! 🌟
                    </h3>
                    <p className="text-sm text-gray-700">
                      You've successfully passed this quiz with a score of{" "}
                      {results.score}%. {results.correctAnswers} out of{" "}
                      {results.totalQuestions} questions answered correctly.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Areas for Improvement */}
            {(results.incorrectAnswers || 0) > 0 && (
              <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4">
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Areas for Improvement
                    </h3>
                    <p className="text-sm text-gray-700">
                      You got {results.incorrectAnswers} question
                      {results.incorrectAnswers > 1 ? "s" : ""} wrong. Review
                      the explanations above to strengthen your understanding.
                      {!isPassed &&
                        " Consider retrying this quiz after reviewing the material."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Perfect Score Achievement */}
            {results.score === 100 && (
              <div className="bg-linear-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Perfect Score! 🏆
                    </h3>
                    <p className="text-sm text-gray-700">
                      Outstanding! You've achieved a perfect score on this quiz.
                      Your mastery of the material is exceptional!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <VariantButton
            variant="secondary"
            onClick={handleRetryQuiz}
            disabled={retrying}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <RefreshCw
              className={`w-5 h-5 ${retrying ? "animate-spin" : ""}`}
            />
            <span>{retrying ? "Starting..." : "Retake Quiz"}</span>
          </VariantButton>
          <VariantButton
            onClick={() => navigate("/dashboard")}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </VariantButton>
        </div>
      </main>

      {/* AI Explanation Drawer */}
      <ExplanationDrawer
        isOpen={explanationDrawer.open}
        onClose={() => setExplanationDrawer({ open: false, question: null })}
        attemptId={attemptId}
        question={explanationDrawer.question}
      />
    </div>
  );
};

export default QuizResultsPage;
