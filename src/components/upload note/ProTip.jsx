import React from "react";
import { Lightbulb } from "lucide-react";

const ProTip = () => {
  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
      <div className="flex gap-3">
        <div className="shrink-0">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <Lightbulb className="w-4 h-4 text-blue-600" />
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">Pro Tip</h3>
          <p className="text-sm text-gray-600">
            Upload multiple related documents for more comprehensive quiz
            generation. The AI will analyze all materials to create better
            questions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProTip;
