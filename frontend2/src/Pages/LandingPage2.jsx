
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
    <main className="relative min-h-screen bg-black text-white">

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
          <div className="absolute right-8 top-8 flex items-center gap-3 md:right-12">

            <button
              onClick={() => navigate("/login")}
              className="rounded-full px-6 py-2.5 text-sm text-white transition hover:bg-white/10"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/login")}
              className="rounded-full border border-white/50 bg-white px-6 py-2.5 text-sm font-medium text-black transition hover:bg-white/80"
            >
              Sign Up
            </button>

          </div>

          {/* GET STARTED */}
          <div className="absolute bottom-[5%] left-[2%] flex flex-col items-start gap-4 backdrop-blur-sm
           rounded-full  p-4">

  <div className="w-[90vh]">
    <p className="text-sm font-light leading-6 text-gray-300">
     Analytic Studio helps you explore, clean, and analyze your datasets with
  ease. Process raw data, identify patterns, generate interactive charts,
  and uncover meaningful insights through comprehensive data analytics.
    </p>
  </div>

  <div className="flex flex-row items-center gap-3">
    <button
      onClick={() => navigate("/login")}
      className="rounded-full backdrop-blur-md bg-white  px-7 py-3 text-md font-light text-black transition hover:scale-105 hover:bg-violet-500"
    >
      Get Started
    </button>

    <button
      onClick={() => navigate("/login")}
      aria-label="Explore Analytic Studio"
      className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black transition hover:scale-110 hover:bg-violet-500 hover:text-white"
    >
      <ArrowUpRight size={22} />
    </button>
  </div>

</div>

          {/* SCROLL INDICATOR */}
          <button
            onClick={scrollToAbout}
            aria-label="Scroll down"
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/80 hover:text-violet-400"
          >
            <ArrowDown size={20} className="animate-bounce" />
          </button>

        </section>


        {/* ================= PAGE 2 ================= */}
        <section
          id="about"
          className="min-h-screen  px-4 py-20 scale-95 rounded-2xl backdrop-blur-md bg-black/20 md:px-12 lg:px-20"
        >

          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

            {/* LEFT CONTENT */}
            <div>

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
                Discover Analytic Studio
              </p>

              <h2 className="text-4xl font-light leading-tight md:text-3xl">
                From Raw Data to
                <span className="text-violet-400">
                  {" "}Analytic and Intelligence Insights!
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-base leading-8 text-gray-400">
                Analytic Studio is an all-in-one CSV analytics platform
                that transforms raw datasets into meaningful information
                through data cleaning, processing, interactive
                visualizations and AI-powered insights.
              </p>

              {/* FEATURES */}
              <div className="mt-10 space-y-6">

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
                    <div key={index} className="flex gap-4">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10">
                        <Icon size={21} className="text-violet-400" />
                      </div>

                      <div>
                        <h3 className="text-base font-medium text-white">
                          {item.title}
                        </h3>

                        <p className="mt-1 max-w-md text-sm leading-6 text-gray-400">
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
                className="mt-14 flex items-center gap-3 rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-violet-500 hover:text-white"
              >
                Explore Analytic Studio
                <ArrowUpRight size={18} />
              </button>

            </div>


            {/* RIGHT IMAGE */}
            <div className="relative">

              {/* Glow */}
              <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

              {/* Screenshot Container */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

                {/* Window Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  </div>

                  <span className="text-xs text-gray-400">
                    Analytic Studio Dashboard
                  </span>

                  <Database size={16} className="text-violet-400" />

                </div>

                {/* Application Screenshot */}
                <img
                  src={dashboardPreview}
                  alt="Analytic Studio application dashboard"
                  className="block h-auto w-full object-cover"
                />

              </div>

              {/* Floating Feature Label */}
              <div className="absolute -bottom-5 -left-5 flex items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-5 py-4 shadow-xl backdrop-blur-xl">

                <CheckCircle2 className="text-green-400" size={22} />

                <div>
                  <p className="text-sm font-medium text-white">
                    Intelligent Analytics
                  </p>
                  <p className="text-xs text-gray-400">
                    One workspace. Complete insights.
                  </p>
                </div>

                

              </div>

              

              

            </div>

            {/* adding images */}

            


          </div>

        </section>


        {/* ================= PAGE 3 ================= */}
<section
  id="features"
  className="min-h-screen px-4 scale-95 rounded-2xl py-20 backdrop-blur-md bg-black/20 md:px-12 lg:px-20"
>
  <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

    {/* LEFT SIDE - TWO DIAGONAL IMAGES */}
    <div className="relative flex min-h-[550px] items-center">

      {/* IMAGE 1 - TOP LEFT */}
      <div className="absolute left-0 top-5 z-10 w-[82%]">

        <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

          {/* Window Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
            </div>

            <span className="text-xs text-gray-400">
              Dynamic Charts
            </span>

            <BarChart3 size={16} className="text-violet-400" />

          </div>

          <img
            src={dashboardPreview4}
            alt="Analytic Studio dynamic charts"
            className="block h-[230px] w-full object-cover object-top"
          />

        </div>

        {/* Floating Label */}
        <div className="absolute -bottom-4 -left-4 flex items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-4 py-3 shadow-xl backdrop-blur-xl z-30">

          <CheckCircle2 size={20} className="text-green-400" />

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
      <div className="absolute bottom-5 right-0 z-20 w-[82%] ">

        <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-2xl">

          {/* Window Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
            </div>

            <span className="text-xs text-gray-400">
              Dynamic Export Studio
            </span>

            <Database size={16} className="text-violet-400" />

          </div>

          <img
            src={dashboardPreview3}
            alt="Analytic Studio dynamic export interface"
            className="block h-[230px] w-full object-cover object-top"
          />

        </div>

        {/* Floating Label */}
        <div className="absolute -bottom-4 right-4 flex items-center gap-3 rounded-xl border border-white/10 bg-[#17171f]/95 px-4 py-3 shadow-xl backdrop-blur-xl">

          <CheckCircle2 size={20} className="text-green-400" />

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
    <div>

      <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
        Explore Powerful Features
      </p>

      <h2 className="text-4xl font-light leading-tight md:text-3xl">
        Analyze, Visualize &
        <span className="text-violet-400">
          {" "}Export with Intelligence.
        </span>
      </h2>

      <p className="mt-6 max-w-xl text-base leading-8 text-gray-400">
        Go beyond basic data analysis with dynamic visualization,
        intelligent processing and flexible export capabilities.
        Everything you need to turn datasets into meaningful results
        is available in one workspace.
      </p>


      {/* FEATURES */}
      <div className="mt-10 space-y-6">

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
            <div key={index} className="flex gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10">
                <Icon size={21} className="text-violet-400" />
              </div>

              <div>
                <h3 className="text-base font-medium text-white">
                  {item.title}
                </h3>

                <p className="mt-1 max-w-md text-sm leading-6 text-gray-400">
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
        className="mt-10 flex items-center gap-3 rounded-full bg-white  p-4 text-sm font-semibold text-black transition hover:bg-violet-500 hover:text-white"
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
