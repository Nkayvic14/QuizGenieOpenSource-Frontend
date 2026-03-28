import React from "react";

const RecentActivity = ({ recentActivity, onViewAll }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm mt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
        <button
          onClick={onViewAll}
          className="text-blue-600 text-sm font-medium hover:underline"
        >
          View All
        </button>
      </div>
      <div className="space-y-4">
        {recentActivity.map((activity) => {
          const Icon = activity.icon;
          return (
            <div
              key={activity.id}
              className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${activity.color}20` }}
              >
                <Icon className="w-5 h-5" style={{ color: activity.color }} />
              </div>
              <div className="flex flex-col md:flex-row justify-between w-full">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {activity.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {activity.description}
                  </p>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {activity.time}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;
