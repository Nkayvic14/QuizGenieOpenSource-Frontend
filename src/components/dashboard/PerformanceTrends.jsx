import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const PerformanceTrends = ({ performanceData }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col items-start ">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Performance Trends
      </h2>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={performanceData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="quizScores"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={{ fill: "#3B82F6", r: 4 }}
            name="Quiz Scores"
          />
          <Line
            type="monotone"
            dataKey="averageScore"
            stroke="#94A3B8"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ fill: "#94A3B8", r: 4 }}
            name="Average Score"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceTrends;
