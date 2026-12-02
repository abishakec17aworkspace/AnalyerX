
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowDown,
  Upload,
  Sparkles,
  BarChart3,
  WandSparkles,
  Database,
  CheckCircle2,
} from "lucide-react";

import uploadBackground from "../assets/ASBlur.jpg";
import dashboardPreview from "../assets/Dash.png";
import dashboardPreview4 from "../assets/Dash2.png";
import dashboardPreview3 from "../assets/Dash3.png";

const LandingPage2 = () => {
  const navigate = useNavigate();

  const scrollToAbout = () => {
    document.getElementById("about")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black text-white">

      {/* FIXED BACKGROUND */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${uploadBackground})`,
        }}
      />

      {/* PAGE CONTENT */}
      <div className="relative z-10">

        {/* ================= PAGE 1 ================= */}
        <section className="relative flex min-h-screen items-center">

          {/* AUTHENTICATION */}
          <div className="absolute right-4 top-5 flex items-center gap-2 sm:right-8 sm:top-8 sm:gap-3 md:right-12">

            <button
              onClick={() => navigate("/login")}
              className="rounded-full px-4 py-2.5 text-xs text-white transition hover:bg-white/10 sm:px-6 sm:text-sm"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/login")}
              className="rounded-full border border-white/50 bg-white px-4 py-2.5 text-xs font-medium text-black transition hover:bg-white/80 sm:px-6 sm:text-sm"
            >
              Sign Up
            </button>

          </div>

          {/* GET STARTED */}
          <div className="absolute bottom-[10%] left-[2%] flex w-[96%] flex-col items-start gap-4 rounded-2xl p-3 backdrop-blur-sm sm:bottom-[5%] sm:w-[90%] sm:gap-4 sm:rounded-full sm:p-4 md:w-[85%] lg:w-auto">

            <div className="w-full max-w-[90vh]">
              <p className="text-xs font-light leading-6 text-gray-300 sm:text-sm sm:leading-6">
                Analytic Studio helps you explore, clean, and analyze your datasets with
                ease. Process raw data, identify patterns, generate interactive charts,
                and uncover meaningful insights through comprehensive data analytics.
              </p>
            </div>

            <div className="flex flex-row items-center gap-3">

              <button
                onClick={() => navigate("/login")}
                className="rounded-full bg-white px-6 py-3 text-sm font-light text-black transition hover:scale-105 hover:bg-violet-500 sm:px-7 sm:py-3 sm:text-base"
              >
                Get Started
              </button>

              <button
                onClick={() => navigate("/login")}
                aria-label="Explore Analytic Studio"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition hover:scale-110 hover:bg-violet-500 hover:text-white sm:h-12 sm:w-12"
              >
                <ArrowUpRight size={22} />
              </button>

            </div>

          </div>

          {/* SCROLL INDICATOR */}
          <button
            onClick={scrollToAbout}
            aria-label="Scroll down"
            className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/80 hover:text-violet-400 sm:bottom-8"
          >
            <ArrowDown size={20} className="animate-bounce" />
          </button>

        </section>


        {/* ================= PAGE 2 ================= */}
        <section
          id="about"
          className="mx-2 min-h-screen scroll-mt-4 scale-100 rounded-2xl bg-black/20 px-4 py-14 backdrop-blur-md sm:mx-3 sm:scale-95 sm:px-6 sm:py-20 md:px-12 lg:px-20"
        >

          <div className="mx-auto grid max-w-7xl items-center gap-10 sm:gap-14 lg:grid-cols-2">

            {/* LEFT CONTENT */}
            <div className="min-w-0">

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
                Discover Analytic Studio
              </p>

              <h2 className="text-2xl font-light leading-tight sm:text-3xl md:text-4xl">
                From Raw Data to
                <span className="text-violet-400">
                  {" "}Analytic and Intelligence Insights!
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:mt-6 sm:text-base sm:leading-8">
                Analytic Studio is an all-in-one CSV analytics platform
                that transforms raw datasets into meaningful information
                through data cleaning, processing, interactive
                visualizations and AI-powered insights.
              </p>

              {/* FEATURES */}
              <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">

                {[
                  {
                    icon: Upload,
                    title: "Dataset Management",
                    description:
                      "Upload CSV files and explore dataset structure, statistics and data quality.",
                  },
                  {
                    icon: WandSparkles,
                    title: "Data Cleaning & Processing",
                    description:
                      "Handle missing values, duplicates and preprocessing operations.",
                  },
                  {
                    icon: BarChart3,
                    title: "Interactive Visualization",
                    description:
                      "Understand your data through charts, trends and analytical dashboards.",
                  },
                  {
                    icon: Sparkles,
                    title: "AI-Powered Insights",
                    description:
                      "Discover patterns and receive meaningful AI-generated observations.",
                  },
                ].map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div key={index} className="flex items-start gap-3 sm:gap-4">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 sm:h-11 sm:w-11">
                        <Icon size={21} className="text-violet-400" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-white sm:text-base">
                          {item.title}
                        </h3>

                        <p className="mt-1 max-w-md text-xs leading-6 text-gray-400 sm:text-sm">
                          {item.description}
                        </p>
                      </div>

                    </div>
                  );
                })}

              </div>

              {/* CTA */}
              <button
                onClick={() => navigate("/login")}
                className="mt-10 flex w-full items-center justify-center gap-3 rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-violet-500 hover:text-white sm:mt-14 sm:w-fit"
              >
                Explore Analytic Studio
                <ArrowUpRight size={18} />
              </button>

            </div>


            {/* RIGHT IMAGE */}
            <div className="relative mx-auto w-full min-w-0">

              {/* Glow */}
              <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

              {/* Screenshot Container */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

                {/* Window Header */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-5 sm:py-4">

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-400 sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-yellow-400 sm:h-2.5 sm:w-2.5" />
                    <span className="h-2 w-2 rounded-full bg-green-400 sm:h-2.5 sm:w-2.5" />
                  </div>

                  <span className="truncate text-[10px] text-gray-400 sm:text-xs">
                    Analytic Studio Dashboard
                  </span>

                  <Database size={16} className="shrink-0 text-violet-400" />

                </div>

                {/* Application Screenshot */}
                <img
                  src={dashboardPreview}
                  alt="Analytic Studio application dashboard"
                  loading="lazy"
                  className="block h-auto w-full object-cover"
                />

              </div>

              {/* Floating Feature Label */}
              <div className="relative mt-3 flex w-fit items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-4 py-3 shadow-xl backdrop-blur-xl sm:absolute sm:-bottom-5 sm:-left-5 sm:mt-0 sm:px-5 sm:py-4">

                <CheckCircle2 className="shrink-0 text-green-400" size={22} />

                <div>
                  <p className="text-xs font-medium text-white sm:text-sm">
                    Intelligent Analytics
                  </p>
                  <p className="text-[10px] text-gray-400 sm:text-xs">
                    One workspace. Complete insights.
                  </p>
                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ================= PAGE 3 ================= */}
        <section
          id="features"
          className="mx-2 mt-5 min-h-screen scale-100 rounded-2xl bg-black/20 px-4 py-14 backdrop-blur-md sm:mx-3 sm:scale-95 sm:px-6 sm:py-20 md:px-12 lg:px-20"
        >

          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

            {/* LEFT SIDE - TWO DIAGONAL IMAGES */}
            <div className="relative flex min-h-0 flex-col gap-10 sm:min-h-[550px] sm:gap-0">

              {/* IMAGE 1 - TOP LEFT */}
              <div className="relative z-10 w-full sm:absolute sm:left-0 sm:top-5 sm:w-[82%]">

                <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

                  {/* Window Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-5 sm:py-4">

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      <span className="h-2 w-2 rounded-full bg-red-400 sm:h-2.5 sm:w-2.5" />
                      <span className="h-2 w-2 rounded-full bg-yellow-400 sm:h-2.5 sm:w-2.5" />
                      <span className="h-2 w-2 rounded-full bg-green-400 sm:h-2.5 sm:w-2.5" />
                    </div>

                    <span className="text-[10px] text-gray-400 sm:text-xs">
                      Dynamic Charts
                    </span>

                    <BarChart3 size={16} className="shrink-0 text-violet-400" />

                  </div>

                  <img
                    src={dashboardPreview4}
                    alt="Analytic Studio dynamic charts"
                    loading="lazy"
                    className="block h-[190px] w-full object-cover object-top sm:h-[230px]"
                  />

                </div>

                {/* Floating Label */}
                <div className="relative z-30 mt-3 flex w-fit items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-3 py-3 shadow-xl backdrop-blur-xl sm:absolute sm:-bottom-4 sm:-left-4 sm:mt-0 sm:px-4">

                  <CheckCircle2 size={20} className="shrink-0 text-green-400" />

                  <div>
                    <p className="text-xs font-medium text-white">
                      Dynamic Visualization
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Interactive analytical charts
                    </p>
                  </div>

                </div>

              </div>


              {/* IMAGE 2 - BOTTOM RIGHT */}
              <div className="relative z-20 ml-auto w-full sm:absolute sm:bottom-5 sm:right-0 sm:w-[82%]">

                <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

                  {/* Window Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-5 sm:py-4">

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      <span className="h-2 w-2 rounded-full bg-red-400 sm:h-2.5 sm:w-2.5" />
                      <span className="h-2 w-2 rounded-full bg-yellow-400 sm:h-2.5 sm:w-2.5" />
                      <span className="h-2 w-2 rounded-full bg-green-400 sm:h-2.5 sm:w-2.5" />
                    </div>

                    <span className="text-[10px] text-gray-400 sm:text-xs">
                      Dynamic Export Studio
                    </span>

                    <Database size={16} className="shrink-0 text-violet-400" />

                  </div>

                  <img
                    src={dashboardPreview3}
                    alt="Analytic Studio dynamic export interface"
                    loading="lazy"
                    className="block h-[190px] w-full object-cover object-top sm:h-[230px]"
                  />

                </div>

                {/* Floating Label */}
                <div className="relative mt-3 flex w-fit items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-3 py-3 shadow-xl backdrop-blur-xl sm:absolute sm:-bottom-4 sm:right-4 sm:mt-0 sm:px-4">

                  <CheckCircle2 size={20} className="shrink-0 text-green-400" />

                  <div>
                    <p className="text-xs font-medium text-white">
                      Flexible Exports
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Download your analytical results
                    </p>
                  </div>

                </div>

              </div>

            </div>


            {/* RIGHT SIDE - CONTENT */}
            <div className="min-w-0">

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
                Explore Powerful Features
              </p>

              <h2 className="text-2xl font-light leading-tight sm:text-3xl md:text-4xl">
                Analyze, Visualize &
                <span className="text-violet-400">
                  {" "}Export with Intelligence.
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:mt-6 sm:text-base sm:leading-8">
                Go beyond basic data analysis with dynamic visualization,
                intelligent processing and flexible export capabilities.
                Everything you need to turn datasets into meaningful results
                is available in one workspace.
              </p>


              {/* FEATURES */}
              <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">

                {[
                  {
                    icon: BarChart3,
                    title: "Dynamic Charts",
                    description:
                      "Generate interactive charts and visualizations from your datasets. Explore patterns, compare values and understand trends dynamically.",
                  },
                  {
                    icon: Database,
                    title: "Dynamic Exports",
                    description:
                      "Export analytical results and visualizations in convenient formats such as CSV, PDF, PNG and other supported formats.",
                  },
                  {
                    icon: WandSparkles,
                    title: "Data Cleaning & Processing",
                    description:
                      "Handle missing values, remove duplicates and transform raw datasets into structured, analysis-ready information.",
                  },
                  {
                    icon: Sparkles,
                    title: "AI-Powered Insights",
                    description:
                      "Discover important patterns and receive clear AI-generated observations to make your data easier to understand.",
                  },
                ].map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div key={index} className="flex items-start gap-3 sm:gap-4">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 sm:h-11 sm:w-11">
                        <Icon size={21} className="text-violet-400" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-white sm:text-base">
                          {item.title}
                        </h3>

                        <p className="mt-1 max-w-md text-xs leading-6 text-gray-400 sm:text-sm">
                          {item.description}
                        </p>
                      </div>

                    </div>
                  );
                })}

              </div>


              {/* CTA */}
              <button
                onClick={() => navigate("/login")}
                className="mt-8 flex h-12 w-12 items-center justify-center rounded-full bg-white p-4 text-sm font-semibold text-black transition hover:bg-violet-500 hover:text-white sm:mt-10"
              >
                <ArrowUpRight size={18} />
              </button>

            </div>

          </div>
        </section>

      </div>

    </main>
  );
};

export default LandingPage2;
