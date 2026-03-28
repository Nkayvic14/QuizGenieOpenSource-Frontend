/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable no-unused-vars */
import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageCircle,
  X,
  Send,
  Users,
  Hash,
  ChevronDown,
  Loader,
  AlertCircle,
  Smile,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { io } from "socket.io-client";
import { BASE_URL } from "../../api/config";
import { useAuth } from "../../context/AuthContext";

let _socket = null;
const getSocket = () => {
  if (!_socket) {
    _socket = io(BASE_URL, {
      auth: { token: localStorage.getItem("token") },
      transports: ["websocket", "polling"],
      reconnection: true,
    });
  }
  return _socket;
};

const getInitials = (name = "") => {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : (parts[0]?.[0] || "?").toUpperCase();
};

const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-purple-500 to-violet-600",
  "from-cyan-500 to-sky-600",
];

const getAvatarColor = (userId = "") => {
  let hash = 0;
  for (let i = 0; i < userId.length; i++)
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const formatTime = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const formatDate = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
};

// ─── Message Bubble ──────────────────────────────────────────────────────────

const MessageBubble = ({ message, isOwn, showAvatar }) => {
  const color = getAvatarColor(message.userId);
  return (
    <div
      className={`flex gap-2.5 ${isOwn ? "flex-row-reverse" : "flex-row"} mb-1`}
    >
      {/* Avatar */}
      {showAvatar ? (
        <div
          className={`shrink-0 w-8 h-8 rounded-full bg-linear-to-br ${color} flex items-center justify-center text-white text-xs font-bold`}
        >
          {getInitials(message.senderName)}
        </div>
      ) : (
        <div className="w-8 shrink-0" />
      )}

      <div
        className={`max-w-[75%] ${isOwn ? "items-end" : "items-start"} flex flex-col`}
      >
        {showAvatar && !isOwn && (
          <span className="text-xs font-semibold text-gray-600 mb-1 ml-1">
            {message.senderName}
            {message.senderRole === "lecturer" && (
              <span className="ml-1.5 text-xs text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded-full">
                Lecturer
              </span>
            )}
          </span>
        )}
        <div
          className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isOwn
              ? "bg-blue-600 text-white rounded-tr-sm"
              : "bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100"
          }`}
        >
          {message.text}
        </div>
        <span
          className={`text-xs text-gray-400 mt-1 ${isOwn ? "mr-1" : "ml-1"}`}
        >
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
};

// ─── Date Divider ────────────────────────────────────────────────────────────

const DateDivider = ({ date }) => (
  <div className="flex items-center gap-3 my-4">
    <div className="flex-1 h-px bg-gray-100" />
    <span className="text-xs font-medium text-gray-400 shrink-0">
      {formatDate(date)}
    </span>
    <div className="flex-1 h-px bg-gray-100" />
  </div>
);

// ─── General Rooms Config ────────────────────────────────────────────────────

const GENERAL_ROOMS = [
  {
    id: "general",
    name: "General",
    description: "Open chat for everyone",
    icon: "💬",
  },
  {
    id: "mathematics",
    name: "Mathematics",
    description: "Math questions & discussions",
    icon: "📐",
  },
  {
    id: "sciences",
    name: "Sciences",
    description: "Physics, Chemistry, Biology",
    icon: "🔬",
  },
  {
    id: "languages",
    name: "Languages",
    description: "Literature, English, Languages",
    icon: "📚",
  },
  {
    id: "social-studies",
    name: "Social Studies",
    description: "History, Geography, Civics",
    icon: "🌍",
  },
  {
    id: "technology",
    name: "Technology",
    description: "Computer Science & IT",
    icon: "💻",
  },
  {
    id: "study-help",
    name: "Study Help",
    description: "Ask questions, get help",
    icon: "🙋",
  },
];

// ─── Main ChatRoom Component ─────────────────────────────────────────────────

/**
 * ChatRoom
 * @param {string} mode - "quiz" | "general" | "floating"
 * @param {string} quizId - required for "quiz" mode
 * @param {string} quizTitle - for display in "quiz" mode
 * @param {function} onClose - for floating/quiz mode
 */
const ChatRoom = ({
  mode = "floating",
  quizId,
  quizTitle,
  onClose,
  selectedRoomOverride,
}) => {
  const { user } = useAuth();
  const socket = getSocket();
  const [isConnected, setIsConnected] = useState(socket?.connected ?? false);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState(
    selectedRoomOverride || (mode === "quiz" ? `quiz:${quizId}` : "general"),
  );

  // Sync with external room selection (from ChatPage)
  useEffect(() => {
    if (selectedRoomOverride && selectedRoomOverride !== selectedRoom) {
      setSelectedRoom(selectedRoomOverride);
    }
  }, [selectedRoomOverride]);
  const [showRoomList, setShowRoomList] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isOpen, setIsOpen] = useState(mode === "floating" ? false : true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  const currentRoomInfo =
    mode === "quiz"
      ? { name: quizTitle || "Quiz Chat", icon: "📝" }
      : GENERAL_ROOMS.find((r) => r.id === selectedRoom) || GENERAL_ROOMS[0];

  // ── Scroll to bottom ────────────────────────────────────────────────────────
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  // ── Socket connection tracking ───────────────────────────────────────────
  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [socket]);

  // ── Socket setup ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket || !isConnected) return;

    const roomName =
      mode === "quiz" ? `quiz-chat:${quizId}` : `chat:${selectedRoom}`;

    console.log("[Chat] Switching to room:", roomName);

    // Join the room
    socket.emit("chat:join", { room: roomName });
    setIsLoading(true);
    setMessages([]);
    setError(null);

    // Request message history
    socket.emit("chat:history", { room: roomName });

    const handlers = {
      "chat:history": ({ messages: history, room: historyRoom }) => {
        console.log(
          "[Chat] Got history for room:",
          historyRoom,
          "| current room:",
          roomName,
          "| messages:",
          history?.length,
        );
        // Ignore history responses meant for a different room
        if (historyRoom && historyRoom !== roomName) {
          console.log("[Chat] Ignoring history for wrong room");
          return;
        }
        setMessages(history || []);
        setIsLoading(false);
        setTimeout(() => scrollToBottom(false), 50);
      },
      "chat:message": (msg) => {
        console.log(
          "[Chat] Got message for room:",
          msg.room,
          "| current room:",
          roomName,
        );
        // Only add if message belongs to the current room
        if (msg.room !== roomName) return;
        setMessages((prev) => [...prev, msg]);
        if (!isOpen || isMinimized) setUnreadCount((c) => c + 1);
        setTimeout(() => scrollToBottom(), 100);
      },
      "chat:typing": ({ userId, userName }) => {
        if (userId === user?._id) return;
        setTypingUsers((prev) => {
          if (prev.find((u) => u.userId === userId)) return prev;
          return [...prev, { userId, userName }];
        });
      },
      "chat:stop-typing": ({ userId }) => {
        setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
      },
      "chat:online-count": ({ count }) => setOnlineCount(count),
      "chat:error": ({ message }) => {
        setError(message);
        setIsLoading(false);
      },
    };

    Object.entries(handlers).forEach(([event, handler]) =>
      socket.on(event, handler),
    );

    // Online count
    socket.emit("chat:online", { room: roomName });

    return () => {
      console.log("[Chat] Leaving room:", roomName);
      socket.emit("chat:leave", { room: roomName });
      Object.entries(handlers).forEach(([event, handler]) =>
        socket.off(event, handler),
      );
    };
  }, [socket, isConnected, selectedRoom, quizId, mode]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      setUnreadCount(0);
      setTimeout(() => scrollToBottom(false), 100);
    }
  }, [isOpen, isMinimized]);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text || !socket || !isConnected) return;

    const roomName =
      mode === "quiz" ? `quiz-chat:${quizId}` : `chat:${selectedRoom}`;

    const msg = {
      room: roomName,
      text,
      userId: user?._id,
      senderName: user?.firstName
        ? `${user.firstName} ${user.lastName || ""}`.trim()
        : user?.name || user?.email || "Anonymous",
      senderRole: user?.role || "student",
      createdAt: new Date().toISOString(),
      tempId: Date.now(),
    };

    socket.emit("chat:message", msg);
    setInputText("");
    inputRef.current?.focus();
    setTimeout(() => scrollToBottom(), 50);

    // Stop typing
    socket.emit("chat:stop-typing", { room: roomName, userId: user?._id });
    clearTimeout(typingTimeoutRef.current);
  };

  // ── Typing indicator ─────────────────────────────────────────────────────────
  const handleTyping = (e) => {
    setInputText(e.target.value);
    if (!socket || !isConnected) return;
    const roomName =
      mode === "quiz" ? `quiz-chat:${quizId}` : `chat:${selectedRoom}`;
    socket.emit("chat:typing", {
      room: roomName,
      userId: user?._id,
      userName: user?.firstName || "Someone",
    });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("chat:stop-typing", { room: roomName, userId: user?._id });
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const groupedMessages = messages.reduce((acc, msg, i) => {
    const msgDate = formatDate(msg.createdAt);
    const prevMsg = messages[i - 1];
    const prevDate = prevMsg ? formatDate(prevMsg.createdAt) : null;
    const showDateDivider = msgDate !== prevDate;
    const isOwn = msg.userId === user?._id;
    const prevMsgOwn = prevMsg ? prevMsg.userId === user?._id : false;
    const showAvatar =
      !isOwn && (prevMsg?.userId !== msg.userId || showDateDivider);

    acc.push({ msg, isOwn, showAvatar, showDateDivider, date: msg.createdAt });
    return acc;
  }, []);

  if (mode === "floating" && !isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
    );
  }

  // ─── Chat window ─────────────────────────────────────────────────────────────
  const isFloating = mode === "floating";

  return (
    <div
      className={`
        ${isFloating ? "fixed bottom-6 right-6 z-50 shadow-2xl" : "relative shadow-md"}
        bg-white rounded-2xl overflow-hidden border border-gray-200 flex flex-col
        transition-all duration-300
        ${
          isFloating
            ? isMinimized
              ? "w-72 h-14"
              : "w-80 sm:w-96 h-130 max-h-[80vh]"
            : "w-full h-full min-h-120"
        }
      `}
    >
      {/* ── Header ── */}
      <div className="bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg shrink-0">{currentRoomInfo.icon}</span>
          <div className="min-w-0">
            <p className="text-white font-semibold text-sm truncate leading-tight">
              {mode === "quiz"
                ? `Quiz: ${currentRoomInfo.name}`
                : currentRoomInfo.name}
            </p>
            {!isMinimized && (
              <p className="text-blue-200 text-xs">
                {isConnected ? (
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                    {onlineCount > 0 ? `${onlineCount} online` : "Live"}
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full inline-block" />
                    Reconnecting...
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {mode === "general" && !isMinimized && (
            <button
              onClick={() => setShowRoomList(!showRoomList)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
              title="Browse rooms"
            >
              <Hash className="w-4 h-4" />
            </button>
          )}
          {isFloating && (
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
            >
              {isMinimized ? (
                <Maximize2 className="w-4 h-4" />
              ) : (
                <Minimize2 className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            onClick={() => (isFloating ? setIsOpen(false) : onClose?.())}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isMinimized ? null : (
        <>
          {/* ── Room List Dropdown ── */}
          {showRoomList && mode === "general" && (
            <div className="absolute top-14 left-0 right-0 z-20 bg-white border-b border-gray-200 shadow-lg max-h-64 overflow-y-auto">
              {GENERAL_ROOMS.map((room) => (
                <button
                  key={room.id}
                  onClick={() => {
                    setSelectedRoom(room.id);
                    setShowRoomList(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left ${
                    selectedRoom === room.id ? "bg-blue-50" : ""
                  }`}
                >
                  <span className="text-lg">{room.icon}</span>
                  <div>
                    <p
                      className={`text-sm font-medium ${selectedRoom === room.id ? "text-blue-600" : "text-gray-800"}`}
                    >
                      {room.name}
                    </p>
                    <p className="text-xs text-gray-500">{room.description}</p>
                  </div>
                  {selectedRoom === room.id && (
                    <span className="ml-auto w-2 h-2 bg-blue-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* ── Messages Area ── */}
          <div className="flex-1 overflow-y-auto px-4 py-3 bg-gray-50 space-y-0.5">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader className="w-6 h-6 text-blue-500 animate-spin" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <AlertCircle className="w-8 h-8 text-red-400" />
                <p className="text-sm text-gray-600">{error}</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8 gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    No messages yet
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Be the first to say something! 👋
                  </p>
                </div>
              </div>
            ) : (
              <>
                {groupedMessages.map(
                  ({ msg, isOwn, showAvatar, showDateDivider, date }, i) => (
                    <div key={msg.id || msg.tempId || i}>
                      {showDateDivider && <DateDivider date={date} />}
                      <MessageBubble
                        message={msg}
                        isOwn={isOwn}
                        showAvatar={showAvatar}
                      />
                    </div>
                  ),
                )}

                {/* Typing indicator */}
                {typingUsers.length > 0 && (
                  <div className="flex gap-2.5 items-center mt-2">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-xs">✍️</span>
                    </div>
                    <div className="bg-white px-3.5 py-2.5 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100">
                      <div className="flex gap-1 items-center">
                        <span
                          className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {typingUsers.map((u) => u.userName).join(", ")} typing...
                    </span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* ── Input Area ── */}
          <div className="px-3 py-3 bg-white border-t border-gray-100 shrink-0">
            {!isConnected && (
              <p className="text-xs text-amber-600 mb-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Reconnecting to chat...
              </p>
            )}
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                value={inputText}
                onChange={handleTyping}
                onKeyDown={handleKeyDown}
                placeholder={
                  isConnected
                    ? "Type a message..."
                    : "Waiting for connection..."
                }
                disabled={!isConnected}
                rows={1}
                className="flex-1 resize-none text-sm border border-gray-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed bg-gray-50 max-h-24 leading-relaxed"
                style={{ minHeight: "40px" }}
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || !isConnected}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1.5 ml-1">
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatRoom;
