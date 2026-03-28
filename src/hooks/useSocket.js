/* eslint-disable no-unused-vars */
import { useEffect, useState, useCallback, useRef } from "react";
import { io } from "socket.io-client";
import { BASE_URL } from "../api/config";

/**
 * Socket.io Real-time Communication Hook
 * Provides WebSocket connections for live updates
 */

let socket = null;

// Initialize socket connection
const getSocket = (token) => {
  if (!socket) {
    socket = io(BASE_URL, {
      auth: {
        token: token || localStorage.getItem("token"),
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("❌ Socket disconnected:", reason);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });
  }
  return socket;
};

/**
 * Hook for quiz generation progress tracking
 * @param {string} quizId - Quiz ID to track
 */
export const useQuizGenerationProgress = (quizId) => {
  const [progress, setProgress] = useState({
    step: 0,
    percentage: 0,
    message: "",
    status: "pending",
    topics: [],
    questions: [],
    error: null,
  });
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!quizId) return;

    const token = localStorage.getItem("token");
    const socketInstance = getSocket(token);

    socketInstance.onAny((eventName, ...args) => {
      console.log(`📡 WebSocket Event: ${eventName}`, args);
    });

    const handleConnect = () => {
      setIsConnected(true);
      socketInstance.emit("join:quiz", quizId);
      console.log("✅ Joined quiz room:", quizId);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    // MATCH BACKEND EVENT NAMES - Your logs show these
    const handleQuizProgress = (data) => {
      console.log("📊 Quiz progress event:", data);
      if (data.quizId === quizId) {
        setProgress((prev) => ({
          ...prev,
          step: data.step || data.currentStep || 0,
          percentage: data.progress || data.percentage || 0,
          message: data.message || data.status || "",
          status: data.status || "generating",
          topics: data.topics || prev.topics,
          questions: data.questions || prev.questions,
          error: null,
        }));
      }
    };

    const handleQuizGenerated = (data) => {
      console.log("🎉 Quiz generated event:", data);
      if (data.quizId === quizId) {
        setProgress({
          step: 4,
          percentage: 100,
          message: "Quiz generation complete!",
          status: "completed",
          topics: data.topics || [],
          questions: data.questions || [],
          error: null,
        });
      }
    };

    // Listen to specific events from backend
    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);

    // Add these event listeners - match what your backend sends
    socketInstance.on("quiz:progress", handleQuizProgress);
    socketInstance.on("quiz:generated", handleQuizGenerated);
    socketInstance.on("quiz:complete", handleQuizGenerated);
    socketInstance.on("generation:complete", handleQuizGenerated);

    // Also listen for generic events
    socketInstance.on("progress", handleQuizProgress);
    socketInstance.on("complete", handleQuizGenerated);

    if (socketInstance.connected) {
      handleConnect();
    }

    return () => {
      socketInstance.off("connect", handleConnect);
      socketInstance.off("disconnect", handleDisconnect);
      socketInstance.off("quiz:progress", handleQuizProgress);
      socketInstance.off("quiz:generated", handleQuizGenerated);
      socketInstance.off("quiz:complete", handleQuizGenerated);
      socketInstance.off("generation:complete", handleQuizGenerated);
      socketInstance.off("progress", handleQuizProgress);
      socketInstance.off("complete", handleQuizGenerated);
      socketInstance.emit("leave:quiz", quizId);
    };
  }, [quizId]);

  return { progress, isConnected };
};

/**
 * Hook for quiz attempt real-time updates
 * @param {string} attemptId - Attempt ID to track
 */
export const useQuizAttemptUpdates = (attemptId) => {
  const [updates, setUpdates] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!attemptId) return;

    const token = localStorage.getItem("token");
    const socketInstance = getSocket(token);

    const handleConnect = () => {
      setIsConnected(true);
      socketInstance.emit("join:attempt", attemptId);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleAttemptProgress = (data) => {
      if (data.attemptId === attemptId) {
        setUpdates(data);
      }
    };

    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);
    socketInstance.on("attempt:progress", handleAttemptProgress);

    if (socketInstance.connected) {
      handleConnect();
    }

    return () => {
      socketInstance.off("connect", handleConnect);
      socketInstance.off("disconnect", handleDisconnect);
      socketInstance.off("attempt:progress", handleAttemptProgress);
      socketInstance.emit("leave:attempt", attemptId);
    };
  }, [attemptId]);

  return { updates, isConnected };
};

/**
 * Hook for receiving notifications
 */
export const useNotifications = (userId) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const token = localStorage.getItem("token");
    const socketInstance = getSocket(token);

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    };

    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);
    socketInstance.on("notification", handleNotification);

    if (socketInstance.connected) {
      handleConnect();
    }

    return () => {
      socketInstance.off("connect", handleConnect);
      socketInstance.off("disconnect", handleDisconnect);
      socketInstance.off("notification", handleNotification);
    };
  }, [userId]);

  const markAsRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  return { notifications, unreadCount, isConnected, markAsRead, clearAll };
};

/**
 * Hook for live quiz session (for instructor monitoring)
 */
export const useLiveQuizSession = (quizId) => {
  const [participants, setParticipants] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!quizId) return;

    const token = localStorage.getItem("token");
    const socketInstance = getSocket(token);

    const handleConnect = () => {
      setIsConnected(true);
      socketInstance.emit("join:quiz", quizId);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleParticipantJoined = (data) => {
      if (data.quizId === quizId) {
        setParticipants((prev) => [...prev, data.participant]);
      }
    };

    const handleParticipantLeft = (data) => {
      if (data.quizId === quizId) {
        setParticipants((prev) =>
          prev.filter((p) => p.userId !== data.participantId),
        );
      }
    };

    const handleParticipantProgress = (data) => {
      if (data.quizId === quizId) {
        setParticipants((prev) =>
          prev.map((p) =>
            p.userId === data.userId ? { ...p, ...data.progress } : p,
          ),
        );
      }
    };

    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);
    socketInstance.on("participant:joined", handleParticipantJoined);
    socketInstance.on("participant:left", handleParticipantLeft);
    socketInstance.on("participant:progress", handleParticipantProgress);

    if (socketInstance.connected) {
      handleConnect();
    }

    return () => {
      socketInstance.off("connect", handleConnect);
      socketInstance.off("disconnect", handleDisconnect);
      socketInstance.off("participant:joined", handleParticipantJoined);
      socketInstance.off("participant:left", handleParticipantLeft);
      socketInstance.off("participant:progress", handleParticipantProgress);
      socketInstance.emit("leave:quiz", quizId);
    };
  }, [quizId]);

  return { participants, isConnected };
};

/**
 * Disconnect socket (for cleanup)
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default {
  useQuizGenerationProgress,
  useQuizAttemptUpdates,
  useNotifications,
  useLiveQuizSession,
  disconnectSocket,
};
