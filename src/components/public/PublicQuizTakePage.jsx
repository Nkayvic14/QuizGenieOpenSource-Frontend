import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Clock,
  Flag,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader,
  RotateCcw,
} from "lucide-react";
import PublicLayout from "./PublicLayout";
import { quizAPI } from "../../api/quiz";
import api from "../../api/config";
import toast from "react-hot-toast";

const PublicQuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const initCalledRef = useRef(false);

  const [quizData, setQuizData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch quiz and start anonymous attempt
  useEffect(() => {
    const initQuiz = async () => {
      if (initCalledRef.current) return;
      initCalledRef.current = true;

      try {
        setLoading(true);

        // Fetch quiz details (no auth needed for public quizzes)
        const response = await quizAPI.getQuizById(quizId);
        const quiz = response.data || response;

        if (!quiz || !quiz.questions || quiz.questions.length === 0) {
          setError("This quiz has no questions.");
          return;
        }

        // Normalize questions
        const normalizedQuestions = quiz.questions
          .filter((q) => q && typeof q === "object" && q._id)
          .map((q) => ({
            _id: q._id || q.id,
            text: q.text || q.question || "Question text unavailable",
            type: q.type || "multipleChoice",
            options: (q.options || []).map((opt) =>
              typeof opt === "string"
                ? { text: opt }
                : { text: opt.text || String(opt), _id: opt._id },
            ),
            points: q.points || 5,
          }));

        if (normalizedQuestions.length === 0) {
          setError("Could not load questions. Please try again.");
          return;
        }

        setQuizData(quiz);
        setQuestions(normalizedQuestions);

        // Start anonymous attempt — no auth token needed (optionalAuth on backend)
        try {
          const attemptResponse = await api.post("/api/attempts/start", {
            quizId,
          });
          const attempt = attemptResponse.data?.data || attemptResponse.data;
          setAttemptId(attempt?._id || attempt?.id || `anon-${Date.now()}`);
        } catch (attemptErr) {
          console.warn(
            "Could not start attempt, proceeding anyway:",
            attemptErr,
          );
          setAttemptId(`anon-${Date.now()}`);
        }

        // Set timer
        const timeLimit = quiz.settings?.timeLimit;
        if (timeLimit && timeLimit > 0) {
          setTimeRemaining(timeLimit * 60);
        }
      } catch (err) {
        console.error("Error initializing public quiz:", err);
        if (err.response?.status === 403) {
          setError("This quiz is private and requires authentication.");
        } else if (err.response?.status === 404) {
          setError("Quiz not found.");
        } else {
          setError("Failed to load quiz. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (quizId) initQuiz();
  }, [quizId]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) {
      if (timeRemaining === 0) {
        toast.error("Time's up! Submitting quiz...");
        handleSubmit(true);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining]);

  const formatTime = (seconds) => {
    if (seconds === null) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleClearAnswer = () => {
    const qId = questions[currentQuestion]?._id;
    if (!qId) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const toggleFlag = (questionId) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      next.has(questionId) ? next.delete(questionId) : next.add(questionId);
      return next;
    });
  };

  const handleSubmit = useCallback(
    async (autoSubmit = false) => {
      if (!autoSubmit) {
        setShowSubmitModal(true);
        return;
      }

      try {
        setSubmitting(true);

        const formattedAnswers = Object.entries(answers).map(
          ([questionId, answer]) => ({
            questionId,
            userAnswer: typeof answer === "string" ? answer : String(answer),
            isFlagged: flaggedQuestions.has(questionId),
          }),
        );

        const timeLimitSecs = quizData?.settings?.timeLimit
          ? quizData.settings.timeLimit * 60
          : null;
        const timeSpent = timeLimitSecs
          ? timeLimitSecs - (timeRemaining || 0)
          : null;

        const submissionData = {
          answers: formattedAnswers,
          ...(timeSpent !== null && { timeSpent }),
          flaggedQuestions: Array.from(flaggedQuestions),
        };

        let finalAttemptId = attemptId;

        if (attemptId && !attemptId.startsWith("anon-")) {
          try {
            const result = await api.post(
              `/api/attempts/${attemptId}/submit`,
              submissionData,
            );
            finalAttemptId =
              result.data?.data?._id ||
              result.data?.data?.attemptId ||
              attemptId;
          } catch (submitErr) {
            console.error("Submit error:", submitErr);
            // Still navigate — backend might have processed it
          }
        }

        toast.success("Quiz submitted! 🎉");
        navigate(`/public/quiz/${quizId}/results?attemptId=${finalAttemptId}`);
      } catch (err) {
        console.error("Error submitting quiz:", err);
        toast.error("Failed to submit quiz. Please try again.");
        setSubmitting(false);
      }
    },
    [
      answers,
      flaggedQuestions,
      attemptId,
      quizId,
      quizData,
      timeRemaining,
      navigate,
    ],
  );

  // ─── Loading / Error states ────────────────────────────────────────────────
  if (loading) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Loading quiz...</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Go Back
            </button>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const currentQ = questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;
  const progress =
    questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;
  const selectedAnswer = currentQ ? answers[currentQ._id] : undefined;
  const isFlagged = currentQ ? flaggedQuestions.has(currentQ._id) : false;
  const timeIsWarning = timeRemaining !== null && timeRemaining < 120;

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">
                {quizData?.title}
              </h1>
              <p className="text-sm text-gray-600">
                Question {currentQuestion + 1} of {questions.length}
              </p>
            </div>
            {timeRemaining !== null && (
              <div
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                  timeIsWarning
                    ? "bg-red-50 border-red-200"
                    : "bg-orange-50 border-orange-200"
                }`}
              >
                <Clock
                  className={`w-5 h-5 ${timeIsWarning ? "text-red-600" : "text-orange-600"}`}
                />
                <span
                  className={`font-semibold ${timeIsWarning ? "text-red-900" : "text-orange-900"}`}
                >
                  {formatTime(timeRemaining)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>
                {answeredCount} of {questions.length} answered
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Question Area */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                      Question {currentQuestion + 1}
                    </span>
                    {currentQ?.type === "trueFalse" && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                        True/False
                      </span>
                    )}
                    {currentQ?.type === "multipleChoice" && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                        Multiple Choice
                      </span>
                    )}
                    {currentQ?.type === "shortAnswer" && (
                      <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
                        Short Answer
                      </span>
                    )}
                    {currentQ?.points && (
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-semibold">
                        {currentQ.points} pts
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {currentQ?.text}
                  </h2>
                </div>
                <button
                  onClick={() => currentQ && toggleFlag(currentQ._id)}
                  className={`ml-4 p-2 rounded-lg transition ${
                    isFlagged
                      ? "bg-yellow-100 text-yellow-600"
                      : "bg-gray-100 text-gray-400 hover:text-gray-600"
                  }`}
                  title={isFlagged ? "Unflag question" : "Flag for review"}
                >
                  <Flag className="w-5 h-5" />
                </button>
              </div>

              {/* Multiple Choice / True-False */}
              {currentQ?.type !== "shortAnswer" &&
                currentQ?.options?.length > 0 && (
                  <div className="space-y-3">
                    {currentQ.options.map((option, index) => (
                      <button
                        key={option._id || index}
                        onClick={() =>
                          handleAnswerSelect(currentQ._id, option.text)
                        }
                        className={`w-full text-left p-4 rounded-xl border-2 transition ${
                          selectedAnswer === option.text
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              selectedAnswer === option.text
                                ? "border-blue-600 bg-blue-600"
                                : "border-gray-300"
                            }`}
                          >
                            {selectedAnswer === option.text && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="text-gray-900 font-medium">
                            {option.text}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

              {/* Short Answer */}
              {currentQ?.type === "shortAnswer" && (
                <textarea
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={4}
                  placeholder="Type your answer here..."
                  value={
                    typeof selectedAnswer === "string" ? selectedAnswer : ""
                  }
                  onChange={(e) =>
                    currentQ && handleAnswerSelect(currentQ._id, e.target.value)
                  }
                />
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between gap-4">
              <button
                onClick={handleClearAnswer}
                disabled={selectedAnswer === undefined}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                Clear
              </button>

              <div className="flex gap-3">
                <button
                  onClick={() =>
                    setCurrentQuestion(Math.max(0, currentQuestion - 1))
                  }
                  disabled={currentQuestion === 0}
                  className="flex items-center gap-2 px-6 py-2 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                {currentQuestion === questions.length - 1 ? (
                  <button
                    onClick={() => setShowSubmitModal(true)}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      setCurrentQuestion(
                        Math.min(questions.length - 1, currentQuestion + 1),
                      )
                    }
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-4 shadow-sm sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Questions</h3>
              <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
                {questions.map((q, index) => (
                  <button
                    key={q._id || index}
                    onClick={() => setCurrentQuestion(index)}
                    className={`aspect-square rounded-lg font-semibold text-sm transition relative ${
                      index === currentQuestion
                        ? "bg-blue-600 text-white"
                        : answers[q._id]
                          ? "bg-green-100 text-green-700 border border-green-300"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {index + 1}
                    {flaggedQuestions.has(q._id) && (
                      <Flag className="w-3 h-3 absolute top-0.5 right-0.5 text-yellow-500 fill-yellow-400" />
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-blue-600" />
                  <span>Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-green-100 border border-green-300" />
                  <span>Answered ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-gray-100" />
                  <span>Not answered ({questions.length - answeredCount})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center">
              Submit Quiz?
            </h3>
            <p className="text-gray-600 mb-2 text-center">
              You have answered <strong>{answeredCount}</strong> out of{" "}
              <strong>{questions.length}</strong> questions.
            </p>
            {answeredCount < questions.length && (
              <p className="text-sm text-orange-600 mb-4 text-center">
                ⚠️ {questions.length - answeredCount} question(s) not answered
              </p>
            )}
            <p className="text-sm text-gray-500 mb-6 text-center">
              Once submitted, you cannot change your answers.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
              >
                Review
              </button>
              <button
                onClick={() => {
                  setShowSubmitModal(false);
                  handleSubmit(true);
                }}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader className="w-4 h-4 animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};

export default PublicQuizTakePage;
