import React from "react";
import { FileText, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MotivationalQuote from "../motivational/MotivationalQuote";

const RecentQuizzes = ({ recentQuizzes, onViewAll }) => {
  const navigate = useNavigate();
  const handleNavigatePage = () => {
    navigate("/quizresult");
  };
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Recent Quizzes</h2>
        <button
          onClick={onViewAll}
          className="text-blue-600 text-sm font-medium hover:underline"
        >
          View All
        </button>
      </div>

      {recentQuizzes && recentQuizzes.length > 0 ? (
        <div className="space-y-4">
          {recentQuizzes.map((quiz) => (
            <div
              onClick={handleNavigatePage}
              key={quiz.id}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition cursor-pointer"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${quiz.color}20` }}
              >
                <FileText className="w-5 h-5" style={{ color: quiz.color }} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
                <p className="text-sm text-gray-600">
                  {quiz.subject} • {quiz.questions} questions
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">
                  {quiz.score}%
                </p>
                <p className="text-xs text-gray-500">{quiz.time}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center py-6">
            <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-7 h-7 text-blue-400" />
            </div>
            <p className="font-semibold text-gray-700 mb-1">
              No quizzes taken yet
            </p>
            <p className="text-sm text-gray-500">
              Browse available quizzes to get started
            </p>
          </div>
          <MotivationalQuote variant="dashboard" />
        </div>
      )}
    </div>
  );
};

export default RecentQuizzes;
