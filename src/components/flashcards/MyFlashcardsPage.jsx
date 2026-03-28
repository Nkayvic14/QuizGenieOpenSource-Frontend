import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from "../ui/Header";
import { flashcardAPI } from "../../api/flashcards";
import {
  Layers,
  Plus,
  Trash2,
  Loader,
  Clock,
  CheckCircle,
  AlertCircle,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

const StatusBadge = ({ status }) => {
  const map = {
    ready: {
      color: "bg-green-100 text-green-700",
      icon: CheckCircle,
      label: "Ready",
    },
    generating: {
      color: "bg-blue-100 text-blue-700",
      icon: Loader,
      label: "Generating...",
    },
    failed: {
      color: "bg-red-100 text-red-700",
      icon: AlertCircle,
      label: "Failed",
    },
  };
  const { color, icon: Icon, label } = map[status] || map.ready;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${color}`}
    >
      <Icon
        className={`w-3 h-3 ${status === "generating" ? "animate-spin" : ""}`}
      />
      {label}
    </span>
  );
};

const MyFlashcardsPage = () => {
  const navigate = useNavigate();
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await flashcardAPI.getAll();
        setSets(res.data || []);
      } catch {
        toast.error("Could not load flashcard sets.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await flashcardAPI.deleteSet(id);
      setSets((s) => s.filter((x) => x._id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Could not delete");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              My Flashcards
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Study smarter with AI-generated flashcards
            </p>
          </div>
          <Link
            to="/upload"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Generate New
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        )}

        {!loading && sets.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Layers className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              No Flashcard Sets Yet
            </h2>
            <p className="text-gray-500 mb-6">
              Upload your notes to generate flashcards alongside quizzes
            </p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Upload Notes
            </Link>
          </div>
        )}

        {!loading && sets.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-4">
            {sets.map((set) => (
              <div
                key={set._id}
                onClick={() =>
                  set.status === "ready" && navigate(`/flashcards/${set._id}`)
                }
                className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-5 transition ${
                  set.status === "ready"
                    ? "cursor-pointer hover:shadow-md hover:border-blue-200"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                  </div>
                  <StatusBadge status={set.status} />
                </div>

                <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">
                  {set.title}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  {set.totalCards || 0} cards •{" "}
                  {new Date(set.createdAt).toLocaleDateString()}
                </p>

                <div className="flex items-center justify-between">
                  {set.status === "ready" ? (
                    <span className="flex items-center gap-1.5 text-blue-600 text-sm font-semibold">
                      Study Now <ArrowRight className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">
                      {set.status === "generating"
                        ? "Processing..."
                        : "Generation failed"}
                    </span>
                  )}
                  <button
                    onClick={(e) => handleDelete(set._id, e)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyFlashcardsPage;
