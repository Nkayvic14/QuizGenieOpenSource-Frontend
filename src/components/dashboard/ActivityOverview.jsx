/* eslint-disable no-unused-vars */
import React from "react";
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const ActivityOverview = ({ activityData }) => {
  // Derive legend values from actual activityData prop
  const notesUploaded = activityData?.find(
    (d) =>
      d.name?.toLowerCase().includes("note") ||
      d.name?.toLowerCase().includes("upload"),
  );
  const quizzesGenerated = activityData?.find(
    (d) =>
      d.name?.toLowerCase().includes("quiz") ||
      d.name?.toLowerCase().includes("generat"),
  );

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Activity Overview
      </h2>
      <div className="flex items-center justify-center">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={activityData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {activityData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 space-y-2">
        {activityData.map((entry, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-sm text-gray-600">{entry.name}</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityOverview;
