/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import Header from "../ui/Header";
import ChatRoom from "../chat/ChatRoom";
import {
  Hash,
  MessageCircle,
  Sparkles,
  Lock,
  Plus,
  X,
  Eye,
  EyeOff,
  ChevronLeft,
  Settings,
  Users,
  Shield,
  UserX,
  Check,
  Clock,
  AlertCircle,
  Loader,
  Globe,
  Key,
  UserCheck,
  CheckCircle,
} from "lucide-react";
import api, { BASE_URL } from "../../api/config";
import { io } from "socket.io-client";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

// ─── Public rooms (static, no backend needed) ──────────────────────────────
const PUBLIC_ROOMS = [
  {
    id: "general",
    name: "General",
    description: "Open chat for everyone",
    icon: "💬",
    isPublic: true,
  },
  {
    id: "mathematics",
    name: "Mathematics",
    description: "Math questions & discussions",
    icon: "📐",
    isPublic: true,
  },
  {
    id: "sciences",
    name: "Sciences",
    description: "Physics, Chemistry, Biology",
    icon: "🔬",
    isPublic: true,
  },
  {
    id: "languages",
    name: "Languages",
    description: "Literature, English, Languages",
    icon: "📚",
    isPublic: true,
  },
  {
    id: "social-studies",
    name: "Social Studies",
    description: "History, Geography, Civics",
    icon: "🌍",
    isPublic: true,
  },
  {
    id: "technology",
    name: "Technology",
    description: "Computer Science & IT",
    icon: "💻",
    isPublic: true,
  },
  {
    id: "study-help",
    name: "Study Help",
    description: "Ask questions, get help",
    icon: "🙋",
    isPublic: true,
  },
];

// ─── Access type config ────────────────────────────────────────────────────
const ACCESS_TYPES = [
  {
    id: "code",
    label: "Access Code",
    icon: Key,
    desc: "Anyone with the code can join instantly",
  },
  {
    id: "approval",
    label: "Admin Approval",
    icon: UserCheck,
    desc: "Members must be approved before joining",
  },
  {
    id: "open",
    label: "Open",
    icon: Globe,
    desc: "Anyone can join without a code",
  },
];

