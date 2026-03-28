import React from "react";
import { Clipboard, PlusCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MotivationalQuote from "../motivational/MotivationalQuote";

const CreatedQuizzes = ({ createdQuizzes, onViewAll }) => {
  const navigate = useNavigate();

  const handleNavigatePage = () => {
    navigate("/approvequiz");
  };
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">My Created Quizzes</h2>
        <button
          onClick={onViewAll}
          className="text-blue-600 text-sm font-medium hover:underline"
        >
          View All
        </button>
      </div>

      {createdQuizzes && createdQuizzes.length > 0 ? (
        <div className="space-y-4">
          {createdQuizzes.map((quiz) => (
            <div
              onClick={handleNavigatePage}
              key={quiz.id}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition cursor-pointer"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${quiz.color}20` }}
              >
                <Clipboard className="w-5 h-5" style={{ color: quiz.color }} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
                <p className="text-sm text-gray-600">
                  {quiz.questions} questions • {quiz.attempts} attempts
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  Avg: {quiz.avgScore}%
                </p>
                <p className="text-xs text-green-600">{quiz.status}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center py-6">
            <div className="w-14 h-14 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <PlusCircle className="w-7 h-7 text-purple-400" />
            </div>
            <p className="font-semibold text-gray-700 mb-1">
              No quizzes created yet
            </p>
            <p className="text-sm text-gray-500">
              Upload your notes to generate your first quiz
            </p>
          </div>
          <MotivationalQuote variant="dashboard" />
        </div>
      )}
    </div>
  );
};

export default CreatedQuizzes;
