import { Check, Clock, X, Copy, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const QuizSuccessModal = ({
  isOpen,
  onClose,
  quizTitle = "Quiz",
  createdDate = "Recently",
  accessCode,
  visibility = "public",
  autoCloseDuration = 60000,
}) => {
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && autoCloseDuration) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDuration);

      return () => clearTimeout(timer);
    }
  }, [isOpen, autoCloseDuration, onClose]);

  const handleCopyCode = () => {
    if (accessCode) {
      navigator.clipboard.writeText(accessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Content */}
        <div className="flex flex-col items-center text-center p-8 md:p-12">
          {/* Success Icon */}
          <div className="mb-6 w-24 h-24 bg-green-50 rounded-full flex items-center justify-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <Check className="w-10 h-10 text-green-600 stroke-3" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            Quiz Successfully Published!
          </h2>

          {/* Description */}
          <p className="text-base md:text-lg text-gray-600 mb-4">
            Your <span className="font-semibold">{quizTitle}</span> quiz has
            been published as{" "}
            <span
              className={`font-semibold ${
                visibility === "private" ? "text-purple-600" : "text-blue-600"
              }`}
            >
              {visibility === "private" ? "Private" : "Public"}
            </span>
            .
          </p>

          {/* Access Code for Private Quizzes */}
          {visibility === "private" && accessCode && (
            <div className="w-full mb-4">
              <p className="text-sm text-gray-500 mb-2">
                Share this access code with students:
              </p>
              <div className="relative">
                <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <span className="flex-1 text-left font-mono text-lg font-semibold text-gray-900">
                    {showAccessCode ? accessCode : "••••••••"}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setShowAccessCode(!showAccessCode)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showAccessCode ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={handleCopyCode}
                      className={`p-2 transition-colors ${
                        copied
                          ? "text-green-600"
                          : "text-gray-400 hover:text-gray-600"
                      }`}
                    >
                      {copied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {copied && (
                  <p className="text-xs text-green-600 mt-1">
                    Copied to clipboard!
                  </p>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Students will need this code to access the quiz
              </p>
            </div>
          )}

          {/* Created Date */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>Published on {createdDate}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 w-full">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => {
                // Navigate to quiz analytics or copy quiz link
                if (visibility === "private" && accessCode) {
                  const quizLink = `${window.location.origin}/quiz/${accessCode}`;
                  navigator.clipboard.writeText(quizLink);
                  toast.success("Quiz link copied to clipboard!");
                }
              }}
              className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition"
            >
              {visibility === "private" ? "Copy Link" : "View Analytics"}
            </button>
          </div>

          {/* Auto-close notice */}
          <p className="text-xs text-gray-400 mt-4">
            This modal will auto-close in {autoCloseDuration / 1000} seconds
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuizSuccessModal;
