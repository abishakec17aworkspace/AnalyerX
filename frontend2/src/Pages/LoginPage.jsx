
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BarChart3,
  Database,
  Sparkles,
  WandSparkles,
  ArrowRight,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { signupUser, loginUser } from "../services/authService";
import AuthBackground from "../assets/ASBlur.jpg";
import Auth2 from "../assets/Auth3.png";
import Auth3 from "../assets/Auth.jpg";

const LoginSignup = () => {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const { name, email, password, confirmPassword } = formData;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!isLogin) {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (password.length < 6) {
        setError("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    try {
      setLoading(true);

      if (isLogin) {
        const { error } = await loginUser(email, password);

        if (error) throw error;

        navigate("/dashboard");
      } else {
        const { data, error } = await signupUser(
          name,
          email,
          password
        );

        if (error) throw error;

        if (data?.session) {
          navigate("/dashboard");
        } else {
          setSuccess(
            "Account created successfully! Please verify your email before logging in."
          );

          setIsLogin(true);

          setFormData((prev) => ({
            ...prev,
            password: "",
            confirmPassword: "",
          }));
        }
      }
    } catch (err) {
      setError(
        err?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: BarChart3,
      title: "Dynamic Visualizations",
      description: "Explore your data through interactive charts.",
    },
    {
      icon: Database,
      title: "Data Processing",
      description: "Clean, transform and organize your datasets.",
    },
    {
      icon: WandSparkles,
      title: "Smart Analytics",
      description: "Turn raw datasets into meaningful information.",
    },
    {
      icon: Sparkles,
      title: "AI Insights",
      description: "Discover patterns with intelligent insights.",
    },
  ];

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#07070b] bg-cover bg-center bg-fixed px-4 py-10 text-white md:px-8"
      style={{
        backgroundImage: `url(${AuthBackground})`,
      }}
    >
      {/* STATIC BACKGROUND OVERLAY */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-black/65 backdrop-blur-[2px]" />

      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute -left-40 top-10 z-0 h-[450px] w-[450px] rounded-full bg-violet-700/10 blur-[140px]" />

      <div className="pointer-events-none absolute -bottom-40 right-0 z-0 h-[500px] w-[500px] rounded-full bg-purple-600/10 blur-[150px]" />

      {/* BRAND */}
      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between">
        <div
          className="flex cursor-pointer items-center gap-3"
          onClick={() => navigate("/")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15">
            <BarChart3 size={22} className="text-violet-400" />
          </div>

          <span className="text-lg font-semibold tracking-wide">
            Analytic <span className="text-violet-400">Studio</span>
          </span>
        </div>

        <button
          onClick={() => navigate("/")}
          className="text-sm text-gray-400 transition hover:text-white"
        >
          Back to Home
        </button>
      </div>

      {/* MAIN CONTENT */}
      <section className="relative z-10 mx-auto mt-10 grid max-w-7xl items-center gap-12 rounded-3xl border border-white/[0.08] bg-black/5 px-5 py-10 shadow-2xl  md:px-10 lg:mt-14 lg:grid-cols-2 lg:gap-16 lg:px-12">

        {/* LEFT SIDE - DIAGONAL PREVIEWS */}
        <div className="order-2 lg:order-1">

          <div className="relative flex min-h-[390px] items-center md:min-h-[490px]">

            {/* IMAGE 1 */}
            <div className="absolute left-0 top-2 z-10 w-[88%] md:w-[82%]">

              <div className="absolute inset-0 rounded-3xl bg-black blur-3xl" />

              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div className="flex gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  </div>

                  <span className="text-[11px] text-gray-400">
                    Analytics Dashboard
                  </span>

                  <BarChart3 size={16} className="text-violet-400" />
                </div>

                <img
                  src={Auth2}
                  alt="Analytic Studio dashboard visualization"
                  className="block h-[170px] w-full object-cover object-top md:h-[215px]"
                />
              </div>

              <div className="absolute -bottom-4 -left-3 z-30 flex items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-3 py-3 shadow-xl backdrop-blur-xl">
                <CheckCircle2 size={19} className="text-green-400" />

                <div>
                  <p className="text-xs font-medium text-white">
                    Dynamic Analytics
                  </p>
                  <p className="text-[10px] text-gray-400">
                    Visualize your datasets
                  </p>
                </div>
              </div>
            </div>

            {/* IMAGE 2 */}
            <div className="absolute bottom-2 right-0 z-20 w-[82%]">

              <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div className="flex gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  </div>

                  <span className="text-[11px] text-gray-400">
                    Data Processing Studio
                  </span>

                  <Database size={16} className="text-violet-400" />
                </div>

                <img
                  src={Auth3}
                  alt="Analytic Studio data processing"
                  className="block h-[170px] w-full brightness-75 object-cover object-top md:h-[215px]"
                />
              </div>

              <div className="absolute -bottom-4 right-3 z-30 flex items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-3 py-3 shadow-xl backdrop-blur-xl">
                <ShieldCheck size={19} className="text-violet-400" />

                <div>
                  <p className="text-xs font-medium text-white">
                    Secure Workspace
                  </p>
                  <p className="text-[10px] text-gray-400">
                    Powered by Supabase Auth
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* LEFT CONTENT */}
          <div className="mt-12">

            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
              WELCOME TO ANALYTIC STUDIO
            </p>

            <h1 className="max-w-xl text-3xl font-light leading-tight md:text-4xl">
              Make Your Account and Login.
              <span className="text-violet-400">
                {" "}Secure Access
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-gray-400">
              Secure access with Supabase Authentication. Your account
              is protected with Supabase Auth, giving you a secure way
              to access your workspace. New to Analytic Studio? Create
              an account and start exploring your data.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-2">
              {features.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    className="scale-90 rounded-xl border border-white/[0.08] bg-black/25 p-4 backdrop-blur-lg transition hover:border-violet-500/30 hover:bg-violet-500/[0.06]"
                  >
                    <Icon
                      size={20}
                      className="mb-3 text-violet-400"
                    />

                    <h3 className="text-sm font-medium text-white">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* RIGHT SIDE - AUTH CARD */}
        <div className="order-1 mx-auto w-full max-w-[430px] lg:order-2">

          <div className="rounded-3xl border border-white/[0.12] bg-[#111116]/80 p-6 shadow-2xl backdrop-blur-2xl sm:p-8">

            {/* AUTH HEADER */}
            <div className="mb-7">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
                <Sparkles size={23} className="text-violet-400" />
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-violet-400">
                {isLogin ? "Welcome Back" : "Get Started"}
              </p>

              <h2 className="text-3xl font-light text-white">
                {isLogin ? "Sign In" : "Create Account"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                {isLogin
                  ? "Access your workspace and continue exploring your data."
                  : "Create your account and start your analytical journey."}
              </p>
            </div>

            {/* MODE SWITCH */}
            <div className="mb-7 grid grid-cols-2 rounded-xl border border-white/10 bg-black/30 p-1">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true);
                  setError("");
                  setSuccess("");
                }}
                className={`rounded-lg py-2.5 text-sm transition ${
                  isLogin
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-900/30"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLogin(false);
                  setError("");
                  setSuccess("");
                }}
                className={`rounded-lg py-2.5 text-sm transition ${
                  !isLogin
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-900/30"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* STATUS MESSAGES */}
            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* AUTH FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {!isLogin && (
                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-300">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500/60 focus:bg-violet-500/[0.04]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-300">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500/60 focus:bg-violet-500/[0.04]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-300">
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500/60 focus:bg-violet-500/[0.04]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-300">
                    Confirm Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500/60 focus:bg-violet-500/[0.04]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {isLogin && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setError("Password recovery is not connected yet.")
                    }
                    className="text-xs text-violet-400 transition hover:text-violet-300"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {isLogin ? "Login to Workspace" : "Create Account"}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            {/* AUTH FOOTER */}
            <div className="mt-7 border-t border-white/[0.08] pt-5">

              <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={15} className="text-green-400" />
                Secured with Supabase Authentication
              </div>

              <p className="mt-4 text-center text-xs text-gray-500">
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}{" "}

                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError("");
                    setSuccess("");
                  }}
                  className="font-medium text-violet-400 transition hover:text-violet-300"
                >
                  {isLogin ? "Create Account" : "Login"}
                </button>
              </p>
            </div>

          </div>

          <p className="mt-5 text-center text-[11px] text-gray-600">
            © {new Date().getFullYear()} Analytic Studio. All rights reserved.
          </p>

        </div>
      </section>
    </main>
  );
};

export default LoginSignup;
