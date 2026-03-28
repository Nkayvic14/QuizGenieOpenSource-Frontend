/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Header from "../ui/Header";
import { challengeAPI } from "../../api/challenges";
import { useAuth } from "../../context/AuthContext";
import {
  Swords,
  Trophy,
  Target,
  Clock,
  ChevronRight,
  Loader,
  CheckCircle,
  XCircle,
  Flame,
  Crown,
  Shield,
} from "lucide-react";

const ChallengePage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Wait for auth to finish resolving before deciding
    if (authLoading) return;

    // If not logged in, save token and redirect to login then come back
    if (!user) {
      sessionStorage.setItem("pendingChallengeToken", token);
      navigate("/login", {
        state: { from: `/challenge/${token}` },
        replace: true,
      });
      return;
    }

    const load = async () => {
      try {
        const res = await challengeAPI.getByToken(token);
        setChallenge(res.data);
      } catch {
        setError("This challenge link is invalid or has expired.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, user, authLoading]);

  const formatTime = (seconds) => {
    if (!seconds) return "—";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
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
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Challenge Not Found
          </h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <Link to="/dashboard" className="text-blue-600 underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { quiz, challenger, myBestAttempt } = challenge;
  const isBeat =
    myBestAttempt &&
    challenger.score !== null &&
    myBestAttempt.score > challenger.score;
  const isTied =
    myBestAttempt &&
    challenger.score !== null &&
    myBestAttempt.score === challenger.score;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-lg mx-auto px-4 sm:px-6 py-6 sm:py-12">
        {/* Challenge Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-linear-to-br from-blue-500 to-indigo-600 rounded-full mb-4 shadow-lg">
            <Swords className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            You've Been Challenged!
          </h1>
          <p className="text-gray-500">
            <span className="font-semibold text-gray-700">
              {challenger.name}
            </span>{" "}
            wants to see if you can beat their score
          </p>
        </div>

        {/* Quiz Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 text-lg mb-4 text-center">
            {quiz.title}
          </h2>

          {/* Challenger Score */}
          <div className="bg-linear-to-r from-indigo-50 to-blue-50 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Crown className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Challenger's Score</p>
                  <p className="font-bold text-gray-900">{challenger.name}</p>
                </div>
              </div>
              <div className="text-right">
                {challenger.score !== null ? (
                  <>
                    <p className="text-3xl font-bold text-indigo-600">
                      {challenger.score}%
                    </p>
                    <div className="flex items-center gap-1 justify-end mt-0.5">
                      {challenger.isPassed ? (
                        <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                      )}
                      <span className="text-xs text-gray-500">
                        {challenger.isPassed ? "Passed" : "Failed"} •{" "}
                        {formatTime(challenger.timeSpent)}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-gray-400 text-sm">No score yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Quiz Stats */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-lg font-bold text-gray-900">
                {quiz.totalQuestions}
              </p>
              <p className="text-xs text-gray-500">Questions</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-lg font-bold text-gray-900">
                {quiz.timeLimit ? `${quiz.timeLimit}m` : "∞"}
              </p>
              <p className="text-xs text-gray-500">Time Limit</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-lg font-bold text-gray-900">
                {quiz.passingScore || 60}%
              </p>
              <p className="text-xs text-gray-500">To Pass</p>
            </div>
          </div>
        </div>

        {/* My Best Attempt (if already attempted) */}
        {myBestAttempt && (
          <div
            className={`rounded-xl p-4 mb-6 ${isBeat ? "bg-green-50 border border-green-200" : isTied ? "bg-yellow-50 border border-yellow-200" : "bg-red-50 border border-red-200"}`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${isBeat ? "bg-green-100" : isTied ? "bg-yellow-100" : "bg-red-100"}`}
              >
                {isBeat ? (
                  <Trophy className="w-5 h-5 text-green-600" />
                ) : isTied ? (
                  <Shield className="w-5 h-5 text-yellow-600" />
                ) : (
                  <Flame className="w-5 h-5 text-red-500" />
                )}
              </div>
              <div>
                <p
                  className={`font-bold ${isBeat ? "text-green-700" : isTied ? "text-yellow-700" : "text-red-700"}`}
                >
                  {isBeat
                    ? "🏆 You beat the challenge!"
                    : isTied
                      ? "🤝 It's a tie!"
                      : "💪 Keep trying!"}
                </p>
                <p className="text-sm text-gray-600">
                  Your best score: <strong>{myBestAttempt.score}%</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={() =>
            navigate(`/takequiz/${quiz.id}`, {
              state: { challengeToken: token },
            })
          }
          className="w-full flex items-center justify-center gap-3 py-4 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
        >
          <Swords className="w-5 h-5" />
          {myBestAttempt ? "Try to Beat It Again" : "Accept Challenge"}
          <ChevronRight className="w-5 h-5" />
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          Issued {new Date(challenge.issuedAt).toLocaleDateString()}
        </p>
      </main>
    </div>
  );
};

export default ChallengePage;
