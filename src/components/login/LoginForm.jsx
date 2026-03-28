import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Logo from "../../assets/logo.svg?react";
import Login from "../../assets/login.svg?react";
import { Mail, Lock, Loader } from "lucide-react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Microsoft from "../../assets/microsoft.svg?react";
import Google from "../../assets/google.svg?react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const { VariantButton, SocialButton } = Button;

const LoginForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async () => {
    // Clear previous errors
    setErrors({});

    // Validation
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = "Email is required";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await login({
        email: formData.email,
        password: formData.password,
      });
      toast.success("Login successful!");
      // Check if redirected from a challenge link or another protected page
      const pendingToken = sessionStorage.getItem("pendingChallengeToken");
      if (pendingToken) {
        sessionStorage.removeItem("pendingChallengeToken");
        navigate(`/challenge/${pendingToken}`, { replace: true });
      } else {
        const from = location.state?.from || "/dashboard";
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Login failed. Please check your credentials.";
      toast.error(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-6">
        <div className="flex justify-center mb-2">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Logo className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-gray-900">
              QuizGenie
            </span>
          </div>
        </div>

        <h2 className="font-bold text-3xl text-gray-900 text-center mb-1">
          Welcome Back
        </h2>
        <p className="text-base text-gray-600 text-center">
          Sign in to your QuizGenie account
        </p>
      </div>

      {errors.general && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {errors.general}
        </div>
      )}

      <div className="space-y-6">
        <Input
          label="Email Address"
          type="email"
          name="email"
          placeholder="Enter your email address"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          onKeyPress={handleKeyPress}
          error={errors.email}
        />

        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          icon={Lock}
          value={formData.password}
          onChange={handleChange}
          onKeyPress={handleKeyPress}
          error={errors.password}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 cursor-pointer"
            />
            <span className="text-sm text-gray-700">Remember me</span>
          </label>
          <button className="text-sm text-blue-600 hover:underline">
            Forgot Password?
          </button>
        </div>

        <VariantButton
          onClick={handleSubmit}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              <span className="flex-1 text-center">Signing in...</span>
            </>
          ) : (
            <>
              <Login className="w-4 h-4" />
              <span className="flex-1 text-center">Sign In</span>
            </>
          )}
        </VariantButton>

        <div className="text-center">
          <p className="text-gray-600 text-sm mb-1">Don't have an account?</p>
          <button
            onClick={() => navigate("/signup")}
            className="text-blue-600 text-sm hover:underline"
          >
            Sign up here
          </button>
        </div>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-4 text-sm text-gray-500">
              Or continue with
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <SocialButton icon={<Google />} provider="Google" />
          <SocialButton icon={<Microsoft />} provider="Microsoft" />
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
