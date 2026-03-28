/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { Quote, RefreshCw, Sparkles } from "lucide-react";

const QUOTES = [
  // Quran
  {
    text: "Indeed, with hardship comes ease.",
    source: "Quran 94:6",
    category: "Quran",
  },
  {
    text: "Allah does not burden a soul beyond that it can bear.",
    source: "Quran 2:286",
    category: "Quran",
  },
  {
    text: "And He found you lost and guided you.",
    source: "Quran 93:7",
    category: "Quran",
  },
  {
    text: "So be patient. Indeed, the promise of Allah is truth.",
    source: "Quran 30:60",
    category: "Quran",
  },
  // Bible
  {
    text: "I can do all things through Christ who strengthens me.",
    source: "Philippians 4:13",
    category: "Bible",
  },
  {
    text: "For I know the plans I have for you — plans to prosper you and not to harm you.",
    source: "Jeremiah 29:11",
    category: "Bible",
  },
  {
    text: "Be strong and courageous. Do not be afraid; do not be discouraged.",
    source: "Joshua 1:9",
    category: "Bible",
  },
  {
    text: "Commit your work to the Lord, and your plans will be established.",
    source: "Proverbs 16:3",
    category: "Bible",
  },
  // Philosophers
  {
    text: "The secret of getting ahead is getting started.",
    source: "Mark Twain",
    category: "Wisdom",
  },
  {
    text: "It always seems impossible until it is done.",
    source: "Nelson Mandela",
    category: "Wisdom",
  },
  {
    text: "Education is the most powerful weapon you can use to change the world.",
    source: "Nelson Mandela",
    category: "Wisdom",
  },
  {
    text: "The only way to do great work is to love what you do.",
    source: "Steve Jobs",
    category: "Wisdom",
  },
  {
    text: "An investment in knowledge pays the best interest.",
    source: "Benjamin Franklin",
    category: "Wisdom",
  },
  {
    text: "The roots of education are bitter, but the fruit is sweet.",
    source: "Aristotle",
    category: "Philosophy",
  },
  {
    text: "Knowing yourself is the beginning of all wisdom.",
    source: "Aristotle",
    category: "Philosophy",
  },
  {
    text: "The mind is not a vessel to be filled, but a fire to be kindled.",
    source: "Plutarch",
    category: "Philosophy",
  },
  {
    text: "Wealth consists not in having great possessions, but in having few wants.",
    source: "Epictetus",
    category: "Stoicism",
  },
  {
    text: "First say to yourself what you would be; and then do what you have to do.",
    source: "Epictetus",
    category: "Stoicism",
  },
  {
    text: "You have power over your mind — not outside events. Realize this, and you will find strength.",
    source: "Marcus Aurelius",
    category: "Stoicism",
  },
  {
    text: "Waste no more time arguing about what a good person should be. Be one.",
    source: "Marcus Aurelius",
    category: "Stoicism",
  },
  // Motivational
  {
    text: "Success is not final, failure is not fatal — it is the courage to continue that counts.",
    source: "Winston Churchill",
    category: "Motivation",
  },
  {
    text: "Believe you can and you're halfway there.",
    source: "Theodore Roosevelt",
    category: "Motivation",
  },
  {
    text: "The harder you work for something, the greater you'll feel when you achieve it.",
    source: "Anonymous",
    category: "Motivation",
  },
  {
    text: "Push yourself, because no one else is going to do it for you.",
    source: "Anonymous",
    category: "Motivation",
  },
  {
    text: "Great things never come from comfort zones.",
    source: "Anonymous",
    category: "Motivation",
  },
  {
    text: "Dream it. Wish it. Do it.",
    source: "Anonymous",
    category: "Motivation",
  },
  {
    text: "Little progress each day adds up to big results.",
    source: "Anonymous",
    category: "Motivation",
  },
  {
    text: "The expert in anything was once a beginner.",
    source: "Helen Hayes",
    category: "Motivation",
  },
];

