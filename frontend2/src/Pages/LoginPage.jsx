
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Database,
    Mail,
    Lock,
    User,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    Sparkles,
    CheckCircle2,
} from "lucide-react";

import {
    signupUser,
    loginUser
} from "../services/authService";


const LoginSignup = () => {

    const navigate = useNavigate();

    // Login / Signup mode
    const [isLogin, setIsLogin] = useState(true);

    // Password visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Form fields
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    // Error and loading states
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);


    // Handle input changes
    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

        setError("");
        setSuccess("");
    };


    // Handle Login / Signup
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        // Validate password confirmation
        if (!isLogin && formData.password !== formData.confirmPassword) {

            setError("Passwords do not match.");
            return;

        }

        // Validate password length
        if (formData.password.length < 6) {

            setError("Password must contain at least 6 characters.");
            return;

        }

        try {

            setLoading(true);

            if (isLogin) {

                // LOGIN EXISTING USER
                await loginUser(
                    formData.email,
                    formData.password
                );

                navigate("/dashboard");

            } else {

                // REGISTER NEW USER
                const data = await signupUser(
                    formData.name,
                    formData.email,
                    formData.password
                );

                if (data.session) {

                    // Signup successful with active session
                    navigate("/dashboard");

                } else {

                    // Email verification required
                    setSuccess(
                        "Account created successfully! Please check your email and verify your account before logging in."
                    );

                    // Switch to Login mode
                    setIsLogin(true);

                    setFormData({
                        name: "",
                        email: formData.email,
                        password: "",
                        confirmPassword: "",
                    });

                }

            }

        } catch (error) {

            setError(error.message || "Something went wrong. Please try again.");

        } finally {

            setLoading(false);

        }

    };


    // Switch Login / Signup mode
    const switchMode = () => {

        setIsLogin(!isLogin);

        setError("");
        setSuccess("");

        setShowPassword(false);
        setShowConfirmPassword(false);

        setFormData({
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        });

    };


    return (

        <div className="min-h-screen bg-black text-white flex">

            {/* LEFT SIDE - BRANDING */}

            <div className="hidden lg:flex w-1/2 min-h-screen bg-[#0A0A0A] border-r border-white/10 flex-col justify-between p-12 xl:p-16 relative overflow-hidden">

                {/* BACKGROUND EFFECT */}

                <div className="absolute w-[450px] h-[450px] bg-white/[0.04] blur-[130px] rounded-full top-1/4 left-1/4" />


                {/* LOGO */}

                <div className="relative flex items-center gap-3">

                    <div className="w-11 h-11 rounded-xl bg-white text-black flex items-center justify-center">

                        <Database size={24} />

                    </div>

                    <div>

                        <h1 className="text-xl font-bold">

                            Analytic studio

                        </h1>

                        <p className="text-[10px] tracking-[3px] text-neutral-500 uppercase">

                            Data Intelligence

                        </p>

                    </div>

                </div>


                {/* MAIN CONTENT */}

                <div className="relative max-w-xl">

                    <div className="inline-flex items-center gap-2 px-4 py-2 border border-white/15 bg-white/5 rounded-full text-xs text-neutral-300 mb-8">

                        <Sparkles size={15} />

                        YOUR DATA. YOUR INSIGHTS.

                    </div>


                    <h2 className="text-5xl xl:text-6xl font-bold leading-[1.15]">

                        Turn Your Data Into{" "}

                        <span className="text-neutral-500">

                            Something Meaningful.

                        </span>

                    </h2>


                    <p className="text-neutral-400 mt-7 text-base leading-8 max-w-lg">

                        Experience a smarter way to analyze datasets.
                        Clean, process, visualize and discover insights
                        through one unified analytics platform.

                    </p>


                    {/* BENEFITS */}

                    <div className="mt-12 space-y-6">

                        {[
                            "Automated dataset cleaning",
                            "Interactive data visualizations",
                            "Statistical analysis and insights",
                            "Simplified dataset management",
                        ].map((item) => (

                            <div
                                key={item}
                                className="flex items-center gap-3 text-sm text-neutral-300"
                            >

                                <CheckCircle2 size={18} className="text-white" />

                                {item}

                            </div>

                        ))}

                    </div>

                </div>


                {/* BOTTOM */}

                <div className="relative flex items-center justify-between text-xs text-neutral-600">

                    <span>© {new Date().getFullYear()} Analyxer X</span>

                    <span>Built for smarter analytics.</span>

                </div>

            </div>


            {/* RIGHT SIDE - AUTHENTICATION */}

            <div className="w-full lg:w-1/2 min-h-screen flex items-center justify-center px-6 py-12 relative">


                {/* MOBILE LOGO */}

                <div className="absolute top-7 left-6 lg:hidden flex items-center gap-3">

                    <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center">

                        <Database size={22} />

                    </div>

                    <h1 className="text-lg font-bold">

                        Analyxer <span className="text-neutral-400">X</span>

                    </h1>

                </div>


                <div className="w-full max-w-md mt-16 lg:mt-0">


                    {/* HEADING */}

                    <div className="mb-9">

                        <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-6">

                            {isLogin ? (

                                <Lock size={23} />

                            ) : (

                                <User size={23} />

                            )}

                        </div>


                        <h2 className="text-3xl sm:text-4xl font-bold">

                            {isLogin ? "Welcome Back." : "Create Account."}

                        </h2>


                        <p className="text-neutral-500 mt-3 text-sm leading-6">

                            {isLogin
                                ? "Enter your credentials to access your analytics workspace."
                                : "Create your account and start exploring your datasets."}

                        </p>

                    </div>


                    {/* MODE SWITCH */}

                    <div className="grid grid-cols-2 p-1 bg-[#151515] border border-white/10 rounded-xl mb-8">

                        <button
                            type="button"
                            onClick={() => {
                                if (!isLogin) switchMode();
                            }}
                            className={`py-3 rounded-lg text-sm font-semibold transition ${
                                isLogin
                                    ? "bg-white text-black"
                                    : "text-neutral-500 hover:text-white"
                            }`}
                        >

                            Login

                        </button>


                        <button
                            type="button"
                            onClick={() => {
                                if (isLogin) switchMode();
                            }}
                            className={`py-3 rounded-lg text-sm font-semibold transition ${
                                !isLogin
                                    ? "bg-white text-black"
                                    : "text-neutral-500 hover:text-white"
                            }`}
                        >

                            Sign Up

                        </button>

                    </div>


                    {/* ERROR MESSAGE */}

                    {error && (

                        <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-300">

                            {error}

                        </div>

                    )}


                    {/* SUCCESS MESSAGE */}

                    {success && (

                        <div className="mb-5 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-sm text-green-300">

                            {success}

                        </div>

                    )}


                    {/* FORM */}

                    <form onSubmit={handleSubmit} className="space-y-5">


                        {/* NAME */}

                        {!isLogin && (

                            <div>

                                <label className="text-sm text-neutral-300 font-medium">

                                    Full Name

                                </label>


                                <div className="relative mt-2">

                                    <User
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
                                    />


                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        required
                                        className="w-full bg-[#151515] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-white/50 transition placeholder:text-neutral-600"
                                    />

                                </div>

                            </div>

                        )}


                        {/* EMAIL */}

                        <div>

                            <label className="text-sm text-neutral-300 font-medium">

                                Email Address

                            </label>


                            <div className="relative mt-2">

                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
                                />


                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                    required
                                    className="w-full bg-[#151515] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-white/50 transition placeholder:text-neutral-600"
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}

                        <div>

                            <label className="text-sm text-neutral-300 font-medium">

                                Password

                            </label>


                            <div className="relative mt-2">

                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
                                />


                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                    minLength={6}
                                    className="w-full bg-[#151515] border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-sm outline-none focus:border-white/50 transition placeholder:text-neutral-600"
                                />


                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                                    aria-label="Toggle password visibility"
                                >

                                    {showPassword ? (

                                        <EyeOff size={18} />

                                    ) : (

                                        <Eye size={18} />

                                    )}

                                </button>

                            </div>

                        </div>


                        {/* CONFIRM PASSWORD */}

                        {!isLogin && (

                            <div>

                                <label className="text-sm text-neutral-300 font-medium">

                                    Confirm Password

                                </label>


                                <div className="relative mt-2">

                                    <Lock
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
                                    />


                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Confirm your password"
                                        required
                                        minLength={6}
                                        className="w-full bg-[#151515] border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-sm outline-none focus:border-white/50 transition placeholder:text-neutral-600"
                                    />


                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                                        aria-label="Toggle confirm password visibility"
                                    >

                                        {showConfirmPassword ? (

                                            <EyeOff size={18} />

                                        ) : (

                                            <Eye size={18} />

                                        )}

                                    </button>

                                </div>

                            </div>

                        )}


                        {/* FORGOT PASSWORD */}

                        {isLogin && (

                            <div className="flex justify-end">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setError("Password recovery is not connected yet.")
                                    }
                                    className="text-xs text-neutral-400 hover:text-white transition"
                                >

                                    Forgot Password?

                                </button>

                            </div>

                        )}


                        {/* SUBMIT BUTTON */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 rounded-xl bg-white text-black font-bold flex items-center justify-center gap-3 hover:bg-neutral-200 transition mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >

                            {loading
                                ? "Please wait..."
                                : isLogin
                                    ? "Login to Dashboard"
                                    : "Create Account"
                            }

                            {!loading && <ArrowRight size={19} />}

                        </button>

                    </form>


                    {/* DIVIDER */}

                    <div className="flex items-center gap-4 my-8">

                        <div className="flex-1 h-px bg-white/10" />


                        <span className="text-xs text-neutral-600">

                            SECURE DATA WORKSPACE

                        </span>


                        <div className="flex-1 h-px bg-white/10" />

                    </div>


                    {/* FOOTER SWITCH */}

                    <p className="text-center text-sm text-neutral-500">

                        {isLogin
                            ? "Don't have an account?"
                            : "Already have an account?"
                        }


                        <button
                            type="button"
                            onClick={switchMode}
                            className="ml-2 text-white font-semibold hover:underline"
                        >

                            {isLogin ? "Sign Up" : "Login"}

                        </button>

                    </p>


                    {/* SECURITY NOTE */}

                    <div className="mt-10 flex justify-center items-center gap-2 text-xs text-neutral-600">

                        <ShieldCheck size={15} />

                        Your workspace starts here.

                    </div>

                </div>

            </div>

        </div>

    );

};

export default LoginSignup;
