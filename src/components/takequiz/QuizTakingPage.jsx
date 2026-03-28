/* eslint-disable react-hooks/exhaustive-deps */

import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader,
} from "lucide-react";
import Logo from "../../assets/logo.svg?react";
import Button from "../ui/Button";
import { quizAPI } from "../../api/quiz";
import { attemptAPI } from "../../api/attempts";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const { VariantButton } = Button;

const QuizTakingPage = () => {
  const navigate = useNavigate();
  const { quizId: paramQuizId } = useParams(); // Get from URL params like /takequiz/:quizId
  const location = useLocation();
  const searchQuizId = new URLSearchParams(location.search).get("id"); // Get from query params like /takequiz?id=...

  const accessCode = location.state?.accessCode;
  const challengeToken = location.state?.challengeToken;
  // Use quizId from URL params first, then from search params
  const quizId = paramQuizId || searchQuizId;
  const { user } = useAuth();

  // State
  const [quizData, setQuizData] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [error, setError] = useState(null);
  const initCalledRef = useRef(false);

  useEffect(() => {
    // Store access code in sessionStorage if it exists
    if (location.state?.accessCode) {
      sessionStorage.setItem(
        `quiz_${quizId}_accessCode`,
        location.state.accessCode,
      );
    }
  }, [quizId, location.state]);

  // Fetch quiz data and start attempt — runs exactly once
  useEffect(() => {
    const initQuiz = async () => {
      if (initCalledRef.current) return;
      initCalledRef.current = true;
      if (!quizId) {
        toast.error("No quiz ID provided");
        navigate("/dashboard");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch quiz details
        let quizResponse;
        try {
          const params = {};
          if (accessCode) {
            params.accessCode = accessCode;
          }
          quizResponse = await quizAPI.getQuizById(quizId, params);
        } catch (quizError) {
          console.error("Error fetching quiz:", quizError);

          if (quizError.response?.data?.requiresAccessCode) {
            toast.error("This quiz requires an access code");
            navigate("/available-quiz"); // Go back to quizzes page
            return;
          }

          toast.error("Failed to load quiz details");
          navigate("/dashboard");
          return;
        }

        // Handle different response structures
        const quiz = quizResponse.data || quizResponse.quiz || quizResponse;

        // ===== DIAGNOSTIC LOGGING =====
        console.log("📦 Raw quiz response:", quizResponse);
        console.log("📋 Quiz object:", quiz);
        console.log("❓ Questions array:", quiz?.questions);
        if (quiz?.questions?.length > 0) {
          console.log(
            "🔍 First question (raw):",
            JSON.stringify(quiz.questions[0], null, 2),
          );
          console.log(
            "🔍 All question texts:",
            quiz.questions.map((q, i) => ({
              index: i,
              text: q.text,
              question: q.question,
              type: q.type,
              hasOptions: !!q.options?.length,
              optionsCount: q.options?.length || 0,
            })),
          );
        }
        // ===== END DIAGNOSTIC LOGGING =====

        if (!quiz || !quiz.questions || quiz.questions.length === 0) {
          toast.error("Quiz has no questions");
          navigate("/dashboard");
          return;
        }

        // Normalize questions to a consistent shape regardless of backend field naming
        const normalizedQuiz = {
          ...quiz,
          questions: quiz.questions.map((q) => {
            // Normalize options: backend may send [{ text, isCorrect }] or ["string"] or nothing
            let options = q.options || [];
            if (
              options.length > 0 &&
              typeof options[0] === "object" &&
              options[0] !== null
            ) {
              // Already objects — ensure each has a .text field
              options = options.map((opt) => ({
                text: opt.text || opt.label || opt.value || String(opt),
                isCorrect: opt.isCorrect ?? false,
              }));
            }
            // If options is empty but type is trueFalse, synthesize them
            if (
              options.length === 0 &&
              (q.type === "trueFalse" || q.type === "true_false")
            ) {
              options = [
                {
                  text: "True",
                  isCorrect:
                    q.correctAnswer === "True" || q.correctAnswer === true,
                },
                {
                  text: "False",
                  isCorrect:
                    q.correctAnswer === "False" || q.correctAnswer === false,
                },
              ];
            }

            return {
              _id: q._id || q.id,
              id: q._id || q.id,
              // Normalize text field — backend may use 'question', 'text', 'prompt', or 'title'
              text:
                q.text ||
                q.question ||
                q.prompt ||
                q.title ||
                "Question text unavailable",
              question:
                q.text ||
                q.question ||
                q.prompt ||
                q.title ||
                "Question text unavailable",
              type:
                q.type ||
                (options.length > 0 ? "multipleChoice" : "shortAnswer"),
              options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation || "",
              points: q.points || 5,
              difficulty: q.difficulty || "medium",
            };
          }),
        };

        setQuizData(normalizedQuiz);

        // Start a new attempt
        let attempt;
        try {
          const attemptData = {
            quizId: quizId,
            ...(accessCode && { accessCode: accessCode }),
          };

          const attemptResponse = await attemptAPI.start(attemptData);
          attempt = attemptResponse.data || attemptResponse;
          setAttemptId(attempt._id || attempt.id || attempt.attemptId);
        } catch (attemptError) {
          console.error("Error starting attempt:", attemptError);

          // Check if error is due to missing access code
          if (attemptError.response?.data?.requiresAccessCode) {
            toast.error("Access code required for this private quiz");
            navigate("/available-quiz");
            return;
          }

          // If starting attempt fails, still allow taking the quiz in offline mode
          setAttemptId(`temp-${Date.now()}`);
          toast.error(
            "Could not start official attempt, but you can still take the quiz",
          );
        }

        const timeLimitMinutes =
          quiz.settings?.timeLimit ?? quiz.timeLimit ?? null;
        if (timeLimitMinutes && timeLimitMinutes > 0) {
          setTimeRemaining(timeLimitMinutes * 60);
        } else {
          setTimeRemaining(null);
        }

        // Load any existing progress from attempt
        if (attempt?.answers) {
          setAnswers(attempt.answers);
        }
        if (attempt?.flaggedQuestions) {
          setFlagged(new Set(attempt.flaggedQuestions));
        }

        toast.success("Quiz started! Good luck! 🎯");
      } catch (error) {
        console.error("Error initializing quiz:", error);
        setError(error.message || "Failed to start quiz");
        toast.error(error.response?.data?.message || "Failed to start quiz");
      } finally {
        setLoading(false);
      }
    };

    initQuiz();
  }, [quizId, navigate]);

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) {
      if (timeRemaining === 0) {
        console.log("Time's up! Auto-submitting...");
        toast.error("Time's up! Submitting quiz...");
        handleSubmitQuiz(true);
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
  }, [timeRemaining]);

  useEffect(() => {
    if (accessCode && quizId) {
      sessionStorage.setItem(`quiz_${quizId}_accessCode`, accessCode);
      console.log("Access code stored in sessionStorage for quiz:", quizId);
    }
  }, [accessCode, quizId]);
  // Auto-save answers every 30 seconds
  useEffect(() => {
    if (!attemptId || Object.keys(answers).length === 0) return;

    const autoSaveInterval = setInterval(() => {
      saveProgress(true);
    }, 30000); // 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [attemptId, answers, flagged]);

  // Save progress to backend
  const saveProgress = useCallback(
    async (isAutoSave = false) => {
      if (!attemptId || attemptId.startsWith("temp-")) return;

      try {
        if (isAutoSave) setAutoSaving(true);

        // Format answers for backend
        const formattedAnswers = Object.entries(answers).map(
          ([questionId, answer]) => {
            if (typeof answer === "number") {
              const currentQ = quizData.questions.find(
                (q) => (q._id || q.id) === questionId,
              );
              const answerText =
                currentQ?.options?.[answer] || answer.toString();
              return {
                questionId: questionId,
                userAnswer: answerText,
                isFlagged: flagged.has(questionId),
              };
            }

            return {
              questionId: answer.questionId || questionId,
              userAnswer: answer.userAnswer || answer.toString(),
              isFlagged: flagged.has(questionId),
            };
          },
        );

        // Prepare progress data
        const progressData = {
          answers: formattedAnswers, // Send as array
          flaggedQuestions: Array.from(flagged),
          currentQuestion,
          timeRemaining,
          lastActivity: new Date().toISOString(),
        };

        // Try to update attempt if it's a real attempt (not temp)
        await attemptAPI.updateAttempt(attemptId, progressData);

        setLastSaved(new Date());
        if (!isAutoSave) {
          toast.success("Progress saved!");
        }
      } catch (error) {
        console.error("Error saving progress:", error);
        if (!isAutoSave) {
          toast.error(
            "Failed to save progress. Your answers are saved locally.",
          );
        }
        // Save to localStorage as backup
        localStorage.setItem(
          `quiz-progress-${quizId}`,
          JSON.stringify({
            answers,
            flagged: Array.from(flagged),
            currentQuestion,
            lastSaved: new Date().toISOString(),
          }),
        );
      } finally {
        if (isAutoSave) setAutoSaving(false);
      }
    },
    [
      attemptId,
      answers,
      flagged,
      currentQuestion,
      timeRemaining,
      quizId,
      quizData,
    ],
  );

  // Load saved progress from localStorage on mount
  useEffect(() => {
    if (!quizId) return;

    const savedProgress = localStorage.getItem(`quiz-progress-${quizId}`);
    if (savedProgress) {
      try {
        const progress = JSON.parse(savedProgress);
        if (progress.answers) {
          setAnswers(progress.answers);
        }
        if (progress.flagged) {
          setFlagged(new Set(progress.flagged));
        }
        if (progress.currentQuestion !== undefined) {
          setCurrentQuestion(progress.currentQuestion);
        }
        console.log("Loaded saved progress from localStorage (timer excluded)");
      } catch (e) {
        console.error("Error loading saved progress:", e);
      }
    }
  }, [quizId]);

  // Format time
  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Get time color based on remaining time
  const getTimeColor = () => {
    if (timeRemaining === null) return "text-gray-600";
    if (timeRemaining < 5 * 60) return "text-red-600"; // Less than 5 minutes
    if (timeRemaining < 15 * 60) return "text-orange-600"; // Less than 15 minutes
    return "text-blue-600";
  };

  // Answer handlers — optionIndexOrText is a number for MC/TF, string for shortAnswer
  const handleAnswerSelect = (questionId, optionIndexOrText) => {
    const currentQ = quizData.questions.find(
      (q) => (q._id || q.id) === questionId,
    );
    if (!currentQ) return;
    if (typeof optionIndexOrText === "string") {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: {
          questionId,
          userAnswer: optionIndexOrText,
          type: "shortAnswer",
          questionText: currentQ.text || currentQ.question,
        },
      }));
      return;
    }
    const options = currentQ.options || [];
    if (options.length === 0) return;
    const selectedOption = options[optionIndexOrText];
    if (!selectedOption) return;
    const answerText =
      typeof selectedOption === "string"
        ? selectedOption
        : selectedOption.text || String(selectedOption);
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        userAnswer: answerText,
        optionIndex: optionIndexOrText,
        questionText: currentQ.text || currentQ.question,
        options: currentQ.options,
        type: currentQ.type || "multipleChoice",
      },
    }));
  };

  const handleClearAnswer = () => {
    const currentQuestionId =
      quizData.questions[currentQuestion]._id ||
      quizData.questions[currentQuestion].id;
    setAnswers((prev) => {
      const newAnswers = { ...prev };
      delete newAnswers[currentQuestionId];
      return newAnswers;
    });
  };

  const handleFlagQuestion = () => {
    const currentQuestionId =
      quizData.questions[currentQuestion]._id ||
      quizData.questions[currentQuestion].id;
    setFlagged((prev) => {
      const newFlagged = new Set(prev);
      if (newFlagged.has(currentQuestionId)) {
        newFlagged.delete(currentQuestionId);
      } else {
        newFlagged.add(currentQuestionId);
      }
      return newFlagged;
    });
  };

  // Navigation handlers
  const handleNext = () => {
    if (currentQuestion < quizData.questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleQuestionJump = (index) => {
    setCurrentQuestion(index);
  };

  // Submit quiz
  const handleSubmitQuiz = async (autoSubmit = false) => {
    if (!autoSubmit) {
      setShowSubmitModal(true);
      return;
    }

    try {
      setSubmitting(true);

      // Prepare answers in backend format
      const formattedAnswers = Object.entries(answers).map(
        ([questionId, answer]) => {
          // If answer is just an index (old format), convert it
          if (typeof answer === "number") {
            const currentQ = quizData.questions.find(
              (q) => (q._id || q.id) === questionId,
            );
            const answerText = currentQ?.options?.[answer] || answer.toString();
            return {
              questionId: questionId,
              userAnswer: answerText,
              isFlagged: flagged.has(questionId),
            };
          }

          // If answer is already an object (new format)
          return {
            questionId: answer.questionId || questionId,
            userAnswer: answer.userAnswer || answer.toString(),
            isFlagged: flagged.has(questionId),
          };
        },
      );

      // Prepare submission data
      const submissionData = {
        answers: formattedAnswers, // Send as array, not object
        timeSpent: quizData.timeLimit
          ? quizData.timeLimit * 60 - (timeRemaining || 0)
          : null,
        flaggedQuestions: Array.from(flagged),
      };

      console.log("Submitting quiz with formatted answers:", {
        attemptId,
        quizId,
        answers: formattedAnswers,
        answersCount: formattedAnswers.length,
        submissionData,
      });

      let result;
      if (attemptId && !attemptId.startsWith("temp-")) {
        // Submit the attempt to backend
        console.log("Submitting to backend with attemptId:", attemptId);
        try {
          result = await attemptAPI.submit(attemptId, submissionData);
          console.log("Submission API response:", result);
        } catch (apiError) {
          console.error("API submission error:", apiError);
          // Create a temp result if API fails
          result = {
            data: {
              attemptId: `temp-fallback-${Date.now()}`,
              score: Math.round(
                (formattedAnswers.length / quizData.questions.length) * 100,
              ),
              totalQuestions: quizData.questions.length,
            },
          };
        }
      } else {
        // For temp attempts, just navigate to results
        console.log("Using temp attempt");
        result = {
          data: {
            attemptId: `temp-${Date.now()}`,
            score: Math.round(
              (formattedAnswers.length / quizData.questions.length) * 100,
            ),
            totalQuestions: quizData.questions.length,
          },
        };
      }

      const finalAttemptId =
        result.data?.attemptId || attemptId || `temp-${Date.now()}`;
      console.log("Final attemptId to navigate with:", finalAttemptId);

      // Clear localStorage
      localStorage.removeItem(`quiz-progress-${quizId}`);

      toast.success("Quiz submitted successfully! 🎉");

      // Navigate to results
      if (finalAttemptId) {
        console.log("Navigating to:", `/quizresult/${finalAttemptId}`);
        navigate(`/quizresult/${finalAttemptId}`, {
          state: challengeToken ? { challengeToken } : undefined,
        });
      } else {
        console.log("No attemptId, navigating to dashboard");
        navigate(`/quizresult/temp-${Date.now()}`);
      }
    } catch (error) {
      console.error("Error submitting quiz:", error);
      toast.error(error.response?.data?.message || "Failed to submit quiz");
      setSubmitting(false);
    }
  };

  const confirmSubmit = () => {
    setShowSubmitModal(false);
    handleSubmitQuiz(true);
  };

  // Exit handlers
  const handleExitQuiz = () => {
    setShowExitModal(true);
  };

  const confirmExit = async () => {
    // Save progress before exiting
    await saveProgress();
    localStorage.removeItem(`quiz-progress-${quizId}`);
    navigate("/dashboard");
  };

  // Question status helpers
  const getQuestionStatus = (index) => {
    const question = quizData.questions[index];
    const questionId = question._id || question.id;
    if (index === currentQuestion) return "current";
    if (answers[questionId] !== undefined) return "answered";
    if (flagged.has(questionId)) return "flagged";
    return "not-answered";
  };

  const getQuestionStatusClass = (status) => {
    switch (status) {
      case "current":
        return "bg-blue-600 text-white border-blue-600";
      case "answered":
        return "bg-green-600 text-white border-green-600";
      case "flagged":
        return "bg-yellow-400 text-gray-900 border-yellow-400";
      default:
        return "bg-white text-gray-600 border-gray-300";
    }
  };

  // Calculate progress
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flagged.size;
  const notAnsweredCount = quizData
    ? quizData.questions.length - answeredCount
    : 0;
  const progress =
    quizData && quizData.questions.length > 0
      ? (answeredCount / quizData.questions.length) * 100
      : 0;

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4 mx-auto" />
          <p className="text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !quizData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md p-6">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {error ? "Error Loading Quiz" : "Quiz Not Found"}
          </h2>
          <p className="text-gray-600 mb-6">
            {error ||
              "The quiz you're looking for doesn't exist or has no questions."}
          </p>
          <div className="flex gap-3 justify-center">
            <VariantButton
              variant="secondary"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </VariantButton>
            <VariantButton onClick={() => window.location.reload()}>
              Retry
            </VariantButton>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = quizData.questions[currentQuestion];
  const currentQuestionId = currentQ._id || currentQ.id;
  const selectedAnswer = answers[currentQuestionId];
  const selectedOptionIndex =
    typeof selectedAnswer === "object"
      ? selectedAnswer.optionIndex
      : selectedAnswer;
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center">
                <Logo className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <span className="text-xl md:text-2xl font-semibold text-gray-900">
                QuizGenie
              </span>
            </div>
            <div className="flex gap-4 md:gap-8 items-center">
              {/* Timer */}
              {timeRemaining !== null && (
                <div
                  className={`flex items-center gap-2 px-3 md:px-4 py-2 bg-red-50 border border-red-200 rounded-lg ${getTimeColor()}`}
                >
                  <Clock className="w-4 md:w-5 h-4 md:h-5" />
                  <span className="font-semibold text-base md:text-lg">
                    {formatTime(timeRemaining)}
                  </span>
                </div>
              )}

              {/* User Info - Desktop */}
              <div className="hidden md:flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                  {user?.firstName?.[0]}
                  {user?.lastName?.[0]}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>

              {/* Exit Button */}
              <button
                onClick={handleExitQuiz}
                className="text-sm md:text-base text-gray-600 hover:text-gray-900 flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                <span className="hidden md:inline">Exit Quiz</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Quiz Header */}
        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-lg md:text-2xl font-bold text-gray-900 mb-1">
                {quizData.title}
              </h1>
              <p className="text-sm md:text-base text-gray-600">
                {quizData.subject || quizData.course || "Quiz"}
              </p>
            </div>

            {/* Auto-save indicator */}
            {autoSaving && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </div>
            )}
            {lastSaved && !autoSaving && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span>
                  Saved{" "}
                  {new Date(lastSaved).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mb-2">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>
                Question {currentQuestion + 1} of {quizData.questions.length}
              </span>
              <span>Progress: {Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                  Question {currentQuestion + 1}
                </span>
                {currentQ.type && (
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
                    {currentQ.type === "multipleChoice"
                      ? "Multiple Choice"
                      : currentQ.type === "trueFalse"
                        ? "True/False"
                        : currentQ.type === "shortAnswer"
                          ? "Short Answer"
                          : currentQ.type}
                  </span>
                )}
                {currentQ.points && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    {currentQ.points} points
                  </span>
                )}
              </div>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-4">
                {currentQ.text || currentQ.question || currentQ.prompt || ""}
              </h2>
            </div>
            <button
              onClick={handleFlagQuestion}
              className={`shrink-0 p-2 rounded-lg transition ml-4 ${
                flagged.has(currentQuestionId)
                  ? "bg-yellow-100 text-yellow-600"
                  : "bg-gray-100 text-gray-400 hover:text-gray-600"
              }`}
            >
              <Flag className="w-5 h-5" />
            </button>
          </div>

          {/* Options for multiple choice / true-false */}
          {currentQ.options && currentQ.options.length > 0 ? (
            <div className="space-y-3 mb-6">
              {currentQ.options.map((option, index) => {
                const isSelected = selectedOptionIndex === index;
                // After normalization, options are always { text, isCorrect } objects
                const optionText =
                  typeof option === "string" ? option : option.text || option;
                return (
                  <label
                    key={index}
                    className={`flex items-center gap-3 md:gap-4 p-4 rounded-lg border-2 transition cursor-pointer ${
                      isSelected
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => handleAnswerSelect(currentQuestionId, index)}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? "border-blue-600" : "border-gray-300"
                      }`}
                    >
                      {isSelected && (
                        <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                      )}
                    </div>
                    <span className="text-sm md:text-base">
                      <strong>{String.fromCharCode(65 + index)}.</strong>{" "}
                      {optionText}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : currentQ.type === "shortAnswer" ? (
            /* Only show free-text input for genuine short answer questions */
            <div className="mb-6">
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={4}
                placeholder="Type your answer here..."
                value={typeof selectedAnswer === "string" ? selectedAnswer : ""}
                onChange={(e) =>
                  handleAnswerSelect(currentQuestionId, e.target.value)
                }
              />
            </div>
          ) : (
            /* Options missing for a non-short-answer question — data error */
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-amber-700 text-sm font-medium mb-3">
                ⚠️ Answer options failed to load for this question.
              </p>
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={3}
                placeholder="Type your answer here..."
                value={typeof selectedAnswer === "string" ? selectedAnswer : ""}
                onChange={(e) =>
                  handleAnswerSelect(currentQuestionId, e.target.value)
                }
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-200">
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={handleClearAnswer}
                disabled={selectedAnswer === undefined}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="text-sm md:text-base">Clear Answer</span>
              </button>
              <button
                onClick={() => saveProgress()}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm md:text-base">Save Progress</span>
              </button>
            </div>

            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              {currentQuestion === quizData.questions.length - 1 ? (
                <button
                  onClick={() => setShowSubmitModal(true)}
                  className="flex-1 sm:flex-initial px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
                >
                  Submit Quiz
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigation */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Question Navigation
          </h3>

          {/* Question Grid */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 md:gap-3 mb-6">
            {quizData.questions.map((q, index) => {
              const status = getQuestionStatus(index);
              return (
                <button
                  key={q._id || q.id || index}
                  onClick={() => handleQuestionJump(index)}
                  className={`w-full aspect-square rounded-lg font-semibold text-sm md:text-base border-2 transition hover:scale-105 relative ${getQuestionStatusClass(
                    status,
                  )}`}
                >
                  {index + 1}
                  {flagged.has(q._id || q.id) && status !== "flagged" && (
                    <Flag className="w-3 h-3 absolute top-0.5 right-0.5 text-yellow-500 fill-yellow-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 md:flex md:flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-600 rounded"></div>
              <span className="text-gray-700">Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-600 rounded"></div>
              <span className="text-gray-700">Current (1)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-400 rounded"></div>
              <span className="text-gray-700">Flagged ({flaggedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded"></div>
              <span className="text-gray-700">
                Not Answered ({notAnsweredCount})
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center">
              Exit Quiz?
            </h3>
            <p className="text-gray-600 mb-2 text-center">
              Your progress will be saved automatically.
            </p>
            <p className="text-sm text-gray-500 mb-6 text-center">
              Are you sure you want to exit? You can resume later.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
              >
                Continue Quiz
              </button>
              <button
                onClick={confirmExit}
                className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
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
              <strong>{quizData.questions.length}</strong> questions.
            </p>
            {notAnsweredCount > 0 && (
              <p className="text-sm text-orange-600 mb-4 text-center">
                ⚠️ {notAnsweredCount} question(s) not answered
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
                Review Answers
              </button>
              <button
                onClick={confirmSubmit}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin inline mr-2" />
                    Submitting...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizTakingPage;
