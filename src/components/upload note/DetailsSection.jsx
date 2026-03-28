import React from "react";

const DetailsSection = ({ topic, setTopic }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Details</h2>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Topic (Compulsory)
        </label>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Neural Networks, Sorting Algorithms"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );
};

export default DetailsSection;
