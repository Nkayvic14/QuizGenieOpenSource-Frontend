import toast from "react-hot-toast";

/**
 * Centralized Error Handler
 * Handles all API errors with user-friendly messages
 */

class ErrorHandler {
  constructor() {
    this.errorMessages = {
      // Network errors
      ERR_NETWORK: "Network error. Please check your internet connection.",
      ERR_CONNECTION_REFUSED: "Unable to connect to server. Please try again.",
      ECONNABORTED: "Request timeout. Please try again.",

      // Authentication errors
      UNAUTHORIZED: "Authentication required. Please log in.",
      TOKEN_EXPIRED: "Your session has expired. Please log in again.",
      INVALID_TOKEN: "Invalid authentication. Please log in again.",
      INVALID_CREDENTIALS: "Invalid email or password.",
      EMAIL_EXISTS: "Email already registered. Please use a different email.",

      // Authorization errors
      FORBIDDEN: "You don't have permission to perform this action.",
      INSUFFICIENT_PERMISSIONS: "Insufficient permissions.",

      // Validation errors
      VALIDATION_ERROR: "Please check your input and try again.",
      INVALID_INPUT: "Invalid input provided.",
      MISSING_REQUIRED_FIELD: "Please fill in all required fields.",

      // File errors
      FILE_TOO_LARGE: "File size exceeds limit. Maximum size is 50MB.",
      INVALID_FILE_TYPE:
        "Invalid file type. Only PDF, DOC, DOCX, and TXT are allowed.",
      FILE_NOT_FOUND: "File not found.",
      FILE_UPLOAD_FAILED: "File upload failed. Please try again.",

      // Quiz errors
      QUIZ_NOT_FOUND: "Quiz not found.",
      QUIZ_ALREADY_PUBLISHED: "Quiz is already published.",
      QUIZ_GENERATION_FAILED: "Quiz generation failed. Please try again.",
      INVALID_ACCESS_CODE: "Invalid access code. Please check and try again.",
      ACCESS_CODE_REQUIRED: "This quiz requires an access code.",

      // Attempt errors
      ATTEMPT_NOT_FOUND: "Quiz attempt not found.",
      ATTEMPT_ALREADY_SUBMITTED: "This quiz has already been submitted.",
      MAX_ATTEMPTS_REACHED: "Maximum attempts reached for this quiz.",
      QUESTION_NOT_FOUND: "Question not found.",
      INVALID_ANSWER: "Invalid answer provided.",

      // Rate limit errors
      TOO_MANY_REQUESTS: "Too many requests. Please try again later.",
      RATE_LIMIT_EXCEEDED:
        "Rate limit exceeded. Please wait before trying again.",

      // Server errors
      INTERNAL_SERVER_ERROR: "Server error. Please try again later.",
      SERVICE_UNAVAILABLE: "Service temporarily unavailable. Please try again.",
      DATABASE_ERROR: "Database error. Please try again.",

      // AI Service errors
      AI_SERVICE_ERROR: "AI service error. Please try again.",
      TEXT_ANALYSIS_FAILED: "Text analysis failed. Please try again.",
      QUESTION_GENERATION_FAILED:
        "Question generation failed. Please try again.",
    };
  }

  /**
   * Extract error message from various error formats
   */
  extractErrorMessage(error) {
    // Axios error with response
    if (error.response) {
      const { data, status } = error.response;

      // Handle specific status codes
      if (status === 401) {
        return this.errorMessages.UNAUTHORIZED;
      }
      if (status === 403) {
        return this.errorMessages.FORBIDDEN;
      }
      if (status === 404) {
        return "Resource not found.";
      }
      if (status === 429) {
        return this.errorMessages.TOO_MANY_REQUESTS;
      }
      if (status === 500) {
        return this.errorMessages.INTERNAL_SERVER_ERROR;
      }
      if (status === 503) {
        return this.errorMessages.SERVICE_UNAVAILABLE;
      }

      // Extract message from response
      if (data) {
        if (typeof data === "string") return data;
        if (data.message) return data.message;
        if (data.error) return data.error;
        if (data.errors) {
          // Handle validation errors array
          if (Array.isArray(data.errors)) {
            return data.errors.map((e) => e.message || e.msg).join(", ");
          }
          // Handle validation errors object
          if (typeof data.errors === "object") {
            return Object.values(data.errors)
              .map((e) => e.message || e)
              .join(", ");
          }
        }
      }
    }

    // Axios error without response (network error)
    if (error.request) {
      if (error.code === "ERR_NETWORK") {
        return this.errorMessages.ERR_NETWORK;
      }
      if (error.code === "ECONNREFUSED") {
        return this.errorMessages.ERR_CONNECTION_REFUSED;
      }
      if (error.code === "ECONNABORTED") {
        return this.errorMessages.ECONNABORTED;
      }
      return "Network error. Please check your connection.";
    }

    // Standard Error object
    if (error.message) {
      // Check for known error messages
      const upperMessage = error.message.toUpperCase();
      for (const [key, value] of Object.entries(this.errorMessages)) {
        if (upperMessage.includes(key)) {
          return value;
        }
      }
      return error.message;
    }

    // String error
    if (typeof error === "string") {
      return error;
    }

    // Default fallback
    return "An unexpected error occurred. Please try again.";
  }

