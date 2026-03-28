import { Upload } from "lucide-react";
import React from "react";

const UploadArea = ({
  fileInputRef,
  isDragging,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleClick,
  handleFileInput,
}) => {
  return (
    <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={handleFileInput}
      />

      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`cursor-pointer select-none border-2 border-dashed rounded-xl p-8 md:p-12 text-center transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-gray-50"
        }`}
      >
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Upload className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Drop files here or click to browse
          </h3>
          <p className="text-sm text-gray-500 mb-1">
            Supported formats: PDF, DOC, DOCX, TXT
          </p>
          <p className="text-sm font-medium text-gray-500">
            Max 10 files · 50MB per file
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadArea;
