/* eslint-disable no-unused-vars */
import { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  Upload,
  FileText,
  X,
  Trash2,
  Lightbulb,
  ChevronDown,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import UploadArea from "./UploadArea";
import DetailsSection from "./DetailsSection";
import UploadSummary from "./UploadSummary";
import QuizSettings from "./QuizSettings";
import ProTip from "./ProTip";
import { fileAPI } from "../../api/files";
import { quizAPI } from "../../api/quiz";
import { flashcardAPI } from "../../api/flashcards";
import MotivationalQuote from "../motivational/MotivationalQuote";
import { useAuth } from "../../context/AuthContext";
import cacheManager from "../../utils/cacheManager";
import toast from "react-hot-toast";

const { VariantButton } = Button;

const UploadNotesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [uploadedFileIds, setUploadedFileIds] = useState([]);
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState("10");
  const [difficulty, setDifficulty] = useState("mixed");
  const [questionTypes, setQuestionTypes] = useState({
    multipleChoice: true,
    trueFalse: true,
    shortAnswer: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const [timeLimit, setTimeLimit] = useState("30");

  const MAX_FILES = 10;

  useEffect(() => {
    loadExistingFiles();
  }, []);

  const loadExistingFiles = async () => {
    try {
      setLoadingExisting(true);
      const response = await fileAPI.getMyFiles();
      if (response.files && response.files.length > 0) {
        const existingFiles = response.files.map((file) => ({
          id: file._id,
          name: file.fileName,
          size: formatFileSize(file.size),
          uploadTime: getTimeAgo(file.createdAt),
          status: "uploaded",
          progress: 100,
          type: file.fileType,
          backendId: file._id,
          isExisting: true,
        }));
        setFiles(existingFiles);
      }
    } catch (error) {
      console.error("Load existing files error:", error);
    } finally {
      setLoadingExisting(false);
    }
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(Array.from(e.dataTransfer.files));
  };
  const handleClick = () => fileInputRef.current?.click();
  const handleFileInput = (e) => handleFiles(Array.from(e.target.files));

  const validateFile = (file) => {
    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];
    if (!validTypes.includes(file.type))
      return { valid: false, error: `${file.name}: Invalid file type. Only PDF, DOC, DOCX, and TXT are allowed.` };
    if (file.size > 50 * 1024 * 1024)
      return { valid: false, error: `${file.name}: File too large. Maximum size is 50MB.` };
    return { valid: true };
  };

  const handleFiles = async (newFiles) => {
    const currentNewFiles = files.filter((f) => !f.isExisting);
    if (currentNewFiles.length + newFiles.length > MAX_FILES) {
      toast.error(`You can upload a maximum of ${MAX_FILES} files per quiz.`);
      return;
    }
    const validFiles = [];
    newFiles.forEach((file) => {
      const v = validateFile(file);
      if (v.valid) validFiles.push(file);
      else toast.error(v.error);
    });
    if (validFiles.length === 0) return;

    const tempFiles = validFiles.map((file, index) => ({
      id: `temp-${Date.now()}-${index}`,
      name: file.name,
      size: formatFileSize(file.size),
      uploadTime: "Just now",
      status: "uploading",
      progress: 0,
      type: file.name.split(".").pop().toLowerCase(),
      file,
    }));
    setFiles((prev) => [...prev, ...tempFiles]);
    for (const tempFile of tempFiles) {
      try { await uploadFile(tempFile); } catch (e) { console.error(e); }
    }
  };

  const uploadFile = async (tempFile) => {
    try {
      const formData = new FormData();
      formData.append("files", tempFile.file);
      formData.append("subject", "General");
      formData.append("course", "General Course");

      const response = await fileAPI.upload(formData, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setFiles((prev) => prev.map((f) => f.id === tempFile.id ? { ...f, progress } : f));
      });

      let uploadedFile;
      if (response.files?.length > 0) uploadedFile = response.files[0];
      else if (response.data?.length > 0) uploadedFile = response.data[0];
      else throw new Error("Invalid response structure");

      setFiles((prev) => prev.map((f) =>
        f.id === tempFile.id ? {
          ...f,
          id: uploadedFile._id,
          backendId: uploadedFile._id,
          status: "uploaded",
          progress: 100,
          uploadTime: "Just now",
          name: uploadedFile.fileName || f.name,
          size: formatFileSize(uploadedFile.size) || f.size,
        } : f
      ));
      setUploadedFileIds((prev) => [...prev, uploadedFile._id]);
      toast.success(`${tempFile.name} uploaded successfully!`);
    } catch (error) {
      setFiles((prev) => prev.map((f) => f.id === tempFile.id ? { ...f, status: "error", progress: 0 } : f));
      toast.error(`Failed to upload ${tempFile.name}: ${error.message}`);
    }
  };

  const handleFileRemove = async (fileToRemove) => {
    try {
      setDeletingFileId(fileToRemove.id);
      if (fileToRemove.backendId && fileToRemove.status === "uploaded") {
        await fileAPI.deleteFile(fileToRemove.backendId);
        setUploadedFileIds((prev) => prev.filter((id) => id !== fileToRemove.backendId));
        toast.success("File deleted successfully");
      }
      setFiles((prev) => prev.filter((f) => f.id !== fileToRemove.id));
    } catch (error) {
      toast.error("Failed to delete file");
    } finally {
      setDeletingFileId(null);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic for your quiz before generating");
      return;
    }
    if (uploadedFileIds.length === 0) {
      toast.error("Please upload at least one new file to generate a quiz");
      return;
    }
    const uploadedFiles = files.filter((f) => f.status === "uploaded" && !f.isExisting);
    if (uploadedFiles.length === 0) {
      toast.error("Please upload at least one new file");
      return;
    }
    try {
      setIsGenerating(true);
      const types = [];
      if (questionTypes.multipleChoice) types.push("multipleChoice");
      if (questionTypes.trueFalse) types.push("trueFalse");
      if (questionTypes.shortAnswer) types.push("shortAnswer");

      const quizData = {
        fileIds: uploadedFileIds,
        title: topic || null,
        numQuestions: parseInt(numQuestions),
        difficulty,
        questionTypes: types,
        settings: { timeLimit: parseInt(timeLimit) || null, passingScore: 75 },
      };

      const response = await quizAPI.generate(quizData);
      if (cacheManager?.invalidatePattern) {
        cacheManager.invalidatePattern("quiz");
        cacheManager.invalidatePattern("dashboard");
      }
      toast.success("Quiz generation started! Redirecting...");
      const id = response?.data?.quizId || response?.quiz?._id;
      setTimeout(() => navigate(`/quiz?id=${id}`), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to generate quiz");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic before generating flashcards");
      return;
    }
    if (uploadedFileIds.length === 0) {
      toast.error("Please upload at least one new file to generate flashcards");
      return;
    }
    const uploadedFiles = files.filter((f) => f.status === "uploaded" && !f.isExisting);
    if (uploadedFiles.length === 0) {
      toast.error("Please upload at least one new file");
      return;
    }
    try {
      setIsGeneratingFlashcards(true);
      const response = await flashcardAPI.generate({
        fileIds: uploadedFileIds,
        title: topic || null,
        numCards: 15,
      });
      toast.success("Flashcards generated!");
      const setId = response?.data?._id || response?.data?.id || response?._id;
      navigate(setId ? `/flashcards/${setId}` : "/my-flashcards");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to generate flashcards");
    } finally {
      setIsGeneratingFlashcards(false);
    }
  };

  const getFileIcon = (type) => ({
    pdf: "bg-red-100 text-red-600",
    doc: "bg-blue-100 text-blue-600",
    docx: "bg-blue-100 text-blue-600",
    txt: "bg-cyan-100 text-cyan-600",
  }[type] || "bg-gray-100 text-gray-600");

  const totalSize = files.reduce((acc, f) => acc + parseFloat(f.size) || 0, 0).toFixed(1);
  const uploadingCount = files.filter((f) => f.status === "uploading").length;
  const errorCount = files.filter((f) => f.status === "error").length;

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-x-hidden">

        {/* Banner */}
        <div className="mb-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
              <Lightbulb className="w-7 h-7 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold mb-1">Upload Your Notes</h1>
              <p className="text-blue-100 text-sm sm:text-base">
                Turn your study materials into smart quizzes & flashcards in seconds.
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 lg:gap-8 w-full">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6 min-w-0 w-full">
            <UploadArea
              fileInputRef={fileInputRef}
              isDragging={isDragging}
              handleDragOver={handleDragOver}
              handleDragLeave={handleDragLeave}
              handleDrop={handleDrop}
              handleClick={handleClick}
              handleFileInput={handleFileInput}
            />

            <DetailsSection topic={topic} setTopic={setTopic} />

            {files.length > 0 && (
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm min-w-0 overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Files</h2>
                  <div className="flex items-center gap-3 text-sm shrink-0">
                    {uploadingCount > 0 && <span className="text-blue-600">{uploadingCount} uploading</span>}
                    {errorCount > 0 && (
                      <span className="flex items-center gap-1 text-red-600">
                        <AlertCircle className="w-4 h-4" />{errorCount} failed
                      </span>
                    )}
                    <span className="text-gray-500 text-xs">
                      {files.filter((f) => !f.isExisting).length}/{MAX_FILES} new
                    </span>
                  </div>
                </div>

                {/* Existing files */}
                {files.some((f) => f.isExisting) && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Previously Uploaded</p>
                    <div className="space-y-2">
                      {files.filter((f) => f.isExisting).map((file) => (
                        <div key={file.id} className="flex items-center gap-3 p-3 border border-gray-100 bg-gray-50 rounded-lg opacity-70 min-w-0 overflow-hidden">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${getFileIcon(file.type)}`}>
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0 overflow-hidden">
                            <h3 className="text-sm font-medium text-gray-700 truncate">{file.name}</h3>
                            <p className="text-xs text-gray-400">{file.size} · {file.uploadTime}</p>
                          </div>
                          <button onClick={() => handleFileRemove(file)} className="p-1.5 text-gray-300 hover:text-red-500 transition shrink-0" disabled={deletingFileId === file.id}>
                            {deletingFileId === file.id ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New files */}
                {files.some((f) => !f.isExisting) && (
                  <div>
                    {files.some((f) => f.isExisting) && (
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">New Files (for this quiz)</p>
                    )}
                    <div className="space-y-3">
                      {files.filter((f) => !f.isExisting).map((file) => (
                        <div key={file.id} className={`flex items-center gap-3 p-3 sm:p-4 border rounded-lg transition min-w-0 overflow-hidden ${file.status === "error" ? "border-red-300 bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 ${getFileIcon(file.type)}`}>
                            <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <div className="flex-1 min-w-0 overflow-hidden">
                            <h3 className="font-semibold text-gray-900 truncate text-sm sm:text-base">{file.name}</h3>
                            <div className="flex items-center gap-2 mt-1 min-w-0">
                              <p className="text-xs sm:text-sm text-gray-500 shrink-0">{file.size}</p>
                              {file.status === "uploading" && (
                                <>
                                  <div className="flex-1 min-w-0">
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                      <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${file.progress}%` }} />
                                    </div>
                                  </div>
                                  <span className="text-xs text-blue-600 shrink-0">{file.progress}%</span>
                                </>
                              )}
                              {file.status === "uploaded" && (
                                <span className="text-xs text-green-600 flex items-center gap-1 shrink-0">
                                  <CheckCircle className="w-3 h-3" />Uploaded
                                </span>
                              )}
                              {file.status === "error" && (
                                <span className="text-xs text-red-600 flex items-center gap-1 shrink-0">
                                  <AlertCircle className="w-3 h-3" />Failed
                                </span>
                              )}
                            </div>
                          </div>
                          <button onClick={() => handleFileRemove(file)} className="p-2 text-gray-400 hover:text-red-600 transition shrink-0 disabled:opacity-50" disabled={file.status === "uploading" || deletingFileId === file.id}>
                            {deletingFileId === file.id ? <RefreshCw className="w-5 h-5 animate-spin" /> : file.status === "uploading" ? <X className="w-5 h-5" /> : <Trash2 className="w-5 h-5" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1 space-y-4 sm:space-y-6 min-w-0 w-full">

            {/* Summary + Generate */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm min-w-0 overflow-hidden">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Summary</h2>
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
                  <span className={`font-semibold ${uploadingCount > 0 ? "text-orange-600" : "text-green-600"}`}>
                    {uploadingCount > 0 ? `${uploadingCount} Uploading` : "Ready"}
                  </span>
                </div>
              </div>

              <div className="space-y-3 mt-6">
                <VariantButton
                  className="w-full flex items-center justify-center gap-2"
                  onClick={handleGenerateQuiz}
                  disabled={uploadedFileIds.length === 0 || uploadingCount > 0 || isGenerating || isGeneratingFlashcards}
                >
                  <Lightbulb className="w-5 h-5 shrink-0" />
                  <span>{isGenerating ? "Generating Quiz..." : "Generate Quiz"}</span>
                </VariantButton>

                <button
                  onClick={handleGenerateFlashcards}
                  disabled={uploadedFileIds.length === 0 || uploadingCount > 0 || isGenerating || isGeneratingFlashcards}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-blue-200 text-blue-700 font-semibold bg-blue-50 hover:bg-blue-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>{isGeneratingFlashcards ? "Generating Flashcards..." : "Generate Flashcards Only"}</span>
                </button>
              </div>

              <p className="text-xs text-gray-500 text-center mt-2">
                {uploadedFileIds.length === 0 ? "Upload new files to generate" : uploadingCount > 0 ? "Wait for upload to complete" : `${uploadedFileIds.length} new file(s) ready`}
              </p>
            </div>

            {/* Motivational Quote */}
            <div className="min-w-0 w-full overflow-hidden">
              <MotivationalQuote variant="dashboard" />
            </div>

            {/* Quiz Settings */}
            <QuizSettings
              numQuestions={numQuestions}
              setNumQuestions={setNumQuestions}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              questionTypes={questionTypes}
              setQuestionTypes={setQuestionTypes}
              timeLimit={timeLimit}
              setTimeLimit={setTimeLimit}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

function getTimeAgo(date) {
  if (!date) return "Recently";
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return `${Math.floor(seconds / 604800)} weeks ago`;
}

export default UploadNotesPage;