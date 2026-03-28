import React from "react";
import Button from "../ui/Button";
import { Lightbulb } from "lucide-react";

const { VariantButton } = Button;

const UploadSummary = ({ files, totalSize, uploadingCount }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm lg:order-first">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Upload Summary</h2>
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-600">Total Files:</span>
          <span className="font-semibold text-gray-900">{files.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Total Size:</span>
          <span className="font-semibold text-gray-900">{totalSize} MB</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Status:</span>
          <span className="font-semibold text-orange-600">
            {uploadingCount > 0 ? `${uploadingCount} Uploading` : "Ready"}
          </span>
        </div>
      </div>
      <VariantButton className="w-full mt-6 flex items-center justify-center gap-2">
        <Lightbulb className="w-5 h-5" />
        <span>Generate Quiz</span>
      </VariantButton>
      <p className="text-xs text-gray-500 text-center mt-2">
        Ready to generate quiz from uploaded files
      </p>
    </div>
  );
};

export default UploadSummary;
