import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Login from "../../assets/login.svg?react";
import Input from "../ui/Input";
import Period from "../../assets/period.svg?react";
import { Mail, Lock, Loader } from "lucide-react";
import Button from "../ui/Button";
import Microsoft from "../../assets/microsoft.svg?react";
import Google from "../../assets/google.svg?react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const { VariantButton, SocialButton } = Button;

const SignUpForm = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
    role: "student", // Default role
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return minLength && hasUppercase && hasNumber;
  };

  const handleSubmit = async () => {
    // Clear previous errors
    setErrors({});

    // Validation
    const newErrors = {};
    if (!formData.firstName) newErrors.firstName = "First name is required";
    if (!formData.lastName) newErrors.lastName = "Last name is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(formData.password)) {
      newErrors.password =
        "Password must be at least 8 characters with uppercase and number";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = "You must agree to the terms";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Registration error:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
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

  const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-6">
        <h2 className="font-bold text-3xl text-gray-900 text-center mb-1">
          Create Account
        </h2>
        <p className="text-base text-gray-600 text-center">
          Create your account to get started
        </p>
      </div>

      {errors.general && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {errors.general}
        </div>
      )}

      <div className="space-y-6">
        <div className="flex gap-4">
          <Input
            label="First Name"
            type="text"
            name="firstName"
            placeholder="Enter your first name"
            value={formData.firstName}
            onChange={handleChange}
            error={errors.firstName}
          />
          <Input
            label="Last Name"
            type="text"
            name="lastName"
            placeholder="Enter your last name"
            value={formData.lastName}
            onChange={handleChange}
            error={errors.lastName}
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          name="email"
          placeholder="Enter your email address"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
        />

        <div className="flex items-start flex-col gap-2">
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />
          <div className="flex gap-4 flex-wrap justify-between md:justify-start">
            <span
              className={`flex gap-2 justify-center items-center w-auto ${passwordChecks.length ? "text-green-600" : "text-gray-400"}`}
            >
              <Period />
              <span className="text-sm">8+ characters</span>
            </span>
            <span
              className={`flex gap-2 justify-center items-center w-auto ${passwordChecks.uppercase ? "text-green-600" : "text-gray-400"}`}
            >
              <Period />
              <span className="text-sm">Uppercase</span>
            </span>
            <span
              className={`flex gap-2 justify-center items-center w-full md:w-auto ${passwordChecks.number ? "text-green-600" : "text-gray-400"}`}
            >
              <Period />
              <span className="text-sm">Number</span>
            </span>
          </div>
        </div>

        <Input
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          placeholder="Confirm your password"
          icon={Lock}
          value={formData.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              className="w-4 h-4 mt-0.5 rounded border-gray-300 cursor-pointer"
            />
            <span className="text-sm text-gray-700">
              I agree to the{" "}
              <span className="text-blue-600 hover:underline">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="text-blue-600 hover:underline">
                Privacy Policy
              </span>
            </span>
          </label>
        </div>
        {errors.agreeTerms && (
          <p className="text-sm text-red-500">{errors.agreeTerms}</p>
        )}

        <VariantButton
          onClick={handleSubmit}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              <span className="flex-1 text-center text-base">
                Creating account...
              </span>
            </>
          ) : (
            <>
              <Login className="w-4 h-4" />
              <span className="flex-1 text-center text-base">
                Create Account
              </span>
            </>
          )}
        </VariantButton>

        <div className="text-center flex items-center justify-center flex-col gap-1">
          <p>Already have an account?</p>
          <Link to="/login" className="text-blue-600 hover:underline">
            Sign in here
          </Link>
        </div>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-4 text-sm text-gray-500">
              Or sign up with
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

export default SignUpForm;