const CATEGORY_COLORS = {
  Quran: {
    bg: "from-emerald-500 to-teal-600",
    badge: "bg-emerald-100 text-emerald-700",
    icon: "🌙",
  },
  Bible: {
    bg: "from-blue-500 to-indigo-600",
    badge: "bg-blue-100 text-blue-700",
    icon: "✝️",
  },
  Philosophy: {
    bg: "from-purple-500 to-violet-600",
    badge: "bg-purple-100 text-purple-700",
    icon: "🏛️",
  },
  Stoicism: {
    bg: "from-gray-600 to-slate-700",
    badge: "bg-gray-100 text-gray-700",
    icon: "⚖️",
  },
  Wisdom: {
    bg: "from-amber-500 to-orange-600",
    badge: "bg-amber-100 text-amber-700",
    icon: "💡",
  },
  Motivation: {
    bg: "from-rose-500 to-pink-600",
    badge: "bg-rose-100 text-rose-700",
    icon: "🔥",
  },
};

const getDailyQuote = () => {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000,
  );
  return QUOTES[dayOfYear % QUOTES.length];
};

const getRandomQuote = () => QUOTES[Math.floor(Math.random() * QUOTES.length)];

const MotivationalQuote = ({
  variant = "dashboard",
  passed = true,
  score = 0,
}) => {
  const [quote, setQuote] = useState(null);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (variant === "dashboard") {
      setQuote(getDailyQuote());
    } else {
      setQuote(getRandomQuote());
    }
  }, [variant]);

  const refreshQuote = () => {
    setAnimating(true);
    setTimeout(() => {
      setQuote(getRandomQuote());
      setAnimating(false);
    }, 300);
  };

  if (!quote) return null;

  const colors = CATEGORY_COLORS[quote.category] || CATEGORY_COLORS.Motivation;

  // ─── Dashboard Variant ──────────────────────────────────────────────────────
  if (variant === "dashboard") {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-linear-to-br ${colors.bg} p-6 text-white shadow-md`}
      >
        {/* Decorative circles */}
        <div className="absolute -top-6 -right-6 w-28 h-28 bg-white/10 rounded-full" />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/10 rounded-full" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-white/80" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">
                Daily Inspiration
              </span>
            </div>
            <button
              onClick={refreshQuote}
              title="Get new quote"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-white/80 ${animating ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div
            className={`transition-all duration-300 ${animating ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"}`}
          >
            <Quote className="w-6 h-6 text-white/40 mb-2" />
            <p className="text-base font-medium leading-relaxed text-white mb-3">
              &ldquo;{quote.text}&rdquo;
            </p>
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/70">— {quote.source}</p>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors.badge}`}
              >
                {colors.icon} {quote.category}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Pre-Quiz Variant ───────────────────────────────────────────────────────
  if (variant === "pre-quiz") {
    return (
      <div className="bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5 mb-6">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center text-lg">
            {colors.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                Before you begin
              </p>
              <button
                onClick={refreshQuote}
                className="text-blue-400 hover:text-blue-600 transition"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${animating ? "animate-spin" : ""}`}
                />
              </button>
            </div>
            <p
              className={`text-sm font-medium text-gray-800 leading-relaxed italic transition-all duration-300 ${
                animating ? "opacity-0" : "opacity-100"
              }`}
            >
              &ldquo;{quote.text}&rdquo;
            </p>
            <p className="text-xs text-gray-500 mt-1.5">— {quote.source}</p>
          </div>
        </div>
      </div>
    );
  }

  // ─── Post-Quiz Variant ──────────────────────────────────────────────────────
  if (variant === "post-quiz") {
    const headingText =
      score >= 80
        ? "Keep that momentum going! 🚀"
        : score >= 60
          ? "You're making progress! 💪"
          : "Every attempt makes you stronger! 🌱";

    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-linear-to-br ${colors.bg} p-6 text-white shadow-md mb-8`}
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full" />

        <div className="relative z-10">
          <p className="text-sm font-semibold text-white/80 mb-3">
            {headingText}
          </p>

          <div
            className={`transition-all duration-300 ${animating ? "opacity-0" : "opacity-100"}`}
          >
            <Quote className="w-5 h-5 text-white/40 mb-2" />
            <p className="text-base font-medium leading-relaxed text-white mb-3">
              &ldquo;{quote.text}&rdquo;
            </p>
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/70">— {quote.source}</p>
              <button
                onClick={refreshQuote}
                className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white transition"
              >
                <RefreshCw
                  className={`w-3 h-3 ${animating ? "animate-spin" : ""}`}
                />
                New quote
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default MotivationalQuote;