  /**
   * Handle error with toast notification
   * @param {Error} error - Error object
   * @param {string} context - Context for logging (e.g., 'Login', 'Upload File')
   * @param {Object} options - Toast options
   */
  handle(error, context = "", options = {}) {
    const message = this.extractErrorMessage(error);

    // Log for debugging
    console.error(
      `[${context || "Error"}]:`,
      error.response?.data || error.message || error,
    );

    // Show toast notification
    toast.error(message, {
      duration: options.duration || 4000,
      ...options,
    });

    return message;
  }

  /**
   * Handle success with toast notification
   * @param {string} message - Success message
   * @param {Object} options - Toast options
   */
  success(message, options = {}) {
    toast.success(message, {
      duration: options.duration || 3000,
      ...options,
    });
  }

  /**
   * Handle info with toast notification
   * @param {string} message - Info message
   * @param {Object} options - Toast options
   */
  info(message, options = {}) {
    toast(message, {
      duration: options.duration || 3000,
      icon: "ℹ️",
      ...options,
    });
  }

  /**
   * Handle warning with toast notification
   * @param {string} message - Warning message
   * @param {Object} options - Toast options
   */
  warning(message, options = {}) {
    toast(message, {
      duration: options.duration || 3000,
      icon: "⚠️",
      style: {
        background: "#F59E0B",
        color: "#fff",
      },
      ...options,
    });
  }

  /**
   * Handle loading state with toast
   * @param {Promise} promise - Promise to track
   * @param {Object} messages - Loading, success, and error messages
   */
  async promise(promise, messages) {
    return toast.promise(promise, {
      loading: messages.loading || "Loading...",
      success: messages.success || "Success!",
      error: (err) => {
        const message = this.extractErrorMessage(err);
        return messages.error || message;
      },
    });
  }

  /**
   * Check if error is authentication related
   */
  isAuthError(error) {
    if (!error.response) return false;
    const { status, data } = error.response;

    return (
      status === 401 ||
      data?.message?.includes("token") ||
      data?.message?.includes("auth") ||
      data?.message?.includes("unauthorized")
    );
  }

  /**
   * Check if error is network related
   */
  isNetworkError(error) {
    return (
      !error.response ||
      error.code === "ERR_NETWORK" ||
      error.code === "ECONNREFUSED" ||
      error.code === "ECONNABORTED"
    );
  }

  /**
   * Check if error is validation related
   */
  isValidationError(error) {
    if (!error.response) return false;
    const { status, data } = error.response;

    return status === 400 || data?.errors;
  }

  /**
   * Format validation errors for form display
   */
  formatValidationErrors(error) {
    if (!this.isValidationError(error)) return {};

    const data = error.response.data;
    const errors = {};

    if (data.errors) {
      if (Array.isArray(data.errors)) {
        // Handle array format: [{field: 'email', message: 'Invalid'}]
        data.errors.forEach((err) => {
          if (err.field || err.param) {
            errors[err.field || err.param] = err.message || err.msg;
          }
        });
      } else if (typeof data.errors === "object") {
        // Handle object format: {email: {message: 'Invalid'}}
        Object.entries(data.errors).forEach(([field, error]) => {
          errors[field] = typeof error === "object" ? error.message : error;
        });
      }
    }

    return errors;
  }
}

// Create singleton instance
const errorHandler = new ErrorHandler();

export default errorHandler;

// Export helper functions
export const handleError = (error, context, options) =>
  errorHandler.handle(error, context, options);
export const showSuccess = (message, options) =>
  errorHandler.success(message, options);
export const showInfo = (message, options) =>
  errorHandler.info(message, options);
export const showWarning = (message, options) =>
  errorHandler.warning(message, options);
export const handlePromise = (promise, messages) =>
  errorHandler.promise(promise, messages);
