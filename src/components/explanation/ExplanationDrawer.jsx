/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Loader,
  CheckCircle,
  XCircle,
  Lightbulb,
  RefreshCw,
} from "lucide-react";
import api from "../../api/config";

const ExplanationDrawer = ({ isOpen, onClose, attemptId, question }) => {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExplanation = async () => {
    console.log("[ExplanationDrawer] fetchExplanation called", {
      attemptId,
      question,
    });
    if (!attemptId || !question) {
      console.warn("[ExplanationDrawer] Missing attemptId or question", {
        attemptId,
        question,
      });
      return;
    }
    setLoading(true);
    setError(null);
    setExplanation(null);
    try {
      const questionId = question.id || question._id;
      console.log(
        "[ExplanationDrawer] POSTing to",
        `/api/attempts/${attemptId}/explain`,
        { questionId },
      );
      const res = await api.post(`/api/attempts/${attemptId}/explain`, {
        questionId,
      });
      console.log("[ExplanationDrawer] Raw response:", res);
      console.log("[ExplanationDrawer] res.data:", res.data);
      console.log("[ExplanationDrawer] res.data.data:", res.data?.data);
      const apiData = res.data.data || {};
      // Merge in question prop data as fallback (API may not return these fields)
      setExplanation({
        questionText:
          apiData.questionText || question.question || question.text || "",
        userAnswer: apiData.userAnswer || question.userAnswer || "Not answered",
        correctAnswer: apiData.correctAnswer || question.correctAnswer || "",
        explanation: apiData.explanation || apiData.text || "",
      });
    } catch (err) {
      console.error("[ExplanationDrawer] Error:", err);
      console.error("[ExplanationDrawer] Error response:", err?.response?.data);
      const msg =
        err?.response?.data?.message ||
        "Could not load explanation. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Fetch whenever drawer opens with a new question
  useEffect(() => {
    if (isOpen && question) {
      fetchExplanation();
    }
    // Reset when closed
    if (!isOpen) {
      setExplanation(null);
      setError(null);
      setLoading(false);
    }
  }, [isOpen, question?.id, question?._id]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer — bottom sheet on mobile, right panel on desktop */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:right-0 md:left-auto md:top-0 md:bottom-0 md:w-105 bg-white shadow-2xl flex flex-col rounded-t-2xl md:rounded-none animate-slide-up max-h-[85vh] md:max-h-none">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                AI Explanation
              </h3>
              <p className="text-xs text-gray-500">
                Why was this answer wrong?
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 sm:space-y-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-10 sm:py-16">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <Loader className="w-6 h-6 text-purple-600 animate-spin" />
              </div>
              <p className="text-gray-600 font-medium text-sm sm:text-base">
                Generating explanation...
              </p>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                AI is analyzing your answer
              </p>
            </div>
          )}

          {error && !loading && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-center">
              <p className="text-red-600 font-medium text-sm">{error}</p>
              <button
                onClick={fetchExplanation}
                className="mt-3 inline-flex items-center gap-1.5 text-sm text-red-600 underline"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Try again
              </button>
            </div>
          )}

          {explanation && !loading && (
            <>
              {/* Question */}
              <div className="bg-gray-50 rounded-xl p-3 sm:p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Question
                </p>
                <p className="text-gray-800 font-medium text-sm sm:text-base leading-snug">
                  {explanation.questionText}
                </p>
              </div>

              {/* Your Answer vs Correct */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className="bg-red-50 border border-red-100 rounded-xl p-3">
                  <div className="flex items-center gap-1 mb-1">
                    <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span className="text-xs font-semibold text-red-600">
                      Your Answer
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-red-700 font-medium leading-snug">
                    {explanation.userAnswer}
                  </p>
                </div>
                <div className="bg-green-50 border border-green-100 rounded-xl p-3">
                  <div className="flex items-center gap-1 mb-1">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    <span className="text-xs font-semibold text-green-600">
                      Correct Answer
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-green-700 font-medium leading-snug">
                    {explanation.correctAnswer}
                  </p>
                </div>
              </div>

              {/* AI Explanation */}
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-sm font-semibold text-purple-700">
                    Why?
                  </span>
                </div>
                <p className="text-gray-700 leading-relaxed text-sm">
                  {explanation.explanation}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
        @media (min-width: 768px) {
          @keyframes slide-up {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
        }
      `}</style>
    </>
  );
};

export default ExplanationDrawer;
