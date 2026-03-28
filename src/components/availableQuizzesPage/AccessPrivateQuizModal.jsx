import { useState } from "react";
import Button from "../ui/Button";
import { X, Lock, Loader, AlertCircle, Check } from "lucide-react";
import { quizAPI } from "../../api/quiz";
import { useNavigate } from "react-router-dom";

const { VariantButton } = Button;

const AccessPrivateQuizModal = ({ isOpen, onClose }) => {
  const [accessCode, setAccessCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const navigate = useNavigate();

  const resetState = () => {
    setError("");
    setSuccess(false);
    setQuizData(null);
  };

  const handleAccessQuiz = async () => {
    if (!accessCode.trim()) return;

    resetState();
    setLoading(true);

    try {
      // Call the API to get quiz by access code
      const response = await quizAPI.getQuizByAccessCode(accessCode.trim());

      if (response.success && response.data) {
        setSuccess(true);
        setQuizData(response.data);

        // Store the access code in localStorage or context for the quiz session
        sessionStorage.setItem(
          `quiz_${response.data._id}_accessCode`,
          accessCode.trim(),
        );

        console.log("Quiz found:", response.data);
      } else {
        setError(response.message || "Invalid access code");
      }
    } catch (error) {
      console.error("Error accessing quiz:", error);
      setError(
        error.response?.data?.message ||
          "Failed to access quiz. Please check the code and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToQuiz = () => {
    if (quizData) {
      // Navigate to quiz details page with access code
      navigate(`/quiz-details/${quizData._id}`, {
        state: { accessCode: accessCode.trim() },
      });
      onClose();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      handleAccessQuiz();
    }
  };

  // Reset state when modal closes
  const handleClose = () => {
    resetState();
    setAccessCode("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                {loading ? (
                  <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                ) : success ? (
                  <Check className="w-6 h-6 text-green-600" />
                ) : (
                  <Lock className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Access Private Quiz
              </h2>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && quizData && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-green-800">
                  Access Granted!
                </h3>
              </div>
              <div className="space-y-2">
                <p className="text-green-700">
                  <span className="font-medium">Quiz:</span> {quizData.title}
                </p>
                <p className="text-green-700">
                  <span className="font-medium">Creator:</span>{" "}
                  {quizData.creator.firstName} {quizData.creator.lastName}
                </p>
                <p className="text-green-700">
                  <span className="font-medium">Questions:</span>{" "}
                  {quizData.questions?.length || quizData.totalQuestions}
                </p>
              </div>
            </div>
          )}

          <p className="text-gray-600 mb-6">
            Enter the access code provided by your instructor to unlock a
            private quiz.
          </p>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Access Code
            </label>
            <input
              type="text"
              value={accessCode}
              onChange={(e) => {
                resetState();
                setAccessCode(e.target.value.toUpperCase());
              }}
              onKeyPress={handleKeyPress}
              placeholder="ENTER ACCESS CODE"
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 uppercase placeholder:normal-case placeholder:text-gray-400 ${
                error
                  ? "border-red-300 focus:ring-red-500"
                  : success
                    ? "border-green-300 focus:ring-green-500"
                    : "border-gray-300 focus:ring-blue-500"
              }`}
              disabled={loading || success}
              autoFocus
            />
            <p className="mt-1 text-xs text-gray-500">
              Access codes are 6-12 characters, letters and numbers only
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <VariantButton
            variant="secondary"
            onClick={handleClose}
            className="flex-1 justify-center"
            disabled={loading}
          >
            Cancel
          </VariantButton>

          {success ? (
            <VariantButton
              onClick={handleNavigateToQuiz}
              className="flex-1 justify-center bg-green-600 hover:bg-green-700"
            >
              Go to Quiz
            </VariantButton>
          ) : (
            <VariantButton
              onClick={handleAccessQuiz}
              disabled={!accessCode.trim() || loading}
              className="flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  Verifying...
                </>
              ) : (
                "Access Quiz"
              )}
            </VariantButton>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccessPrivateQuizModal;
