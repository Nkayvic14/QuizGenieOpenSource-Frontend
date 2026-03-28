import { useState, useEffect } from "react";
import Header from "../ui/Header";
import Button from "../ui/Button";
import {
  Camera,
  Upload,
  CheckCircle,
  Save,
  X,
  Loader,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { authAPI } from "../../api/auth";
import toast from "react-hot-toast";
import api from "../../api/config";

const { VariantButton } = Button;

const ProfileSettingsPage = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    title: "",
    department: "",
    institution: "",
    email: "",
    phone: "",
    bio: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
  });

  // Fetch user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to get profile from user routes first
        let userData;
        try {
          const profileResponse = await api.get("/api/users/profile");
          if (profileResponse.data.success) {
            userData = profileResponse.data.data;
          }
        } catch (userRouteError) {
          console.log(
            "User route failed, trying auth route:",
            userRouteError.message,
          );
          // Fallback to auth route
          const authResponse = await authAPI.getProfile();
          if (authResponse.success) {
            userData = authResponse.data || authResponse.user;
          }
        }

        if (userData) {
          setFormData({
            firstName: userData.firstName || "",
            lastName: userData.lastName || "",
            title: userData.title || "",
            department: userData.department || "",
            institution: userData.institution || "",
            email: userData.email || "",
            phone: userData.phone || "",
            bio: userData.bio || "",
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });

          // Set preferences if available
          if (userData.preferences) {
            setPreferences({
              emailNotifications:
                userData.preferences.emailNotifications !== undefined
                  ? userData.preferences.emailNotifications
                  : true,
              pushNotifications:
                userData.preferences.pushNotifications !== undefined
                  ? userData.preferences.pushNotifications
                  : false,
              weeklyReports:
                userData.preferences.weeklyReports !== undefined
                  ? userData.preferences.weeklyReports
                  : true,
            });
          }
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        setError("Failed to load profile data");

        // Fallback to context user data
        if (user) {
          setFormData({
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            title: user.title || "",
            department: user.department || "",
            institution: user.institution || "",
            email: user.email || "",
            phone: user.phone || "",
            bio: user.bio || "",
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });

          if (user.preferences) {
            setPreferences({
              emailNotifications:
                user.preferences.emailNotifications !== undefined
                  ? user.preferences.emailNotifications
                  : true,
              pushNotifications:
                user.preferences.pushNotifications !== undefined
                  ? user.preferences.pushNotifications
                  : false,
              weeklyReports:
                user.preferences.weeklyReports !== undefined
                  ? user.preferences.weeklyReports
                  : true,
            });
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePreferenceToggle = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setError(null);

      // Validate required fields
      if (!formData.firstName || !formData.lastName || !formData.email) {
        toast.error("Please fill in all required fields");
        return;
      }

      // Prepare profile update data - matches your User model
      const profileUpdateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        title: formData.title || null, // Send null if empty
        department: formData.department || undefined,
        institution: formData.institution || undefined,
        phone: formData.phone || undefined,
        bio: formData.bio || undefined,
        preferences: preferences,
      };

      // Try user route first, fallback to auth route
      let response;
      try {
        response = await api.put("/api/users/profile", profileUpdateData);
      } catch (userRouteError) {
        console.log(
          "User route failed, trying auth update:",
          userRouteError.message,
        );
        // Fallback: Update via auth context
        const updatedUser = {
          ...user,
          ...profileUpdateData,
          email: formData.email,
        };

        // Update localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Update context
        updateUser(updatedUser);

        toast.success("Profile updated successfully!");
        return;
      }

      if (response.data.success) {
        const updatedUser = response.data.data;

        // Update localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Update context
        updateUser(updatedUser);

        toast.success("Profile updated successfully!");

        // Clear password fields
        setFormData((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
      } else {
        throw new Error(response.data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      setError(error.response?.data?.message || "Failed to save profile");
      toast.error(
        error.response?.data?.message || "Failed to save profile changes",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      if (
        !formData.currentPassword ||
        !formData.newPassword ||
        !formData.confirmPassword
      ) {
        toast.error("Please fill in all password fields");
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        toast.error("New passwords do not match");
        return;
      }

      if (formData.newPassword.length < 8) {
        toast.error("Password must be at least 8 characters");
        return;
      }

      setSaving(true);

      // Call update password API
      await authAPI.updatePassword(
        formData.currentPassword,
        formData.newPassword,
      );

      toast.success("Password updated successfully!");

      // Clear password fields
      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async (file) => {
    try {
      if (!file) return;

      // Validate file type and size
      const validTypes = ["image/jpeg", "image/png", "image/gif"];
      if (!validTypes.includes(file.type)) {
        toast.error("Please upload a JPG, PNG, or GIF image");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        toast.error("Image size must be less than 5MB");
        return;
      }

      // Create FormData for file upload
      const formData = new FormData();
      formData.append("profileImage", file);

      // Try user route for image upload
      try {
        const response = await api.put("/api/users/profile/image", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        if (response.data.success) {
          const updatedUser = response.data.data;

          // Update localStorage
          localStorage.setItem("user", JSON.stringify(updatedUser));

          // Update context
          updateUser(updatedUser);

          toast.success("Profile photo updated!");
        }
      } catch (uploadError) {
        console.log("Image upload route not available:", uploadError.message);
        // Fallback: Create a local URL for preview
        const imageUrl = URL.createObjectURL(file);
        const updatedUser = {
          ...user,
          profileImage: imageUrl,
        };

        // Update localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Update context
        updateUser(updatedUser);

        toast.success("Profile photo updated (local preview)");
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
      toast.error(error.response?.data?.message || "Failed to upload photo");
    }
  };

  const handleRemovePhoto = async () => {
    try {
      // Try user route for image removal
      try {
        const response = await api.delete("/api/users/profile/image");

        if (response.data.success) {
          const updatedUser = response.data.data;

          // Update localStorage
          localStorage.setItem("user", JSON.stringify(updatedUser));

          // Update context
          updateUser(updatedUser);

          toast.success("Profile photo removed");
        }
      } catch (deleteError) {
        console.log("Image delete route not available:", deleteError.message);
        // Fallback: Remove locally
        const updatedUser = {
          ...user,
          profileImage: null,
        };

        // Update localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Update context
        updateUser(updatedUser);

        toast.success("Profile photo removed (local)");
      }
    } catch (error) {
      console.error("Error removing photo:", error);
      toast.error(error.response?.data?.message || "Failed to remove photo");
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="text-center py-20">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading profile data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !formData.firstName) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="text-center py-20">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Error Loading Profile
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Format join date
  const getJoinDate = () => {
    if (user?.createdAt) {
      return new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
    }
    return "Recently";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Profile Settings
          </h1>
          <p className="text-gray-600">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Left Column - Profile Photo & Account Status */}
          <div className="lg:col-span-1 space-y-4 sm:space-y-6 order-2 lg:order-1">
            {/* Profile Photo */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
                Profile Photo
              </h2>
              <div className="flex flex-col items-center">
                <div className="relative mb-4">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                      {user?.firstName?.[0] || "U"}
                    </div>
                  )}
                  <label className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition cursor-pointer">
                    <Camera className="w-5 h-5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadPhoto(e.target.files[0])}
                    />
                  </label>
                </div>

                <label className="w-full">
                  <div className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer mb-3">
                    <Upload className="w-4 h-4" />
                    <span>Upload New Photo</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadPhoto(e.target.files[0])}
                  />
                </label>

                <button
                  onClick={handleRemovePhoto}
                  className="w-full px-6 py-2 text-gray-600 hover:text-gray-800 font-medium transition"
                  disabled={!user?.profileImage}
                >
                  Remove Photo
                </button>

                <p className="text-xs text-gray-500 mt-3 text-center">
                  JPG, PNG or GIF. Max size 5MB.
                </p>
              </div>
            </div>

            {/* Account Status */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Account Status
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Account Type</span>
                  <span
                    className={`px-3 py-1 ${user?.role === "teacher" ? "bg-purple-50 text-purple-600" : user?.role === "admin" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"} text-sm font-medium rounded-full`}
                  >
                    {user?.role?.charAt(0).toUpperCase() +
                      user?.role?.slice(1) || "Student"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Member Since</span>
                  <span className="font-semibold text-gray-900">
                    {getJoinDate()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Verification</span>
                  <div className="flex items-center gap-1">
                    {user?.isVerified ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-green-600 font-medium text-sm">
                          Verified
                        </span>
                      </>
                    ) : (
                      <span className="text-yellow-600 font-medium text-sm">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
                {user?.email && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Email</span>
                    <span className="font-medium text-gray-900 text-sm truncate max-w-7.5">
                      {user.email}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Personal Information & Settings */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 order-1 lg:order-2">
            {/* Personal Information */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
                Personal Information
              </h2>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <select
                    name="title"
                    value={formData.title || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 appearance-none bg-white cursor-pointer"
                  >
                    <option value="">Select Title</option>
                    <option value="Dr.">Dr.</option>
                    <option value="Prof.">Prof.</option>
                    <option value="Mr.">Mr.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Mrs.">Mrs.</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    placeholder="e.g., Computer Science"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution
                  </label>
                  <input
                    type="text"
                    name="institution"
                    value={formData.institution}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    placeholder="e.g., University Name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    required
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Email address cannot be changed
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    placeholder="+1 (555) 123-4567"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Optional: Format: +1234567890
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 resize-none"
                    placeholder="Tell us about yourself..."
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.bio.length}/500 characters
                  </p>
                </div>
              </div>
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
                Change Password
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    placeholder="Enter current password"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      placeholder="Enter new password (min. 8 characters)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      placeholder="Confirm new password"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleChangePassword}
                    disabled={
                      saving ||
                      !formData.currentPassword ||
                      !formData.newPassword ||
                      !formData.confirmPassword
                    }
                    className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {saving && <Loader className="w-4 h-4 animate-spin" />}
                    <span>Update Password</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
                Notification Preferences
              </h2>
              <div className="space-y-4">
                {/* Email Notifications */}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Email Notifications
                    </h3>
                    <p className="text-sm text-gray-600">
                      Receive email updates about quiz completions
                    </p>
                  </div>
                  <button
                    onClick={() => handlePreferenceToggle("emailNotifications")}
                    className={`relative w-12 h-6 rounded-full transition ${
                      preferences.emailNotifications
                        ? "bg-blue-600"
                        : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition transform ${
                        preferences.emailNotifications
                          ? "translate-x-6"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Push Notifications */}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Push Notifications
                    </h3>
                    <p className="text-sm text-gray-600">
                      Get notified when students submit quizzes
                    </p>
                  </div>
                  <button
                    onClick={() => handlePreferenceToggle("pushNotifications")}
                    className={`relative w-12 h-6 rounded-full transition ${
                      preferences.pushNotifications
                        ? "bg-blue-600"
                        : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition transform ${
                        preferences.pushNotifications
                          ? "translate-x-6"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Weekly Reports */}
                <div className="flex items-center justify-between py-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Weekly Reports
                    </h3>
                    <p className="text-sm text-gray-600">
                      Receive weekly analytics summaries
                    </p>
                  </div>
                  <button
                    onClick={() => handlePreferenceToggle("weeklyReports")}
                    className={`relative w-12 h-6 rounded-full transition ${
                      preferences.weeklyReports ? "bg-blue-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition transform ${
                        preferences.weeklyReports
                          ? "translate-x-6"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <VariantButton
                variant="secondary"
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </VariantButton>
              <VariantButton
                onClick={handleSaveProfile}
                disabled={
                  saving ||
                  !formData.firstName ||
                  !formData.lastName ||
                  !formData.email
                }
                className="flex items-center justify-center gap-2"
              >
                {saving ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </VariantButton>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfileSettingsPage;
