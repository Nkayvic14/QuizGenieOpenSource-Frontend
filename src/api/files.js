/* eslint-disable no-unused-vars */
/* eslint-disable no-useless-catch */
import api from "./config";

export const fileAPI = {
  // Upload files
  upload: async (formData, onProgress) => {
    try {
      // Add subject and course if needed
      if (!formData.has("subject")) {
        formData.append("subject", "General");
      }
      if (!formData.has("course")) {
        formData.append("course", "General Course");
      }

      const response = await api.post("/api/files/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            onProgress({
              loaded: progressEvent.loaded,
              total: progressEvent.total,
              percentage: percentCompleted,
            });
          }
        },
        timeout: 120000, // 2 minutes for large files
      });

      console.log("File upload response:", response.data);

      // Handle different response structures
      if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        return { files: response.data.data };
      } else if (response.data && response.data.files) {
        return response.data;
      } else if (response.data && Array.isArray(response.data)) {
        return { files: response.data };
      } else {
        return { files: [response.data] };
      }
    } catch (error) {
      console.error(
        "File upload error:",
        error.response?.data || error.message,
      );

      // Provide better error messages
      if (error.response?.status === 413) {
        throw new Error("File too large. Maximum size is 50MB");
      } else if (error.response?.status === 400) {
        throw new Error("Invalid file type or format");
      } else if (error.response?.status === 500) {
        throw new Error("Server error. Please try again later");
      }

      throw error;
    }
  },

  // Get all user files
  getMyFiles: async (params = {}) => {
    try {
      const response = await api.get("/api/files", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get files by IDs
  getFilesByIds: async (fileIds) => {
    try {
      // Send as query parameter instead of POST body
      const response = await api.get("/api/files/batch", {
        params: { ids: fileIds.join(",") },
      });
      return response.data;
    } catch (error) {
      // Fallback: fetch files individually
      console.warn("Batch fetch failed, trying individual requests...");

      const files = [];
      for (const fileId of fileIds) {
        try {
          const fileResponse = await api.get(`/api/files/${fileId}`);
          if (fileResponse.data) {
            files.push(fileResponse.data);
          }
        } catch (fileError) {
          console.error(`Error fetching file ${fileId}:`, fileError);
        }
      }

      return { files };
    }
  },

  // Get file by ID
  getFile: async (fileId) => {
    try {
      const response = await api.get(`/api/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get file text content
  getFileText: async (fileId) => {
    try {
      const response = await api.get(`/api/files/${fileId}/extract`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete file
  deleteFile: async (fileId) => {
    try {
      const response = await api.delete(`/api/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get storage stats
  getStorageStats: async () => {
    try {
      const response = await api.get("/api/files/stats/storage");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Process file for quiz generation (trigger text extraction)
  processFile: async (fileId) => {
    try {
      const response = await api.post(`/api/files/${fileId}/process`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Download file
  downloadFile: async (fileId) => {
    try {
      const response = await api.get(`/api/files/${fileId}/download`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get file URL (for preview)
  getFileUrl: (fileId) => {
    const token = localStorage.getItem("token");
    return `${api.defaults.baseURL}/api/files/${fileId}/preview?token=${token}`;
  },

  // Validate file before upload
  validateFile: (file) => {
    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!validTypes.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Only PDF, DOC, DOCX, and TXT are allowed.`,
      };
    }

    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File too large. Maximum size is 50MB.`,
      };
    }

    return { valid: true };
  },

  // Format file size for display
  formatFileSize: (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  },

  // Get file type icon class
  getFileTypeIcon: (fileType) => {
    const icons = {
      pdf: { bg: "bg-red-100", text: "text-red-600" },
      doc: { bg: "bg-blue-100", text: "text-blue-600" },
      docx: { bg: "bg-blue-100", text: "text-blue-600" },
      txt: { bg: "bg-cyan-100", text: "text-cyan-600" },
    };
    return (
      icons[fileType?.toLowerCase()] || {
        bg: "bg-gray-100",
        text: "text-gray-600",
      }
    );
  },
};

export default fileAPI;
