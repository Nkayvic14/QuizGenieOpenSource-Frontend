import { useState, useEffect } from "react";
import Header from "../ui/Header";
import Button from "../ui/Button";
import AccessPrivateQuizModal from "./AccessPrivateQuizModal";
import {
  Search,
  Users,
  Star,
  ArrowLeft,
  Lock,
  Brain,
  Calculator,
  Beaker,
  Monitor,
  Atom,
  Globe,
  BarChart3,
  Loader,
  AlertCircle,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { quizAPI } from "../../api/quiz";

const { VariantButton } = Button;

const AvailableQuizzesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const navigate = useNavigate();
  const [isPrivateQuizModalOpen, setIsPrivateQuizModalOpen] = useState(false);

  // Fetch only published quizzes
  useEffect(() => {
    const fetchPublishedQuizzes = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch only published quizzes
        const response = await quizAPI.getAllQuizzes({
          status: "published",
        });

        if (response.success && response.data) {
          console.log("Published quizzes fetched:", response.data);
          setQuizzes(response.data);
        } else {
          setError(response.message || "Failed to load quizzes");
        }
      } catch (error) {
        console.error("Error fetching published quizzes:", error);
        setError(error.response?.data?.message || "Failed to load quizzes");
      } finally {
        setLoading(false);
      }
    };

    fetchPublishedQuizzes();
  }, []);

  // Function to get icon and color based on subject
  const getQuizIcon = (subject) => {
    const subjectLower = subject?.toLowerCase() || "";

    if (
      subjectLower.includes("computer") ||
      subjectLower.includes("cs") ||
      subjectLower.includes("machine")
    ) {
      return { icon: Brain, bg: "bg-blue-100", color: "text-blue-600" };
    } else if (
      subjectLower.includes("math") ||
      subjectLower.includes("calculus") ||
      subjectLower.includes("algebra")
    ) {
      return {
        icon: Calculator,
        bg: "bg-purple-100",
        color: "text-purple-600",
      };
    } else if (subjectLower.includes("chem")) {
      return { icon: Beaker, bg: "bg-green-100", color: "text-green-600" };
    } else if (subjectLower.includes("physic")) {
      return { icon: Atom, bg: "bg-pink-100", color: "text-pink-600" };
    } else if (
      subjectLower.includes("web") ||
      subjectLower.includes("development")
    ) {
      return { icon: Globe, bg: "bg-cyan-100", color: "text-cyan-600" };
    } else if (
      subjectLower.includes("data") ||
      subjectLower.includes("algorithm")
    ) {
      return { icon: BarChart3, bg: "bg-indigo-100", color: "text-indigo-600" };
    } else {
      return { icon: FileText, bg: "bg-gray-100", color: "text-gray-600" };
    }
  };

  // Function to get difficulty color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "bg-green-100 text-green-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "hard":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Transform API data to match UI format
  const transformQuizData = (quizData) => {
    const iconInfo = getQuizIcon(quizData.course?.name || quizData.title);

    return {
      id: quizData._id,
      icon: iconInfo.icon,
      iconBg: iconInfo.bg,
      iconColor: iconInfo.color,
      title: quizData.title || "Untitled Quiz",
      subject: quizData.course?.name || quizData.topics?.[0] || "General",
      creator:
        quizData.creator?.fullName ||
        `${quizData.creator?.firstName || "Unknown"} ${quizData.creator?.lastName || ""}`.trim(),
      questions: quizData.totalQuestions || quizData.questions?.length || 0,
      duration: quizData.settings?.timeLimit
        ? `${quizData.settings.timeLimit} minutes`
        : "45 minutes",
      difficulty:
        quizData.settings?.difficulty?.charAt(0).toUpperCase() +
          quizData.settings?.difficulty?.slice(1) || "Mixed",
      difficultyColor: getDifficultyColor(quizData.settings?.difficulty),
      tags: quizData.topics?.slice(0, 3) ||
        quizData.aiMetadata?.keywords?.slice(0, 3) || ["Quiz"],
      attempts: quizData.stats?.totalAttempts || 0,
      avgScore: Math.round(quizData.stats?.averageScore || 0),
      visibility: quizData.visibility,
      status: quizData.status,
      originalData: quizData, // Keep original data for reference
    };
  };

  const transformedQuizzes = quizzes.map(transformQuizData);

  const filteredQuizzes = transformedQuizzes.filter(
    (quiz) =>
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
  );

  const handleBackButton = () => {
    navigate(-1);
  };

  const handleClickQuiz = (quizId) => {
    navigate(`/quiz-details/${quizId}`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading available quizzes...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Error Loading Quizzes
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Back Button - Mobile Only */}
        <button
          onClick={handleBackButton}
          className="flex items-center gap-2 text-gray-600 mb-4 md:hidden hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Available Quizzes
            </h1>
            <p className="text-gray-600">
              Browse published quizzes from various subjects
            </p>
          </div>
          <VariantButton
            onClick={() => setIsPrivateQuizModalOpen(true)}
            className="flex items-center justify-center gap-2 w-full md:w-auto"
          >
            <Lock className="w-4 h-4" />
            <span>Access Private Quiz</span>
          </VariantButton>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title, subject, creator, tags, or access code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option>All Subjects</option>
              <option>Computer Science</option>
              <option>Mathematics</option>
              <option>Chemistry</option>
              <option>Physics</option>
            </select>
            <select className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option>All Difficulty</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Showing {filteredQuizzes.length} published quizzes
          </p>
        </div>

        {/* Quiz Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => {
            const Icon = quiz.icon;
            return (
              <div
                key={quiz.id}
                onClick={() => handleClickQuiz(quiz.id)}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition cursor-pointer border border-gray-100"
              >
                {/* Icon and Title */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className={`w-14 h-14 rounded-xl ${quiz.iconBg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className={`w-7 h-7 ${quiz.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 mb-1 text-lg leading-tight">
                      {quiz.title}
                    </h3>
                    <p className="text-sm text-gray-600">{quiz.subject}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Creator:</span>
                    <span className="font-semibold text-gray-900">
                      {quiz.creator}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Questions:</span>
                    <span className="font-semibold text-gray-900">
                      {quiz.questions}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Duration:</span>
                    <span className="font-semibold text-gray-900">
                      {quiz.duration}
                    </span>
                  </div>
                </div>

                {/* Difficulty Badge */}
                <div className="mb-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${quiz.difficultyColor}`}
                  >
                    {quiz.difficulty}
                  </span>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {quiz.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{quiz.attempts} attempts</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-yellow-600">
                    <Star className="w-4 h-4 fill-yellow-400" />
                    <span>{quiz.avgScore}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredQuizzes.length === 0 && transformedQuizzes.length > 0 && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No published quizzes found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search or filters
            </p>
          </div>
        )}

        {/* No Published Quizzes State */}
        {transformedQuizzes.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Brain className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No published quizzes available yet
            </h3>
            <p className="text-gray-600 mb-6">
              Check back later for published quizzes or create your own
            </p>
            <button
              onClick={() => navigate("/quiz")}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Create a Quiz
            </button>
          </div>
        )}
      </main>

      {/* Access Private Quiz Modal */}
      <AccessPrivateQuizModal
        isOpen={isPrivateQuizModalOpen}
        onClose={() => setIsPrivateQuizModalOpen(false)}
      />
    </div>
  );
};

export default AvailableQuizzesPage;
