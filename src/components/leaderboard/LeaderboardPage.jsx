/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../ui/Header";
import { leaderboardAPI } from "../../api/leaderboard";
import { useAuth } from "../../context/AuthContext";
import StreakBadge from "../../streak/StreakBadge";
import {
  Trophy,
  Medal,
  Crown,
  TrendingUp,
  Users,
  BookOpen,
  Flame,
  ChevronRight,
  Star,
  Loader,
  ArrowLeft,
} from "lucide-react";

const MEDAL_COLORS = [
  "from-yellow-400 to-amber-500", // 1st
  "from-gray-300 to-gray-400", // 2nd
  "from-amber-600 to-amber-700", // 3rd
];

const RankIcon = ({ rank }) => {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
  return (
    <span className="text-sm font-bold text-gray-500 w-5 text-center">
      #{rank}
    </span>
  );
};

const Avatar = ({ firstName, lastName, profileImage, rank }) => {
  const initials =
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  const colors = [
    "from-blue-500 to-indigo-600",
    "from-emerald-500 to-teal-600",
    "from-rose-500 to-pink-600",
    "from-amber-500 to-orange-600",
    "from-purple-500 to-violet-600",
  ];
  const color = colors[rank % colors.length];

  if (profileImage) {
    return (
      <img
        src={profileImage}
        alt={initials}
        className="w-10 h-10 rounded-full object-cover"
      />
    );
  }
  return (
    <div
      className={`w-10 h-10 rounded-full bg-linear-to-br ${color} flex items-center justify-center text-white text-sm font-bold shrink-0`}
    >
      {initials}
    </div>
  );
};

const LeaderboardRow = ({ entry, isCurrentUser }) => (
  <div
    className={`flex items-center gap-3 p-3 rounded-xl transition ${
      isCurrentUser
        ? "bg-blue-50 border-2 border-blue-200"
        : "hover:bg-gray-50 border border-transparent"
    }`}
  >
    <div className="w-7 flex justify-center">
      <RankIcon rank={entry.rank} />
    </div>

    {entry.rank <= 3 ? (
      <div
        className={`w-10 h-10 rounded-full bg-linear-to-br ${MEDAL_COLORS[entry.rank - 1]} flex items-center justify-center text-white text-sm font-bold shrink-0`}
      >
        {`${entry.firstName?.[0] || ""}${entry.lastName?.[0] || ""}`.toUpperCase()}
      </div>
    ) : (
      <Avatar {...entry} />
    )}

    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <p
          className={`font-semibold truncate ${isCurrentUser ? "text-blue-700" : "text-gray-900"}`}
        >
          {entry.firstName} {entry.lastName}
          {isCurrentUser && (
            <span className="text-xs text-blue-500 ml-1">(You)</span>
          )}
        </p>
        {entry.streak?.current >= 3 && (
          <StreakBadge
            streak={entry.streak.current}
            size="xs"
            showLabel={false}
          />
        )}
      </div>
      <p className="text-xs text-gray-500">
        {entry.totalQuizzes} quizzes
        {entry.totalPassed != null && ` • ${entry.totalPassed} passed`}
      </p>
    </div>

    <div className="text-right shrink-0">
      <p className="text-lg font-bold text-blue-600">
        {entry.averageScore || entry.bestScore}%
      </p>
      <p className="text-xs text-gray-400">
        {entry.averageScore != null ? "avg" : "best"}
      </p>
    </div>
  </div>
);

const LeaderboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("global");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLeaderboard();
  }, [tab]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      let result;
      if (tab === "global") {
        result = await leaderboardAPI.getGlobal(50);
      }
      setData(result?.data);
    } catch (err) {
      setError("Failed to load leaderboard.");
    } finally {
      setLoading(false);
    }
  };

  const leaderboard = data?.leaderboard || [];
  const currentUser = data?.currentUser;
  const top3 = leaderboard.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
            <Trophy className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Leaderboard
          </h1>
          <p className="text-gray-500">
            See how you rank against other students
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-white rounded-xl shadow-sm p-1 mb-6 gap-1">
          {[
            { id: "global", label: "Global", icon: Users },
            { id: "subject", label: "By Subject", icon: BookOpen },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition ${
                tab === id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-3">{error}</p>
            <button
              onClick={fetchLeaderboard}
              className="text-blue-600 underline text-sm"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && tab === "global" && (
          <>
            {/* Top 3 Podium */}
            {top3.length >= 3 && (
              <div className="bg-white rounded-2xl shadow-sm p-6 mb-4">
                <div className="flex items-end justify-center gap-3 mb-4">
                  {/* 2nd */}
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-linear-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white font-bold text-sm mb-2">
                      {`${top3[1]?.firstName?.[0]}${top3[1]?.lastName?.[0]}`}
                    </div>
                    <div className="bg-gray-100 rounded-t-xl w-20 h-16 flex flex-col items-center justify-center">
                      <Medal className="w-5 h-5 text-gray-400 mb-1" />
                      <span className="text-xs font-bold text-gray-600">
                        {top3[1]?.averageScore}%
                      </span>
                    </div>
                  </div>

                  {/* 1st */}
                  <div className="flex flex-col items-center">
                    <Crown className="w-6 h-6 text-yellow-500 mb-1" />
                    <div className="w-14 h-14 rounded-full bg-linear-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white font-bold mb-2">
                      {`${top3[0]?.firstName?.[0]}${top3[0]?.lastName?.[0]}`}
                    </div>
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-t-xl w-24 h-20 flex flex-col items-center justify-center">
                      <Star className="w-5 h-5 text-yellow-500 mb-1" />
                      <span className="text-sm font-bold text-yellow-700">
                        {top3[0]?.averageScore}%
                      </span>
                    </div>
                  </div>

                  {/* 3rd */}
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-linear-to-br from-amber-600 to-amber-700 flex items-center justify-center text-white font-bold text-sm mb-2">
                      {`${top3[2]?.firstName?.[0]}${top3[2]?.lastName?.[0]}`}
                    </div>
                    <div className="bg-amber-50 rounded-t-xl w-20 h-12 flex flex-col items-center justify-center">
                      <Medal className="w-4 h-4 text-amber-600 mb-1" />
                      <span className="text-xs font-bold text-amber-700">
                        {top3[2]?.averageScore}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-gray-100">
                  <p className="text-gray-500 truncate">{top3[1]?.firstName}</p>
                  <p className="font-semibold text-gray-800 truncate">
                    {top3[0]?.firstName}
                  </p>
                  <p className="text-gray-500 truncate">{top3[2]?.firstName}</p>
                </div>
              </div>
            )}

            {/* Your Rank Card (if not in top 20) */}
            {currentUser &&
              !leaderboard.find(
                (e) => e.userId?.toString() === user?._id?.toString(),
              ) && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-4 flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-blue-600 shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-blue-800">Your Position</p>
                    <p className="text-sm text-blue-600">
                      Rank #{currentUser.rank} • {currentUser.averageScore}% avg
                    </p>
                  </div>
                </div>
              )}

            {/* Full List */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  All Rankings
                </h2>
              </div>
              <div className="p-3 space-y-1">
                {leaderboard.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">
                    No data yet. Complete quizzes to appear here!
                  </p>
                ) : (
                  leaderboard.map((entry) => (
                    <LeaderboardRow
                      key={entry.userId}
                      entry={entry}
                      isCurrentUser={
                        entry.userId?.toString() === user?._id?.toString()
                      }
                    />
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {!loading && !error && tab === "subject" && (
          <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-700 mb-2">
              Subject Leaderboards
            </p>
            <p className="text-sm text-gray-400 mb-4">
              Search for a subject to see its top performers
            </p>
            <input
              type="text"
              placeholder="e.g. Mathematics, Biology..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              onKeyDown={async (e) => {
                if (e.key === "Enter" && e.target.value.trim()) {
                  setLoading(true);
                  try {
                    const result = await leaderboardAPI.getBySubject(
                      e.target.value.trim(),
                    );
                    setData(result?.data);
                  } catch {
                    setError("Failed to load.");
                  } finally {
                    setLoading(false);
                  }
                }
              }}
            />
            <p className="text-xs text-gray-400 mt-2">Press Enter to search</p>

            {data?.leaderboard && data?.subject && (
              <div className="mt-4 space-y-1 text-left">
                {data.leaderboard.map((entry) => (
                  <LeaderboardRow
                    key={entry.userId}
                    entry={entry}
                    isCurrentUser={
                      entry.userId?.toString() === user?._id?.toString()
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LeaderboardPage;
