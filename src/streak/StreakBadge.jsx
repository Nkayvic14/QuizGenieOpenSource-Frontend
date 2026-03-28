import { Flame } from "lucide-react";

const StreakBadge = ({ streak = 0, size = "sm", showLabel = true }) => {
  if (!streak || streak < 1) return null;

  const isHot = streak >= 7;
  const isOnFire = streak >= 14;

  const sizeClasses = {
    xs: "text-xs px-1.5 py-0.5 gap-0.5",
    sm: "text-sm px-2.5 py-1 gap-1",
    md: "text-base px-3 py-1.5 gap-1.5",
    lg: "text-lg px-4 py-2 gap-2",
  };

  const flameSize = {
    xs: "w-3 h-3",
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const colorClass = isOnFire
    ? "bg-red-100 text-red-700 border border-red-200"
    : isHot
      ? "bg-orange-100 text-orange-700 border border-orange-200"
      : "bg-amber-100 text-amber-700 border border-amber-200";

  const flameColor = isOnFire
    ? "text-red-500"
    : isHot
      ? "text-orange-500"
      : "text-amber-500";

  return (
    <div
      className={`inline-flex items-center font-semibold rounded-full ${sizeClasses[size]} ${colorClass}`}
      title={`${streak}-day streak!`}
    >
      <Flame
        className={`${flameSize[size]} ${flameColor} ${isOnFire ? "animate-pulse" : ""}`}
      />
      <span>{streak}</span>
      {showLabel && (
        <span className="font-normal hidden sm:inline"> day streak</span>
      )}
    </div>
  );
};

export default StreakBadge;
