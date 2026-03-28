/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  FileText,
  CheckCircle,
  Sparkles,
  HelpCircle,
  Zap,
  Brain,
  Check,
  RefreshCw,
  Lightbulb,
  AlertCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useQuizGenerationProgress } from "../../hooks/useSocket";
import { quizAPI } from "../../api/quiz";
import { fileAPI } from "../../api/files";
import toast from "react-hot-toast";

const { VariantButton } = Button;

const QuizGenerationPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const quizId = searchParams.get("id");
  const pollIntervalRef = useRef(null);
  const hasFetchedOnceRef = useRef(false);

  // State
  const [quizData, setQuizData] = useState(null);
  const [sourceFiles, setSourceFiles] = useState([]);
  const [keyTopics, setKeyTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [showAllQuestions, setShowAllQuestions] = useState(false);

  // Real-time progress from WebSocket
  const { progress, isConnected } = useQuizGenerationProgress(quizId);

  // Helper function to format time
  const getTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
    return new Date(dateString).toLocaleDateString();
  };

  // Transform quiz data
  const transformQuizData = (data) => {
    const transformedQuestions = (data.questions || []).map((q) => ({
      id: q._id || q.id,
      question: q.text || q.question,
      type: q.type,
      options: q.options || [],
      correctAnswer:
        q.options?.find((opt) => opt.isCorrect)?.text || q.correctAnswer,
      explanation: q.explanation,
      difficulty: q.difficulty,
    }));

    const formattedSourceFiles = (data.sourceFiles || []).map((fileId) => ({
      id: fileId,
      name: `File ${fileId.slice(-6)}`,
      size: "Unknown",
      type: "Unknown",
      uploadTime: "Recently",
    }));

    return {
      questions: transformedQuestions,
      sourceFiles: formattedSourceFiles,
      topics: data.topics || [],
      status: data.status || "unknown",
      isCompleted:
        data.status === "review" ||
        data.status === "published" ||
        data.questions?.length > 0,
    };
  };

  // Fetch quiz data - FIXED to not keep polling aggressively
  const fetchQuizData = async (isPolling = false) => {
    if (!quizId) return;

    try {
      // Only show loading on initial fetch, not on polling
      if (!isPolling) {
        setLoading(true);
      }

      console.log(
        `📡 ${isPolling ? "Polling" : "Fetching"} quiz data for ID:`,
        quizId,
      );

      const response = await quizAPI.getQuizById(quizId);
      const data = response.data || response;
      setQuizData(data);

      const transformed = transformQuizData(data);

      // Update state
      setQuestions(transformed.questions);
      setKeyTopics(transformed.topics);

      // Try to fetch actual file details - only on initial fetch
      if (!isPolling && data.sourceFiles && data.sourceFiles.length > 0) {
        try {
          const filesResponse = await fileAPI.getFilesByIds(data.sourceFiles);
          const files =
            filesResponse.files || filesResponse.data || filesResponse;
          if (Array.isArray(files)) {
            const formattedFiles = files.map((file) => ({
              id: file._id,
              name: file.fileName || file.name || `File ${file._id?.slice(-6)}`,
              size: fileAPI.formatFileSize
                ? fileAPI.formatFileSize(file.size)
                : `${Math.round(file.size / 1024)} KB`,
              type: file.fileType || file.type || "Unknown",
              uploadTime: file.createdAt
                ? getTimeAgo(file.createdAt)
                : "Recently",
            }));
            setSourceFiles(formattedFiles);
          }
        } catch (fileError) {
          console.warn("Could not fetch file details:", fileError);
          // Use placeholder files
          setSourceFiles(transformed.sourceFiles);
        }
      }

      setError(null);

      // If quiz is completed, stop polling
      if (transformed.isCompleted && pollIntervalRef.current) {
        console.log("✅ Quiz completed, stopping polling");
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }

      // Mark that we've fetched at least once
      if (!hasFetchedOnceRef.current) {
        hasFetchedOnceRef.current = true;
      }
    } catch (err) {
      console.error("Error fetching quiz data:", err);

      // Only show error on initial fetch, not on polling
      if (!isPolling) {
        const errorMessage =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Failed to load quiz data";
        setError(errorMessage);
        toast.error("Failed to load quiz generation data");
      }
    } finally {
      if (!isPolling) {
        setLoading(false);
      }
    }
  };

  // Initial fetch
  useEffect(() => {
    if (!quizId) {
      setError("No quiz ID provided");
      setLoading(false);
      return;
    }

    fetchQuizData();

    // Set up polling for updates (as backup to WebSocket)
    pollIntervalRef.current = setInterval(() => {
      // Only poll if quiz is still generating
      if (quizData?.status === "generating" || !quizData) {
        fetchQuizData(true);
      } else {
        // Quiz is completed or in review, stop polling
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
      }
    }, 30000); // Poll every 30 seconds (not 10!)

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [quizId]);

  // Handle WebSocket progress updates
  useEffect(() => {
    if (!progress) return;

    console.log("WebSocket progress update:", progress);

    // Update topics from progress
    if (progress.topics && progress.topics.length > 0) {
      setKeyTopics(progress.topics);
    }

    // Update questions from progress
    if (progress.questions && progress.questions.length > 0) {
      const transformedQuestions = progress.questions.map((q) => ({
        id: q._id || q.id,
        question: q.text || q.question,
        type: q.type,
        options: q.options || [],
        correctAnswer:
          q.options?.find((opt) => opt.isCorrect)?.text || q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,
      }));
      setQuestions(transformedQuestions);
    }

    // Handle completion/failure
    if (progress.status === "completed") {
      toast.success("Quiz generation completed!");
      // Refresh data once
      setTimeout(() => fetchQuizData(false), 2000);

      // Stop polling when completed
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    } else if (progress.status === "failed") {
      toast.error(progress?.error || "Quiz generation failed");
      setError(progress?.error || "Generation failed");

      // Stop polling on failure
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }
  }, [progress]);

  // Determine quiz state
  const isGenerating =
    quizData?.status === "generating" ||
    progress?.status === "generating" ||
    progress?.status === "processing";

  const isCompleted =
    quizData?.status === "review" ||
    quizData?.status === "published" ||
    (questions.length > 0 && !isGenerating) ||
    progress?.status === "completed";

  const isFailed = progress?.status === "failed";

  // Calculate overall progress
  const overallProgress = isCompleted
    ? 100
    : progress?.percentage || (quizData?.status === "generating" ? 25 : 0);

  // Processing steps
  const processingSteps = [
    {
      id: 1,
      title: "Reading uploaded files",
      status: isCompleted
        ? "complete"
        : isGenerating
          ? "in-progress"
          : "pending",
      icon: CheckCircle,
      progress: isCompleted
        ? 100
        : isGenerating
          ? Math.min(100, overallProgress)
          : 0,
    },
    {
      id: 2,
      title: "Extracting key topics",
      status: isCompleted
        ? "complete"
        : isGenerating && overallProgress > 25
          ? "in-progress"
          : "pending",
      icon: Sparkles,
      progress: isCompleted
        ? 100
        : isGenerating
          ? Math.min(100, Math.max(0, overallProgress - 25))
          : 0,
    },
    {
      id: 3,
      title: "Generating questions",
      status: isCompleted
        ? "complete"
        : isGenerating && overallProgress > 50
          ? "in-progress"
          : "pending",
      icon: HelpCircle,
      progress: isCompleted
        ? 100
        : isGenerating
          ? Math.min(100, Math.max(0, overallProgress - 50))
          : 0,
    },
    {
      id: 4,
      title: "Finalizing quiz",
      status: isCompleted
        ? "complete"
        : isGenerating && overallProgress > 75
          ? "in-progress"
          : "pending",
      icon: Zap,
      progress: isCompleted
        ? 100
        : isGenerating
          ? Math.min(100, Math.max(0, overallProgress - 75))
          : 0,
    },
  ];

  // Handlers
  const handleRetryGeneration = async () => {
    if (!quizId) return;

    try {
      setRetrying(true);
      setError(null);
      await quizAPI.retryGeneration(quizId);
      toast.success("Retrying quiz generation...");
      // Refresh data
      fetchQuizData();
    } catch (err) {
      console.error("Error retrying generation:", err);
      toast.error("Failed to retry generation");
    } finally {
      setRetrying(false);
    }
  };

  const handleApproveQuiz = () => {
    navigate(`/approvequiz?id=${quizId}`);
  };

  const handleViewAllQuestions = () => {
    setShowAllQuestions(!showAllQuestions);
  };

  const handleNavigateToReview = () => {
    navigate(`/quizreview?id=${quizId}`);
  };

  // Helper functions
  const getFileIcon = (type) => {
    const colors = {
      pdf: "bg-red-100 text-red-600",
      docx: "bg-blue-100 text-blue-600",
      doc: "bg-blue-100 text-blue-600",
      txt: "bg-cyan-100 text-cyan-600",
    };
    return colors[type?.toLowerCase()] || "bg-gray-100 text-gray-600";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "complete":
        return "text-green-600 bg-green-100";
      case "in-progress":
        return "text-blue-600 bg-blue-100";
      case "pending":
        return "text-gray-400 bg-gray-100";
      default:
        return "text-gray-400 bg-gray-100";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "complete":
        return "Complete";
      case "in-progress":
        return "In Progress";
      case "pending":
        return "Pending";
      default:
        return "Pending";
    }
  };

  // Questions to display
  const questionsToDisplay = showAllQuestions
    ? questions
    : questions.slice(0, 3);

  // Loading state
  if (loading && !hasFetchedOnceRef.current) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading quiz generation data...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Error state
  if (error && !quizData && !hasFetchedOnceRef.current) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Failed to Load
              </h2>
              <p className="text-gray-600 mb-6">{error}</p>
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
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-xl md:text-3xl font-bold text-gray-900">
              Quiz Generation
            </h1>
            {isCompleted && (
              <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                Complete
              </span>
            )}
            {isGenerating && (
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                Generating...
              </span>
            )}
            {isFailed && (
              <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">
                Failed
              </span>
            )}
            {!isConnected && isGenerating && (
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm font-medium rounded-full">
                Reconnecting...
              </span>
            )}
          </div>
          <p className="text-sm md:text-base text-gray-600">
            {isCompleted
              ? "Your quiz has been generated successfully!"
              : isGenerating
                ? "Analyzing your lecture notes and generating intelligent quiz questions..."
                : "Waiting for quiz generation to start..."}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Analyzing Content Card */}
            <div className="bg-white rounded-xl p-4 sm:p-6 md:p-8 shadow-sm">
              <div className="flex flex-col items-center mb-8">
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-blue-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  {isCompleted ? (
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  ) : isFailed ? (
                    <XCircle className="w-10 h-10 text-red-600" />
                  ) : (
                    <Brain className="w-10 h-10 text-blue-600" />
                  )}
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">
                  {isCompleted
                    ? "Generation Complete!"
                    : isFailed
                      ? "Generation Failed"
                      : "Analyzing Content"}
                </h2>
                <p className="text-sm md:text-base text-gray-600 text-center">
                  {isCompleted
                    ? "Your quiz is ready for review"
                    : isFailed
                      ? progress?.error || "An error occurred during generation"
                      : progress?.message ||
                        (isGenerating
                          ? `Processing... (${Math.round(overallProgress)}%)`
                          : "Processing your lecture notes to extract key concepts...")}
                </p>
              </div>

              {/* Processing Steps */}
              <div className="space-y-3">
                {processingSteps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.id} className="flex items-center gap-2 sm:gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${getStatusColor(
                          step.status,
                        )}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs md:text-base font-medium text-gray-900">
                            {step.title}
                          </span>
                          <span
                            className={`text-xs md:text-sm font-medium ${
                              step.status === "complete"
                                ? "text-green-600"
                                : step.status === "in-progress"
                                  ? "text-blue-600"
                                  : "text-gray-400"
                            }`}
                          >
                            {getStatusText(step.status)}
                          </span>
                        </div>
                        {step.status === "in-progress" && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${step.progress}%` }}
                            ></div>
                          </div>
                        )}
                        {step.status === "complete" && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full"
                              style={{ width: "100%" }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Error Message */}
              {isFailed && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-red-900 mb-1">
                        Generation Failed
                      </h4>
                      <p className="text-sm text-red-700">
                        {progress?.error ||
                          "An unexpected error occurred. Please try again."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Extracted Key Topics */}
            {keyTopics.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Extracted Key Topics
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {keyTopics.map((topic, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg animate-fadeIn"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                      <span className="text-sm text-gray-700">{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Generated Questions Preview */}
            {questions.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Generated Questions
                    </h2>
                    <p className="text-sm text-gray-500">
                      {questions.length} questions created
                    </p>
                  </div>
                  <button
                    onClick={handleViewAllQuestions}
                    className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:underline"
                  >
                    {showAllQuestions ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        View All Questions ({questions.length})
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-6">
                  {questionsToDisplay.map((q, index) => (
                    <div
                      key={q.id}
                      className="p-4 md:p-6 border border-gray-200 rounded-lg animate-fadeIn"
                      style={{ animationDelay: `${index * 0.15}s` }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-blue-600">
                            Question {index + 1}
                          </span>
                          <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded">
                            {q.difficulty || "Medium"}
                          </span>
                        </div>
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                          {q.type === "multipleChoice"
                            ? "MC"
                            : q.type === "trueFalse"
                              ? "T/F"
                              : q.type === "shortAnswer"
                                ? "SA"
                                : q.type}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-4">
                        {q.question}
                      </h3>
                      {q.options && q.options.length > 0 && (
                        <div className="space-y-2">
                          {q.options.map((option, optIndex) => {
                            const optionText = option.text || option;
                            const isCorrect =
                              option.isCorrect ||
                              optionText === q.correctAnswer;

                            return (
                              <div
                                key={optIndex}
                                className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg"
                              >
                                <div
                                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                    isCorrect
                                      ? "border-green-600 bg-green-50"
                                      : "border-gray-300"
                                  }`}
                                >
                                  {isCorrect && (
                                    <Check className="w-3 h-3 text-green-600" />
                                  )}
                                </div>
                                <span className="text-sm text-gray-700">
                                  {optionText}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {q.explanation && (
                        <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Explanation:</span>{" "}
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Show/Hide toggle message */}
                <div className="text-center mt-6">
                  <p className="text-sm text-gray-600 mb-4">
                    {showAllQuestions
                      ? `Showing all ${questions.length} questions.`
                      : `Showing 3 of ${questions.length} questions.`}
                  </p>
                  {!showAllQuestions && questions.length > 3 && (
                    <button
                      onClick={handleViewAllQuestions}
                      className="text-blue-600 text-sm font-medium hover:underline flex items-center justify-center gap-2 mx-auto"
                    >
                      <ChevronDown className="w-4 h-4" />
                      View all {questions.length} questions
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              {isCompleted && (
                <>
                  <VariantButton
                    onClick={handleApproveQuiz}
                    className="flex-1 flex items-center justify-center gap-1 md:gap-2 bg-green-500 py-4 hover:bg-green-600"
                  >
                    <Check className="w-5 h-5" />
                    <span>Approve Quiz</span>
                  </VariantButton>
                  <VariantButton
                    variant="secondary"
                    className="flex-1 flex items-center justify-center gap-2 py-4"
                    onClick={handleNavigateToReview}
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>Detailed Review</span>
                  </VariantButton>
                </>
              )}
              {isFailed && (
                <VariantButton
                  onClick={handleRetryGeneration}
                  disabled={retrying}
                  className="flex-1 flex items-center justify-center gap-2 py-4"
                >
                  {retrying ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Retrying...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5" />
                      <span>Retry Generation</span>
                    </>
                  )}
                </VariantButton>
              )}
              {isGenerating && (
                <div className="flex-1 text-center py-4">
                  <p className="text-sm text-gray-600">
                    Generation in progress... Please wait
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1 space-y-4 sm:space-y-6 order-first lg:order-last">
            {/* Generation Progress */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
                Generation Progress
              </h2>
              <div className="text-center mb-4">
                <div className="text-3xl sm:text-5xl font-bold text-blue-600 mb-2">
                  {Math.round(overallProgress)}%
                </div>
                <p className="text-sm text-gray-600">
                  {isCompleted
                    ? "Complete"
                    : isFailed
                      ? "Failed"
                      : isGenerating
                        ? "Processing..."
                        : "Pending"}
                </p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div
                  className={`h-3 rounded-full transition-all duration-300 ${
                    isFailed
                      ? "bg-red-600"
                      : isCompleted
                        ? "bg-green-600"
                        : "bg-blue-600"
                  }`}
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
              {isGenerating && (
                <p className="text-sm text-gray-600 text-center">
                  Live updates:{" "}
                  <span className="font-semibold text-gray-900">
                    {isConnected ? "✅ Connected" : "⚠️ Reconnecting"}
                  </span>
                </p>
              )}
            </div>

            {/* Source Files */}
            {sourceFiles.length > 0 && (
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
                  Source Files
                </h2>
                <div className="space-y-3">
                  {sourceFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${getFileIcon(
                          file.type,
                        )}`}
                      >
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 text-sm truncate">
                          {file.name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {file.size} • {file.uploadTime}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quiz Settings */}
            {quizData && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Quiz Settings
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Questions:</span>
                    <span className="font-semibold text-gray-900">
                      {quizData.totalQuestions || questions.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Difficulty:</span>
                    <span className="font-semibold text-gray-900">
                      {quizData.settings?.difficulty ||
                        quizData.difficulty ||
                        "Mixed"}
                    </span>
                  </div>
                  {quizData.questionTypes && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Types:</span>
                      <span className="font-semibold text-gray-900">
                        {Object.entries(quizData.questionTypes)
                          .filter(([type, count]) => count > 0)
                          .map(([type]) =>
                            type === "multipleChoice"
                              ? "MC"
                              : type === "trueFalse"
                                ? "T/F"
                                : type === "shortAnswer"
                                  ? "SA"
                                  : type,
                          )
                          .join(", ")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI Analysis */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <div className="flex flex-col gap-3">
                <div className="flex gap-3 shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Lightbulb className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    AI Analysis
                  </h3>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    {isCompleted
                      ? `Successfully generated ${questions.length} questions covering ${keyTopics.length} key topics.`
                      : isGenerating
                        ? `AI processing in progress... (${Math.round(overallProgress)}%)`
                        : questions.length > 0
                          ? `Quiz generated with ${questions.length} questions`
                          : "Waiting for AI analysis..."}
                  </p>
                  {isGenerating && (
                    <p className="text-xs text-gray-500 mt-1">
                      WebSocket: {isConnected ? "✅ Live" : "⚠️ Offline"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default QuizGenerationPage;