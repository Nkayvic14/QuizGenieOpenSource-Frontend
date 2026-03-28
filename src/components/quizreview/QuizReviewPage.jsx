/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import {
  useNavigate,
  useSearchParams,
  useParams,
  useLocation,
} from "react-router-dom";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  Edit,
  Send,
  Check,
  ChevronDown,
  CheckCircle,
  Sparkles,
  AlertCircle,
  RefreshCw,
  X,
  Save,
  Trash2,
  Lock,
  Globe,
  ArrowLeftRight,
} from "lucide-react";

import QuizSuccessModal from "./QuizSuccessModal";
import { quizAPI } from "../../api/quiz";
import toast from "react-hot-toast";

const { VariantButton } = Button;

// Edit Question Modal Component
const EditQuestionModal = ({
  isOpen,
  onClose,
  question,
  quizId,
  onSave,
  onDelete,
}) => {
  const [editedQuestion, setEditedQuestion] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (question) {
      // Format question data for editing
      const formattedQuestion = {
        ...question,
        type: question.type || "multipleChoice",
        points: question.points || 5,
        difficulty: question.difficulty || "medium",
        text: question.question || question.text || "",
        options:
          question.options?.map((opt) => {
            if (typeof opt === "string") {
              return {
                text: opt,
                isCorrect: opt === question.correctAnswer,
              };
            }
            return {
              text: opt.text || opt,
              isCorrect: opt.isCorrect || false,
            };
          }) || [],
        correctAnswer: question.correctAnswer || "",
        explanation: question.explanation || "",
      };
      setEditedQuestion(formattedQuestion);
    }
  }, [question]);

  const handleChange = (field, value) => {
    setEditedQuestion((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...editedQuestion.options];
    updatedOptions[index] = {
      ...updatedOptions[index],
      text: value,
    };
    setEditedQuestion((prev) => ({
      ...prev,
      options: updatedOptions,
    }));
  };

  const handleAddOption = () => {
    setEditedQuestion((prev) => ({
      ...prev,
      options: [...(prev.options || []), { text: "", isCorrect: false }],
    }));
  };

  const handleRemoveOption = (index) => {
    const updatedOptions = editedQuestion.options.filter((_, i) => i !== index);
    setEditedQuestion((prev) => ({
      ...prev,
      options: updatedOptions,
    }));
  };

  const handleSetCorrectAnswer = (index) => {
    const updatedOptions = editedQuestion.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setEditedQuestion((prev) => ({
      ...prev,
      options: updatedOptions,
      correctAnswer: updatedOptions[index]?.text || "",
    }));
  };

  const handleSave = async () => {
    if (!editedQuestion) return;

    // Validate the question
    if (!editedQuestion.text.trim()) {
      toast.error("Question text is required");
      return;
    }

    if (
      editedQuestion.type !== "shortAnswer" &&
      editedQuestion.options &&
      editedQuestion.options.length > 0
    ) {
      // Check if at least one option is correct
      const hasCorrectAnswer = editedQuestion.options.some(
        (opt) => opt.isCorrect,
      );
      if (!hasCorrectAnswer) {
        toast.error("Please select a correct answer");
        return;
      }

      // Check for empty options
      const emptyOption = editedQuestion.options.find(
        (opt) => !opt.text.trim(),
      );
      if (emptyOption) {
        toast.error("All options must have text");
        return;
      }
    } else if (
      editedQuestion.type === "shortAnswer" &&
      !editedQuestion.correctAnswer?.trim()
    ) {
      toast.error("Correct answer is required");
      return;
    }

    try {
      setSaving(true);
      await onSave(quizId, editedQuestion);
      onClose();
    } catch (error) {
      toast.error("Failed to save question");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !editedQuestion) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-white border-b">
          <h2 className="text-xl font-bold text-gray-900">
            Edit Question {question?.displayNumber || ""}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Question Type & Points */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Type
              </label>
              <select
                value={editedQuestion.type}
                onChange={(e) => handleChange("type", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="multipleChoice">Multiple Choice</option>
                <option value="trueFalse">True/False</option>
                <option value="shortAnswer">Short Answer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Points
              </label>
              <input
                type="number"
                min="1"
                value={editedQuestion.points}
                onChange={(e) =>
                  handleChange("points", parseInt(e.target.value) || 5)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty
            </label>
            <select
              value={editedQuestion.difficulty || "medium"}
              onChange={(e) => handleChange("difficulty", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {/* Question Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question Text
            </label>
            <textarea
              value={editedQuestion.text}
              onChange={(e) => handleChange("text", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your question here..."
            />
          </div>

          {/* Options for Multiple Choice/True False */}
          {(editedQuestion.type === "multipleChoice" ||
            editedQuestion.type === "trueFalse") && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Options
                </label>
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  + Add Option
                </button>
              </div>
              <div className="space-y-3">
                {editedQuestion.options?.map((option, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex-1 flex items-center gap-3 p-3 border border-gray-300 rounded-lg">
                      <button
                        type="button"
                        onClick={() => handleSetCorrectAnswer(index)}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          option.isCorrect
                            ? "border-green-600 bg-green-50"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {option.isCorrect && (
                          <Check className="w-3 h-3 text-green-600" />
                        )}
                      </button>
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) =>
                          handleOptionChange(index, e.target.value)
                        }
                        className="flex-1 border-none focus:ring-0 p-0"
                        placeholder={`Option ${index + 1}`}
                      />
                      {editedQuestion.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(index)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {option.isCorrect ? "Correct" : "Click to mark correct"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Short Answer Input */}
          {editedQuestion.type === "shortAnswer" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correct Answer
              </label>
              <input
                type="text"
                value={editedQuestion.correctAnswer || ""}
                onChange={(e) => handleChange("correctAnswer", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter the correct answer..."
              />
            </div>
          )}

          {/* Explanation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Explanation (Optional)
            </label>
            <textarea
              value={editedQuestion.explanation || ""}
              onChange={(e) => handleChange("explanation", e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Add an explanation for the correct answer..."
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 z-10 flex items-center justify-between p-6 bg-white border-t">
          <button
            onClick={() => {
              if (
                window.confirm("Are you sure you want to delete this question?")
              ) {
                onDelete(quizId, question.id);
              }
            }}
            className="px-4 py-2 text-red-600 hover:text-red-700 font-medium flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete Question
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const QuizReviewPage = () => {
  const navigate = useNavigate();
  const { quizId: paramQuizId } = useParams();
  const location = useLocation();
  const searchQuizId = new URLSearchParams(location.search).get("id");

  const quizId = paramQuizId || searchQuizId;

  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [topicsCovered, setTopicsCovered] = useState([]);
  const [questionTypes, setQuestionTypes] = useState([]);
  const [publishingPublic, setPublishingPublic] = useState(false);
  const [publishingPrivate, setPublishingPrivate] = useState(false);

  // Edit modal state
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Fetch quiz data
  const fetchQuizData = async () => {
    if (!quizId) {
      setError("No quiz ID provided");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await quizAPI.getQuizById(quizId);
      const data = response.data || response;
      setQuizData(data);

      // Transform questions with display numbers (index + 1)
      if (data.questions && data.questions.length > 0) {
        const transformedQuestions = data.questions.map((q, index) => ({
          id: q._id || q.id || `q${index}`,
          displayNumber: index + 1, // This is what displays as "Question 1", "Question 2", etc.
          type: q.type || "multipleChoice",
          points: q.points || 5,
          text: q.text || "",
          question: q.text || "", // For display in UI
          options: q.options || [],
          correctAnswer: q.correctAnswer || "",
          explanation: q.explanation || "",
          difficulty: q.difficulty || "medium",
        }));
        setQuestions(transformedQuestions);
      }

      // Set topics
      if (data.topics && data.topics.length > 0) {
        setTopicsCovered(data.topics);
      } else {
        // Extract topics from questions
        const uniqueTopics = [
          ...new Set(data.questions?.map((q) => q.topic).filter(Boolean) || []),
        ];
        setTopicsCovered(uniqueTopics.length > 0 ? uniqueTopics : ["General"]);
      }

      // Calculate question types
      if (data.questions && data.questions.length > 0) {
        const typeCount = {};
        data.questions.forEach((q) => {
          const type = q.type || "multipleChoice";
          typeCount[type] = (typeCount[type] || 0) + 1;
        });

        const types = Object.entries(typeCount).map(([type, count]) => ({
          type:
            type === "multipleChoice"
              ? "Multiple Choice"
              : type === "trueFalse"
                ? "True/False"
                : type === "shortAnswer"
                  ? "Short Answer"
                  : type,
          count,
        }));
        setQuestionTypes(types);
      }

      setError(null);
    } catch (err) {
      console.error("Error fetching quiz data:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load quiz data";
      setError(errorMessage);
      toast.error("Failed to load quiz review data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizData();
  }, [quizId]);

  // Handle edit button click
  const handleEditQuestion = (question) => {
    setEditingQuestion(question);
    setIsEditModalOpen(true);
  };

  // Save edited question
  const handleSaveQuestion = async (quizId, updatedQuestion) => {
    try {
      // Prepare data for API
      const questionData = {
        text: updatedQuestion.text,
        type: updatedQuestion.type,
        points: updatedQuestion.points,
        difficulty: updatedQuestion.difficulty,
        explanation: updatedQuestion.explanation,
      };

      // Add options for multiple choice/true false
      if (updatedQuestion.type !== "shortAnswer" && updatedQuestion.options) {
        questionData.options = updatedQuestion.options;
        questionData.correctAnswer = updatedQuestion.correctAnswer;
      } else {
        questionData.correctAnswer = updatedQuestion.correctAnswer;
      }

      // Call API to update question
      await quizAPI.updateQuestion(quizId, updatedQuestion.id, questionData);

      // Refresh the quiz data
      await fetchQuizData();

      toast.success("Question updated successfully!");
    } catch (err) {
      console.error("Error updating question:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to update question";
      toast.error(errorMessage);
      throw err;
    }
  };

  // Delete question
  const handleDeleteQuestion = async (quizId, questionId) => {
    try {
      // Call API to delete question
      await quizAPI.deleteQuestion(quizId, questionId);

      // Refresh the quiz data
      await fetchQuizData();

      toast.success("Question deleted successfully!");
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Error deleting question:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete question";
      toast.error(errorMessage);
    }
  };

  const handlePublishQuiz = async () => {
    if (!quizId) return;

    try {
      setPublishingPublic(true);
      const response = await quizAPI.publishQuiz(quizId, "public");

      // Update quiz data first, then open modal so modal has latest data
      setQuizData((prev) => ({
        ...prev,
        status: "published",
        visibility: "public",
        accessCode: response.data?.accessCode || prev.accessCode,
      }));

      toast.success("Quiz published successfully!");
      setIsModalOpen(true);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to publish quiz";
      toast.error(errorMessage);
    } finally {
      setPublishingPublic(false);
    }
  };

  const handlePublishPrivate = async () => {
    if (!quizId) return;

    try {
      setPublishingPrivate(true);
      const response = await quizAPI.publishQuiz(quizId, "private");

      const newAccessCode = response.data?.accessCode || response.accessCode;

      // Update quiz data first, then open modal so access code is available
      setQuizData((prev) => ({
        ...prev,
        status: "published",
        visibility: "private",
        accessCode: newAccessCode || prev.accessCode,
      }));

      toast.success("Quiz published as private!");
      setIsModalOpen(true);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to publish quiz";
      toast.error(errorMessage);
    } finally {
      setPublishingPrivate(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!quizId) return;
    const newVisibility =
      quizInfo.visibility === "public" ? "private" : "public";

    try {
      setPublishingPublic(true);
      const response = await quizAPI.publishQuiz(quizId, newVisibility);

      const newAccessCode = response.data?.accessCode || response.accessCode;

      setQuizData((prev) => ({
        ...prev,
        visibility: newVisibility,
        accessCode:
          newVisibility === "private"
            ? newAccessCode || prev.accessCode
            : prev.accessCode,
      }));

      toast.success(
        newVisibility === "public"
          ? "Quiz switched to public!"
          : "Quiz switched to private!",
      );
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to update visibility";
      toast.error(errorMessage);
    } finally {
      setPublishingPublic(false);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    navigate("/dashboard");
  };

  const handleEditQuiz = () => {
    navigate(`/quiz?id=${quizId}`);
  };

  const displayedQuestions = showAllQuestions
    ? questions
    : questions.slice(0, 5);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading quiz review data...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Error state
  if (error || !quizData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Failed to Load
              </h2>
              <p className="text-gray-600 mb-6">{error || "Quiz not found"}</p>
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

  const quizInfo = {
    title: quizData.title || "Untitled Quiz",
    course: quizData.course || quizData.subject || null,
    totalQuestions: quizData.totalQuestions || questions.length,
    totalPoints:
      quizData.totalPoints ||
      questions.reduce((sum, q) => sum + (q.points || 5), 0),
    timeLimit: quizData.settings?.timeLimit
      ? `${quizData.settings.timeLimit} minutes`
      : "No time limit",
    difficulty: quizData.settings?.difficulty || quizData.difficulty || "Mixed",
    status: quizData.status || "draft",
    visibility: quizData.visibility || "draft",
    accessCode: quizData.accessCode,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <h1 className="text-xl md:text-3xl font-bold text-gray-900">
                Quiz Review
              </h1>
              <span
                className={`px-3 py-1 text-sm font-medium rounded-full whitespace-nowrap ${
                  quizInfo.status === "published"
                    ? "bg-green-100 text-green-700"
                    : quizInfo.status === "review" ||
                        quizInfo.status === "pending"
                      ? "bg-blue-100 text-blue-700"
                      : quizInfo.status === "generating"
                        ? "bg-purple-100 text-purple-700"
                        : quizInfo.status === "failed"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {quizInfo.status === "published"
                  ? "✓ Published"
                  : quizInfo.status === "review" ||
                      quizInfo.status === "pending"
                    ? "✓ Ready for Review"
                    : quizInfo.status === "generating"
                      ? "⏳ Generating..."
                      : quizInfo.status === "failed"
                        ? "✗ Generation Failed"
                        : "Draft"}
              </span>
              {quizInfo.visibility === "private" && quizInfo.accessCode && (
                <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                  Private • Code: {quizInfo.accessCode}
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              {quizInfo.status !== "published" ? (
                <div className="flex gap-3">
                  <VariantButton
                    variant="secondary"
                    className="flex items-center justify-center gap-2"
                    onClick={handlePublishPrivate}
                    disabled={publishingPrivate || publishingPublic}
                  >
                    {publishingPrivate ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>
                      {publishingPrivate ? "Publishing..." : "Publish Private"}
                    </span>
                  </VariantButton>

                  <VariantButton
                    onClick={handlePublishQuiz}
                    className="flex items-center justify-center gap-2"
                    disabled={publishingPublic || publishingPrivate}
                  >
                    {publishingPublic ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Globe className="w-4 h-4" />
                    )}
                    <span>
                      {publishingPublic ? "Publishing..." : "Publish Public"}
                    </span>
                  </VariantButton>
                </div>
              ) : (
                <div className="flex gap-3">
                  <VariantButton
                    variant="secondary"
                    className="flex items-center justify-center gap-2"
                    onClick={handleToggleVisibility}
                    disabled={publishingPublic}
                  >
                    {publishingPublic ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowLeftRight className="w-4 h-4" />
                    )}
                    <span>
                      {publishingPublic
                        ? "Updating..."
                        : quizInfo.visibility === "public"
                          ? "Switch to Private"
                          : "Switch to Public"}
                    </span>
                  </VariantButton>
                  <VariantButton
                    variant="secondary"
                    className="flex items-center justify-center gap-2"
                    onClick={() => navigate(`/analytics?id=${quizId}`)}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>View Analytics</span>
                  </VariantButton>
                </div>
              )}
            </div>
          </div>
          <p className="text-gray-600">
            {quizInfo.status === "published"
              ? "This quiz has been published and is available to students."
              : "Review and edit your generated quiz before publishing to students."}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Questions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quiz Header */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
                {quizInfo.title}
              </h2>
              {quizInfo.course && (
                <p className="text-gray-600 mb-4">{quizInfo.course}</p>
              )}
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <span>{quizInfo.totalQuestions} Questions</span>
                <span>Total Points: {quizInfo.totalPoints}</span>
                <span>Time Limit: {quizInfo.timeLimit}</span>
                <span>Difficulty: {quizInfo.difficulty}</span>
              </div>
            </div>

            {/* Questions List */}
            {questions.length === 0 ? (
              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Questions Generated
                </h3>
                <p className="text-gray-600 mb-4">
                  This quiz doesn't have any questions yet.
                </p>
                <VariantButton variant="secondary" onClick={handleEditQuiz}>
                  <Edit className="w-4 h-4 mr-2" />
                  Go Back to Quiz Generation
                </VariantButton>
              </div>
            ) : (
              <>
                {displayedQuestions.map((q) => (
                  <div key={q.id} className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center justify-between md:justify-start gap-2 flex-wrap">
                        {/* FIXED: Using displayNumber instead of MongoDB ID */}
                        <span className="px-3 py-1 bg-blue-600 text-white md:text-sm font-medium rounded-full">
                          Question {q.displayNumber}
                        </span>
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-sm">
                          {q.type === "multipleChoice"
                            ? "Multiple Choice"
                            : q.type === "trueFalse"
                              ? "True/False"
                              : q.type === "shortAnswer"
                                ? "Short Answer"
                                : q.type}
                        </span>
                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                          {q.points} points
                        </span>
                        {q.difficulty && (
                          <span
                            className={`px-3 py-1 text-xs font-medium rounded-full ${
                              q.difficulty === "easy"
                                ? "bg-green-50 text-green-700"
                                : q.difficulty === "medium"
                                  ? "bg-yellow-50 text-yellow-700"
                                  : "bg-red-50 text-red-700"
                            }`}
                          >
                            {q.difficulty}
                          </span>
                        )}
                      </div>
                      {/* Edit button now working */}
                      <button
                        className="p-2 pt-10 md:pt-0 text-gray-400 hover:text-gray-600 transition"
                        onClick={() => handleEditQuestion(q)}
                        title="Edit this question"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-4">
                      {q.question || q.text}
                    </h3>

                    {q.options && q.options.length > 0 ? (
                      <div className="space-y-2">
                        {q.options.map((option, index) => {
                          const optionText =
                            typeof option === "string"
                              ? option
                              : option.text || option;
                          const isCorrect =
                            typeof option === "object"
                              ? option.isCorrect
                              : optionText === q.correctAnswer;

                          return (
                            <div
                              key={index}
                              className={`flex items-center gap-3 p-3 md:p-4 rounded-lg border-2 transition ${
                                isCorrect
                                  ? "border-green-500 bg-green-50"
                                  : "border-gray-200"
                              }`}
                            >
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isCorrect
                                    ? "border-green-600 bg-green-50"
                                    : "border-gray-300"
                                }`}
                              >
                                {isCorrect && (
                                  <Check className="w-3 h-3 text-green-600" />
                                )}
                              </div>
                              <span
                                className={`text-sm ${
                                  isCorrect
                                    ? "font-medium text-gray-900"
                                    : "text-gray-700"
                                }`}
                              >
                                {optionText}
                              </span>
                              {isCorrect && (
                                <span className="ml-auto text-xs font-medium text-green-600 whitespace-nowrap">
                                  Correct Answer
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-gray-600 text-sm">
                          <span className="font-medium">Answer:</span>{" "}
                          {q.correctAnswer || "No answer provided"}
                        </p>
                      </div>
                    )}

                    {q.explanation && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Explanation:</span>{" "}
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                ))}

                {questions.length > 5 && (
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-4">
                      Showing {displayedQuestions.length} of {questions.length}{" "}
                      questions
                    </p>
                    <button
                      onClick={() => setShowAllQuestions(!showAllQuestions)}
                      className="inline-flex items-center gap-2 text-blue-600 font-medium hover:underline"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${showAllQuestions ? "rotate-180" : ""}`}
                      />
                      <span>
                        {showAllQuestions ? "Show Less" : "View All Questions"}
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quiz Summary */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Quiz Summary
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Questions:</span>
                  <span className="font-semibold text-gray-900">
                    {quizInfo.totalQuestions}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Points:</span>
                  <span className="font-semibold text-gray-900">
                    {quizInfo.totalPoints}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time Limit:</span>
                  <span className="font-semibold text-gray-900">
                    {quizInfo.timeLimit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Difficulty:</span>
                  <span
                    className={`px-3 py-1 text-sm font-medium rounded-full ${
                      quizInfo.difficulty === "easy"
                        ? "bg-green-100 text-green-700"
                        : quizInfo.difficulty === "medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : quizInfo.difficulty === "hard"
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {quizInfo.difficulty}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span
                    className={`font-semibold ${
                      quizInfo.status === "published"
                        ? "text-green-600"
                        : quizInfo.status === "review"
                          ? "text-blue-600"
                          : "text-yellow-600"
                    }`}
                  >
                    {quizInfo.status === "published"
                      ? "Published"
                      : quizInfo.status === "review"
                        ? "Ready for Review"
                        : "Draft"}
                  </span>
                </div>
                {quizInfo.visibility === "private" && quizInfo.accessCode && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Access Code:</span>
                    <span className="font-semibold text-purple-600">
                      {quizInfo.accessCode}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Question Types */}
            {questionTypes.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Question Types
                </h2>
                <div className="space-y-3">
                  {questionTypes.map((qt, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            index === 0
                              ? "bg-blue-600"
                              : index === 1
                                ? "bg-cyan-400"
                                : index === 2
                                  ? "bg-purple-500"
                                  : "bg-gray-400"
                          }`}
                        ></div>
                        <span className="text-gray-700">{qt.type}</span>
                      </div>
                      <span className="font-semibold text-gray-900">
                        {qt.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Topics Covered */}
            {topicsCovered.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Topics Covered
                </h2>
                <div className="flex flex-wrap gap-2">
                  {topicsCovered.map((topic, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1 text-sm font-medium rounded-lg ${
                        index % 3 === 0
                          ? "bg-blue-50 text-blue-700 border border-blue-100"
                          : index % 3 === 1
                            ? "bg-purple-50 text-purple-700 border border-purple-100"
                            : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Status Message */}
            <div
              className={`rounded-xl p-6 ${
                quizInfo.status === "published"
                  ? "bg-green-50 border border-green-100"
                  : quizInfo.status === "review" ||
                      quizInfo.status === "pending"
                    ? "bg-blue-50 border border-blue-100"
                    : "bg-yellow-50 border border-yellow-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    quizInfo.status === "published"
                      ? "bg-green-100"
                      : quizInfo.status === "review" ||
                          quizInfo.status === "pending"
                        ? "bg-blue-100"
                        : "bg-yellow-100"
                  }`}
                >
                  <CheckCircle
                    className={`w-5 h-5 ${
                      quizInfo.status === "published"
                        ? "text-green-600"
                        : quizInfo.status === "review" ||
                            quizInfo.status === "pending"
                          ? "text-blue-600"
                          : "text-yellow-600"
                    }`}
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {quizInfo.status === "published"
                      ? `Published (${quizInfo.visibility === "private" ? "Private" : "Public"})`
                      : quizInfo.status === "review" ||
                          quizInfo.status === "pending"
                        ? "Ready to Publish"
                        : "Review Required"}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {quizInfo.status === "published"
                      ? quizInfo.visibility === "private"
                        ? "Your quiz is published privately. Share the access code with your students."
                        : "Your quiz is published publicly and available to all students."
                      : quizInfo.status === "review" ||
                          quizInfo.status === "pending"
                        ? "Your quiz is ready. Use the publish buttons above to make it available."
                        : "Please review the generated questions before publishing."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Question Modal */}
      <EditQuestionModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        question={editingQuestion}
        quizId={quizId}
        onSave={handleSaveQuestion}
        onDelete={handleDeleteQuestion}
      />

      <QuizSuccessModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        quizTitle={quizInfo.title}
        createdDate={
          quizData?.createdAt
            ? new Date(quizData.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Recently"
        }
        accessCode={quizInfo.accessCode}
        visibility={quizInfo.visibility}
        autoCloseDuration={60000}
      />
    </div>
  );
};

export default QuizReviewPage;