// ─── Create Room Modal ──────────────────────────────────────────────────────
const CreateRoomModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [accessType, setAccessType] = useState("code");
  const [accessCode, setAccessCode] = useState("");
  const [maxMembers, setMaxMembers] = useState(50);
  const [showCode, setShowCode] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    if (accessType === "code" && !accessCode.trim()) {
      toast.error("Please set an access code");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/chat/rooms", {
        name,
        description,
        accessType,
        accessCode,
        maxMembers,
      });
      toast.success("Room created!");
      onCreate(res.data.data);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-purple-100 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5 text-purple-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">
                Create Private Room
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Room Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Study Group A"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this room for?"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Access Type *
              </label>
              <div className="space-y-2">
                {ACCESS_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setAccessType(type.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition ${
                      accessType === type.id
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${accessType === type.id ? "bg-purple-100" : "bg-gray-100"}`}
                    >
                      <type.icon
                        className={`w-4 h-4 ${accessType === type.id ? "text-purple-600" : "text-gray-500"}`}
                      />
                    </div>
                    <div>
                      <p
                        className={`text-sm font-semibold ${accessType === type.id ? "text-purple-700" : "text-gray-800"}`}
                      >
                        {type.label}
                      </p>
                      <p className="text-xs text-gray-500">{type.desc}</p>
                    </div>
                    {accessType === type.id && (
                      <Check className="w-4 h-4 text-purple-600 ml-auto shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {accessType === "code" && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Access Code *
                </label>
                <div className="relative">
                  <input
                    type={showCode ? "text" : "password"}
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="Set a join code"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCode(!showCode)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showCode ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Share this with people you want to invite
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Max Members{" "}
                <span className="text-gray-400 font-normal">(2–500)</span>
              </label>
              <input
                type="number"
                min={2}
                max={500}
                value={maxMembers}
                onChange={(e) => setMaxMembers(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !name.trim()}
              className="flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader className="w-4 h-4 animate-spin" />}
              Create Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Join Room Modal ────────────────────────────────────────────────────────
const JoinRoomModal = ({ onClose, onJoined }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(null);
  const [accessCodes, setAccessCodes] = useState({});
  const [showCodes, setShowCodes] = useState({});
  const [error, setError] = useState({});

  useEffect(() => {
    // Fetch rooms user hasn't joined yet that are private
    api
      .get("/api/chat/rooms/discoverable")
      .then((res) => {
        setRooms(res.data.data || []);
      })
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  const handleJoin = async (room) => {
    setJoining(room._id);
    setError((e) => ({ ...e, [room._id]: "" }));
    try {
      const res = await api.post(`/api/chat/rooms/${room._id}/join`, {
        accessCode: accessCodes[room._id] || "",
      });
      if (res.data.pending) {
        toast.success("Join request sent! Waiting for admin approval.");
      } else {
        toast.success(`Joined ${room.name}!`);
        onJoined(res.data.data);
        onClose();
      }
    } catch (err) {
      setError((e) => ({
        ...e,
        [room._id]: err?.response?.data?.message || "Failed to join",
      }));
    } finally {
      setJoining(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Join a Room</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader className="w-6 h-6 text-blue-500 animate-spin" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500 text-sm">
                No rooms available to join
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Ask someone to share a room name with you
              </p>
            </div>
          ) : (
            rooms.map((room) => (
              <div
                key={room._id}
                className="border border-gray-200 rounded-xl p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{room.icon || "🔒"}</span>
                      <p className="font-semibold text-gray-800 text-sm">
                        {room.name}
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          room.accessType === "approval"
                            ? "bg-amber-100 text-amber-700"
                            : room.accessType === "open"
                              ? "bg-green-100 text-green-700"
                              : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {room.accessType === "approval"
                          ? "Approval"
                          : room.accessType === "open"
                            ? "Open"
                            : "Code"}
                      </span>
                    </div>
                    {room.description && (
                      <p className="text-xs text-gray-500 mt-0.5 ml-7">
                        {room.description}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1 ml-7">
                      {room.memberCount || room.members?.length || 0} members
                    </p>
                  </div>
                </div>

                {room.accessType === "code" && (
                  <div className="relative mb-3">
                    <input
                      type={showCodes[room._id] ? "text" : "password"}
                      value={accessCodes[room._id] || ""}
                      onChange={(e) =>
                        setAccessCodes((c) => ({
                          ...c,
                          [room._id]: e.target.value,
                        }))
                      }
                      placeholder="Enter access code"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCodes((s) => ({
                          ...s,
                          [room._id]: !s[room._id],
                        }))
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showCodes[room._id] ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {error[room._id] && (
                  <p className="text-xs text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg mb-2">
                    {error[room._id]}
                  </p>
                )}

                <button
                  onClick={() => handleJoin(room)}
                  disabled={
                    joining === room._id ||
                    (room.accessType === "code" &&
                      !accessCodes[room._id]?.trim())
                  }
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {joining === room._id ? (
                    <Loader className="w-4 h-4 animate-spin" />
                  ) : null}
                  {room.accessType === "approval"
                    ? "Request to Join"
                    : "Join Room"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Room Settings Panel ────────────────────────────────────────────────────
const RoomSettingsPanel = ({
  room,
  currentUserId,
  onClose,
  onUpdate,
  onKick,
  onLeave,
}) => {
  const isAdmin = room.members?.some(
    (m) => (m.user?._id || m.user) === currentUserId && m.role === "admin",
  );

  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [handling, setHandling] = useState(null);
  const [activeTab, setActiveTab] = useState(
    isAdmin && room.joinRequests?.some((r) => r.status === "pending")
      ? "requests"
      : "members",
  );

  useEffect(() => {
    if (isAdmin && room._id) {
      setLoadingRequests(true);
      api
        .get(`/api/chat/rooms/${room._id}/requests`)
        .then((res) => setRequests(res.data.data || []))
        .catch(() => {})
        .finally(() => setLoadingRequests(false));
    }
  }, [room._id, isAdmin]);

  const handleRequest = async (userId, action) => {
    setHandling(userId);
    try {
      await api.patch(`/api/chat/rooms/${room._id}/requests/${userId}`, {
        action,
      });
      setRequests((r) => r.filter((req) => req.user._id !== userId));
      toast.success(`Request ${action}d`);
    } catch {
      toast.error("Failed to handle request");
    } finally {
      setHandling(null);
    }
  };

  const handleKick = async (userId, userName) => {
    if (!confirm(`Remove ${userName} from the room?`)) return;
    onKick(room._id, userId);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md max-h-[85vh] flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <Settings className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">{room.name}</h3>
                <p className="text-xs text-gray-500">
                  {room.members?.length || 0} members
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-3 bg-gray-100 p-1 rounded-xl">
            {[
              { id: "members", label: "Members", icon: Users },
              ...(isAdmin
                ? [
                    {
                      id: "requests",
                      label: `Requests${requests.length > 0 ? ` (${requests.length})` : ""}`,
                      icon: Clock,
                    },
                  ]
                : []),
              ...(isAdmin
                ? [{ id: "settings", label: "Settings", icon: Settings }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Members Tab */}
          {activeTab === "members" && (
            <div className="space-y-2">
              {room.members?.map((member) => {
                const userId = member.user?._id || member.user;
                const name = member.user?.firstName
                  ? `${member.user.firstName} ${member.user.lastName || ""}`
                  : "Member";
                const isMe = userId === currentUserId;
                return (
                  <div
                    key={userId}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {name}{" "}
                        {isMe && <span className="text-gray-400">(you)</span>}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {member.role}
                      </p>
                    </div>
                    {member.role === "admin" && (
                      <Shield className="w-4 h-4 text-blue-500 shrink-0" />
                    )}
                    {isAdmin && !isMe && member.role !== "admin" && (
                      <button
                        onClick={() => handleKick(userId, name)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Requests Tab */}
          {activeTab === "requests" && isAdmin && (
            <div className="space-y-3">
              {loadingRequests ? (
                <div className="flex justify-center py-6">
                  <Loader className="w-5 h-5 animate-spin text-blue-500" />
                </div>
              ) : requests.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No pending requests</p>
                </div>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.user._id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                  >
                    <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600">
                      {req.user.firstName?.charAt(0) || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">
                        {req.user.firstName} {req.user.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{req.user.email}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleRequest(req.user._id, "approve")}
                        disabled={handling === req.user._id}
                        className="p-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleRequest(req.user._id, "reject")}
                        disabled={handling === req.user._id}
                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && isAdmin && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">
                  Room settings can be updated from the backend. Frontend
                  editing coming soon.
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs font-semibold text-gray-500 mb-1">
                  Room ID
                </p>
                <p className="text-xs text-gray-700 font-mono break-all">
                  {room._id}
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs font-semibold text-gray-500 mb-1">
                  Access Type
                </p>
                <p className="text-sm text-gray-800 capitalize">
                  {room.accessType}
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs font-semibold text-gray-500 mb-1">
                  Max Members
                </p>
                <p className="text-sm text-gray-800">{room.maxMembers}</p>
              </div>
              <button
                onClick={() => onLeave(room._id)}
                className="w-full py-2.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-sm font-semibold transition"
              >
                Leave Room
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Room List Item ─────────────────────────────────────────────────────────
const RoomItem = ({ room, isSelected, onClick, onSettings, hasRequests }) => (
  <div
    className={`flex items-center gap-2 mb-1 rounded-xl ${isSelected ? "bg-blue-50 border border-blue-100" : "hover:bg-gray-50"}`}
  >
    <button
      onClick={onClick}
      className="flex items-center gap-3 px-3 py-3 flex-1 min-w-0 text-left"
    >
      <span className="text-2xl shrink-0">
        {room.icon || (room.isPublic ? "💬" : "🔒")}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p
            className={`text-sm font-semibold truncate ${isSelected ? "text-blue-700" : "text-gray-800"}`}
          >
            {room.name}
          </p>
          {!room.isPublic && (
            <Lock className="w-3 h-3 text-gray-400 shrink-0" />
          )}
          {hasRequests && (
            <span className="w-2 h-2 bg-red-500 rounded-full shrink-0" />
          )}
        </div>
        <p className="text-xs text-gray-500 truncate">{room.description}</p>
      </div>
      {isSelected && (
        <span className="w-2 h-2 bg-blue-600 rounded-full shrink-0" />
      )}
    </button>
    {!room.isPublic && onSettings && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onSettings(room);
        }}
        className="p-2 mr-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
      >
        <Settings className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

// ─── Main ChatPage ──────────────────────────────────────────────────────────
const ChatPage = () => {
  const { user } = useAuth();
  const [selectedRoom, setSelectedRoom] = useState("general");
  const [privateRooms, setPrivateRooms] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [settingsRoom, setSettingsRoom] = useState(null);
  const [showRoomList, setShowRoomList] = useState(true); // mobile toggle
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [pendingRequests, setPendingRequests] = useState({}); // { roomId: count }
  const [joinNotification, setJoinNotification] = useState(null); // { roomId, roomName, userId, userName }

  const allRooms = [...PUBLIC_ROOMS, ...privateRooms];
  const currentRoom =
    allRooms.find((r) => r.id === selectedRoom || r._id === selectedRoom) ||
    PUBLIC_ROOMS[0];

  // Load user's private rooms on mount
  useEffect(() => {
    api
      .get("/api/chat/rooms")
      .then((res) => setPrivateRooms(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingRooms(false));
  }, []);

  // Socket: listen for join request notifications (admin only)
  useEffect(() => {
    if (!user?._id) return;
    const socket = io(BASE_URL, {
      auth: { token: localStorage.getItem("token") },
      transports: ["websocket", "polling"],
    });

    socket.on("chat:join-request", ({ roomId, roomName, userId, userName }) => {
      // Increment pending count for that room
      setPendingRequests((prev) => ({
        ...prev,
        [roomId]: (prev[roomId] || 0) + 1,
      }));
      // Show notification
      setJoinNotification({ roomId, roomName, userId, userName });
      toast(`${userName} wants to join "${roomName}"`, {
        icon: "🔔",
        duration: 6000,
      });
    });

    socket.on("chat:request-response", ({ roomId, roomName, approved }) => {
      if (approved) {
        toast.success(`You were approved to join "${roomName}"!`);
      } else {
        toast.error(`Your request to join "${roomName}" was declined.`);
      }
    });

    socket.on("chat:kicked", ({ roomName }) => {
      toast.error(`You were removed from "${roomName}"`);
      setPrivateRooms((prev) => prev.filter((r) => r.name !== roomName));
      setSelectedRoom("general");
    });

    return () => socket.disconnect();
  }, [user?._id]);

  const handleSelectRoom = (roomId) => {
    setSelectedRoom(roomId);
    setShowRoomList(false);
  };

  const handleCreated = (room) => {
    setPrivateRooms((prev) => [...prev, room]);
    setSelectedRoom(room._id);
    setShowRoomList(false);
  };

  const handleJoined = (room) => {
    if (!privateRooms.find((r) => r._id === room._id)) {
      setPrivateRooms((prev) => [...prev, room]);
    }
    setSelectedRoom(room._id);
    setShowRoomList(false);
  };

  const handleKick = async (roomId, userId) => {
    try {
      await api.delete(`/api/chat/rooms/${roomId}/members/${userId}`);
      toast.success("Member removed");
      setSettingsRoom(null);
    } catch {
      toast.error("Failed to remove member");
    }
  };

  const handleLeave = async (roomId) => {
    try {
      await api.delete(`/api/chat/rooms/${roomId}/leave`);
      setPrivateRooms((prev) => prev.filter((r) => r._id !== roomId));
      setSelectedRoom("general");
      setSettingsRoom(null);
      toast.success("Left room");
    } catch {
      toast.error("Failed to leave room");
    }
  };

  // Map private room _id to socket room name
  const getSocketRoomId = (room) => {
    if (room?.isPublic) return room.id;
    return room?._id ? `private:${room._id}` : selectedRoom;
  };

  const socketRoomId = getSocketRoomId(currentRoom);

  const roomListPanel = (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-gray-800 text-sm">Rooms</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setShowJoinModal(true)}
              title="Join private room"
              className="p-1.5 rounded-lg hover:bg-gray-100 transition text-gray-500 hover:text-blue-600"
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              title="Create private room"
              className="p-1.5 rounded-lg hover:bg-gray-100 transition text-gray-500 hover:text-purple-600"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-1.5">
          Public
        </p>
        {PUBLIC_ROOMS.map((room) => (
          <RoomItem
            key={room.id}
            room={room}
            isSelected={selectedRoom === room.id}
            onClick={() => handleSelectRoom(room.id)}
          />
        ))}

        {loadingRooms ? (
          <div className="flex justify-center py-4">
            <Loader className="w-4 h-4 animate-spin text-gray-400" />
          </div>
        ) : (
          privateRooms.length > 0 && (
            <>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-1.5 mt-2">
                Private
              </p>
              {privateRooms.map((room) => (
                <RoomItem
                  key={room._id}
                  room={room}
                  isSelected={selectedRoom === room._id}
                  onClick={() => handleSelectRoom(room._id)}
                  onSettings={(r) => {
                    setSettingsRoom(r);
                    setPendingRequests((prev) => ({ ...prev, [r._id]: 0 }));
                  }}
                  hasRequests={!!(pendingRequests[room._id] > 0)}
                />
              ))}
            </>
          )
        )}
      </div>

      {/* Join request notification banner */}
      {joinNotification && (
        <div className="mx-2 mb-2 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2">
          <span className="text-lg shrink-0">🔔</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-amber-800 truncate">
              {joinNotification.userName} wants to join
            </p>
            <p className="text-xs text-amber-600 truncate">
              "{joinNotification.roomName}"
            </p>
          </div>
          <button
            onClick={() => {
              const room = privateRooms.find(
                (r) => r._id === joinNotification.roomId,
              );
              if (room) {
                setSettingsRoom(room);
                setPendingRequests((prev) => ({ ...prev, [room._id]: 0 }));
              }
              setJoinNotification(null);
            }}
            className="text-xs bg-amber-600 text-white px-2.5 py-1 rounded-lg font-semibold hover:bg-amber-700 transition shrink-0"
          >
            Review
          </button>
          <button
            onClick={() => setJoinNotification(null)}
            className="text-amber-400 hover:text-amber-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="p-4 border-t border-gray-100 bg-linear-to-r from-blue-50 to-indigo-50">
        <div className="flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-blue-700">Chat Tips</p>
            <p className="text-xs text-gray-600 mt-0.5">
              Be respectful, stay on topic, and help each other learn! 📖
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Community Chat</h1>
          </div>
          <p className="text-gray-500 pl-0.5">
            Connect with classmates, ask questions, and collaborate in real time
          </p>
        </div>

        {/* Desktop */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6 h-[calc(100vh-220px)] min-h-130">
          <div className="lg:col-span-1 h-full">{roomListPanel}</div>
          <div className="lg:col-span-2 h-full">
            <ChatRoom
              key={selectedRoom}
              mode="general"
              selectedRoomOverride={socketRoomId}
            />
          </div>
        </div>

        {/* Mobile */}
        <div className="lg:hidden h-[calc(100vh-200px)] min-h-120">
          {showRoomList ? (
            roomListPanel // ✅ Just the variable, no curly braces
          ) : (
            <div className="flex flex-col h-full">
              <button
                onClick={() => setShowRoomList(true)}
                className="flex items-center gap-2 text-sm text-blue-600 font-semibold mb-3"
              >
                <ChevronLeft className="w-4 h-4" />
                All Rooms
                <span className="text-gray-500 font-normal">
                  · {currentRoom.name}
                </span>
              </button>
              <div className="flex-1 min-h-0">
                <ChatRoom
                  key={selectedRoom}
                  mode="general"
                  selectedRoomOverride={socketRoomId}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {showCreateModal && (
        <CreateRoomModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreated}
        />
      )}
      {showJoinModal && (
        <JoinRoomModal
          onClose={() => setShowJoinModal(false)}
          onJoined={handleJoined}
        />
      )}
      {settingsRoom && (
        <RoomSettingsPanel
          room={settingsRoom}
          currentUserId={user?._id}
          onClose={() => setSettingsRoom(null)}
          onKick={handleKick}
          onLeave={handleLeave}
        />
      )}
    </div>
  );
};

export default ChatPage;
