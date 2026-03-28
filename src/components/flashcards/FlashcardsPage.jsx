/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Header from "../ui/Header";
import { flashcardAPI } from "../../api/flashcards";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Layers,
  CheckCircle,
  XCircle,
  Loader,
  BookOpen,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Eye,
} from "lucide-react";

// Individual flip card
const FlipCard = ({ card, isFlipped, onClick }) => (
  <div
    className="w-full cursor-pointer select-none"
    style={{ perspective: "1200px", minHeight: "260px" }}
    onClick={onClick}
  >
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "260px",
        transformStyle: "preserve-3d",
        transition: "transform 0.5s cubic-bezier(0.4,0.2,0.2,1)",
        transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
      }}
    >
      {/* Front */}
      <div
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
        className="absolute inset-0 bg-white rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center justify-center p-8 text-center"
      >
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <BookOpen className="w-5 h-5 text-blue-600" />
        </div>
        <p className="text-lg font-semibold text-gray-800 leading-relaxed">
          {card.front}
        </p>
        {card.hint && (
          <div className="mt-4 flex items-center gap-1.5 text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full">
            <Lightbulb className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">{card.hint}</span>
          </div>
        )}
        <p className="text-xs text-gray-400 mt-6 flex items-center gap-1">
          <Eye className="w-3 h-3" /> Click to reveal answer
        </p>
      </div>

      {/* Back */}
      <div
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          transform: "rotateY(180deg)",
        }}
        className="absolute inset-0 bg-linear-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg flex flex-col items-center justify-center p-8 text-center"
      >
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-5 h-5 text-white" />
        </div>
        <p className="text-lg font-medium text-white leading-relaxed">
          {card.back}
        </p>
        <div
          className={`mt-4 px-3 py-1 rounded-full text-xs font-semibold ${
            card.difficulty === "easy"
              ? "bg-green-500/30 text-green-100"
              : card.difficulty === "hard"
                ? "bg-red-500/30 text-red-100"
                : "bg-white/20 text-white/80"
          }`}
        >
          {card.difficulty}
        </div>
        <p className="text-xs text-white/50 mt-6">Click to flip back</p>
      </div>
    </div>
  </div>
);

const FlashcardsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [flashcardSet, setFlashcardSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cards, setCards] = useState([]);
  const [known, setKnown] = useState(new Set());
  const [unknown, setUnknown] = useState(new Set());
  const [mode, setMode] = useState("study"); // "study" | "results"

  useEffect(() => {
    const load = async () => {
      try {
        const res = await flashcardAPI.getById(id);
        setFlashcardSet(res.data);
        setCards(res.data.cards || []);
      } catch {
        setError("Could not load flashcards.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const currentCard = cards[currentIndex];
  const progress = cards.length ? ((currentIndex + 1) / cards.length) * 100 : 0;
  const done = known.size + unknown.size;

  const goNext = () => {
    setIsFlipped(false);
    setTimeout(
      () => setCurrentIndex((i) => Math.min(i + 1, cards.length - 1)),
      150,
    );
  };

  const goPrev = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((i) => Math.max(i - 1, 0)), 150);
  };

  const markKnown = () => {
    setKnown((s) => new Set([...s, currentIndex]));
    setUnknown((s) => {
      const n = new Set(s);
      n.delete(currentIndex);
      return n;
    });
    if (currentIndex < cards.length - 1) goNext();
    else setMode("results");
  };

  const markUnknown = () => {
    setUnknown((s) => new Set([...s, currentIndex]));
    setKnown((s) => {
      const n = new Set(s);
      n.delete(currentIndex);
      return n;
    });
    if (currentIndex < cards.length - 1) goNext();
    else setMode("results");
  };

  const shuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnown(new Set());
    setUnknown(new Set());
    setMode("study");
  };

  const restart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnown(new Set());
    setUnknown(new Set());
    setMode("study");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 underline"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* Back + Title */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-gray-900 truncate">
              {flashcardSet?.title}
            </h1>
            <p className="text-sm text-gray-500">{cards.length} cards</p>
          </div>
          <button
            onClick={shuffle}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            title="Shuffle"
          >
            <Shuffle className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {mode === "study" && currentCard && (
          <>
            {/* Progress bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>
                  {currentIndex + 1} / {cards.length}
                </span>
                <span>
                  {known.size} known • {unknown.size} learning
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Card */}
            <FlipCard
              card={currentCard}
              isFlipped={isFlipped}
              onClick={() => setIsFlipped((f) => !f)}
            />

            {/* Controls */}
            <div className="mt-6 space-y-3">
              {/* Navigation */}
              <div className="flex items-center justify-between">
                <button
                  onClick={goPrev}
                  disabled={currentIndex === 0}
                  className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-gray-50 disabled:opacity-30 transition"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={markUnknown}
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-100 text-red-700 rounded-xl font-semibold hover:bg-red-200 transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Still learning
                  </button>
                  <button
                    onClick={markKnown}
                    className="flex items-center gap-2 px-5 py-2.5 bg-green-100 text-green-700 rounded-xl font-semibold hover:bg-green-200 transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Got it!
                  </button>
                </div>

                <button
                  onClick={goNext}
                  disabled={currentIndex === cards.length - 1}
                  className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-gray-50 disabled:opacity-30 transition"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </>
        )}

        {mode === "results" && (
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Layers className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Session Complete!
            </h2>
            <p className="text-gray-500 mb-8">Here's how you did</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-3xl font-bold text-green-600">
                  {known.size}
                </p>
                <p className="text-sm text-green-700 font-medium">
                  Cards Known
                </p>
              </div>
              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-3xl font-bold text-red-600">
                  {unknown.size}
                </p>
                <p className="text-sm text-red-700 font-medium">
                  Still Learning
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={restart}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
              >
                <RotateCcw className="w-4 h-4" />
                Study Again
              </button>
              {unknown.size > 0 && (
                <button
                  onClick={() => {
                    const unknownCards = [...unknown].map((i) => cards[i]);
                    setCards(unknownCards);
                    setCurrentIndex(0);
                    setIsFlipped(false);
                    setKnown(new Set());
                    setUnknown(new Set());
                    setMode("study");
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-orange-100 text-orange-700 rounded-xl font-semibold hover:bg-orange-200 transition"
                >
                  Focus on weak cards
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FlashcardsPage;
