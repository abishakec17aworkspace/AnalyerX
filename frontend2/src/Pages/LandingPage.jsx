
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Database,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  Upload,
  BrushCleaning,
  Workflow,
  ChartNoAxesCombined,
  BrainCircuit,
  ShieldCheck,
  Zap,
  FileSpreadsheet,
  CheckCircle2,
  Mail,
  BarChart3,
  Rows3,
  Columns3,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    icon: BrushCleaning,
    title: "Automated Data Cleaning",
    description:
      "Identify missing values, duplicate records, inconsistent data and incorrect formats. Clean your dataset with flexible column-level options.",
  },
  {
    icon: Workflow,
    title: "Smart Data Processing",
    description:
      "Transform raw datasets with normalization, filtering, feature selection and other essential data preparation operations.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Interactive Visualizations",
    description:
      "Explore your data through dynamic charts, statistical summaries, distributions, correlations and visual comparisons.",
  },
  {
    icon: BrainCircuit,
    title: "AI-Powered Insights",
    description:
      "Discover meaningful patterns, trends and useful observations through AI-assisted analysis of your processed dataset.",
  },
  {
    icon: FileSpreadsheet,
    title: "Dataset Management",
    description:
      "Upload CSV files, inspect dataset structures, review cleaning results and export processed datasets.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Assessment",
    description:
      "Understand your dataset quality with missing-value analysis, duplicate detection and data-type information.",
  },
];

const workflow = [
  {
    number: "01",
    icon: Upload,
    title: "Upload Dataset",
    description:
      "Upload your CSV file and automatically inspect its structure.",
  },
  {
    number: "02",
    icon: BrushCleaning,
    title: "Clean Your Data",
    description:
      "Identify and handle missing values, duplicates and inconsistencies.",
  },
  {
    number: "03",
    icon: Workflow,
    title: "Process Dataset",
    description:
      "Apply transformations and prepare your dataset for analysis.",
  },
  {
    number: "04",
    icon: BarChart3,
    title: "Visualize Results",
    description:
      "Generate interactive charts and explore statistical information.",
  },
  {
    number: "05",
    icon: BrainCircuit,
    title: "Discover Insights",
    description:
      "Understand patterns and generate AI-assisted insights.",
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const scrollTo = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">

      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-xl border-b border-white/10">

        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">

          {/* BRAND */}
          <button
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center">
              <Database size={23} />
            </div>

            <div className="text-left">
              <h1 className="text-xl font-bold tracking-tight">
                Analyxer <span className="text-neutral-400">X</span>
              </h1>
              <p className="text-[10px] tracking-[3px] text-neutral-500 uppercase">
                Data Intelligence
              </p>
            </div>
          </button>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden md:flex items-center gap-9 text-sm text-neutral-400">

            <button
              onClick={() => scrollTo("features")}
              className="hover:text-white transition"
            >
              Features
            </button>

            <button
              onClick={() => scrollTo("workflow")}
              className="hover:text-white transition"
            >
              Workflow
            </button>

            <button
              onClick={() => scrollTo("about")}
              className="hover:text-white transition"
            >
              About
            </button>

            <button
              onClick={() => scrollTo("contact")}
              className="hover:text-white transition"
            >
              Contact
            </button>

          </div>

          {/* AUTH BUTTONS */}
          <div className="hidden md:flex items-center gap-5">

            <button
              onClick={() => goTo("/login")}
              className="text-sm text-neutral-300 hover:text-white transition"
            >
              Login
            </button>

            <button
              onClick={() => goTo("/signup")}
              className="px-5 py-2.5 rounded-lg bg-white text-black hover:bg-neutral-200 text-sm font-semibold flex items-center gap-2 transition"
            >
              Get Started <ArrowRight size={16} />
            </button>

          </div>

          {/* MOBILE MENU */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <div className="md:hidden bg-[#111111] border-t border-white/10 px-6 py-6 flex flex-col gap-5">

            {["features", "workflow", "about", "contact"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => scrollTo(item)}
                  className="text-left capitalize text-neutral-300 hover:text-white"
                >
                  {item}
                </button>
              )
            )}

            <button
              onClick={() => goTo("/login")}
              className="text-left text-neutral-300 hover:text-white"
            >
              Login
            </button>

            <button
              onClick={() => goTo("/signup")}
              className="bg-white text-black rounded-lg py-3 font-semibold"
            >
              Get Started
            </button>

          </div>
        )}

      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-40 pb-24 px-6 lg:px-10">

        {/* BACKGROUND EFFECT */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[450px] bg-white/[0.04] blur-[140px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

          {/* HERO CONTENT */}
          <div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/5 text-neutral-300 text-xs font-semibold tracking-wider mb-8">
              <Sparkles size={15} />
              SMART DATA ANALYTICS PLATFORM
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-[68px] font-bold leading-[1.1] tracking-tight">

              Transform Raw Data Into{" "}

              <span className="text-neutral-400">
                Meaningful Insights.
              </span>

            </h1>

            <p className="mt-8 text-neutral-400 text-base lg:text-lg leading-8 max-w-xl">

              Stop spending hours preparing datasets manually.
              Analyxer X brings data cleaning, processing,
              interactive visualizations and AI-powered insights
              together in one intelligent workspace.

            </p>

            <div className="mt-10 flex flex-wrap gap-4">

              <button
                onClick={() => goTo("/signup")}
                className="px-7 py-4 rounded-xl bg-white text-black hover:bg-neutral-200 font-semibold flex items-center gap-3 transition"
              >
                Get Started <ArrowRight size={19} />
              </button>

              <button
                onClick={() => scrollTo("workflow")}
                className="px-7 py-4 rounded-xl border border-white/20 hover:bg-white hover:text-black font-semibold transition"
              >
                Explore Workflow
              </button>

            </div>

            <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-neutral-400">

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-white" />
                CSV Dataset Support
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-white" />
                Interactive Analytics
              </span>

            </div>

          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="relative">

            <div className="absolute inset-0 bg-white/[0.04] blur-[100px]" />

            <div className="relative bg-[#0B0B0B] border border-white/15 rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/50">

              {/* HEADER */}
              <div className="flex items-center justify-between border-b border-white/10 pb-5">

                <div>
                  <h3 className="font-semibold text-lg">
                    Dataset Overview
                  </h3>

                  <p className="text-xs text-neutral-500 mt-1">
                    Analytics Dashboard Preview
                  </p>
                </div>

                <div className="px-3 py-1.5 rounded-lg bg-white/10 text-neutral-200 text-xs">
                  Analysis Complete
                </div>

              </div>

              {/* STATISTICS */}
              <div className="grid grid-cols-3 gap-3 mt-6">

                {[
                  {
                    label: "Total Rows",
                    value: "258",
                    icon: Rows3,
                  },
                  {
                    label: "Columns",
                    value: "16",
                    icon: Columns3,
                  },
                  {
                    label: "Data Quality",
                    value: "98.4%",
                    icon: TrendingUp,
                  },
                ].map((item) => (

                  <div
                    key={item.label}
                    className="bg-[#191919] border border-white/5 rounded-xl p-4"
                  >

                    <item.icon
                      size={19}
                      className="text-neutral-300 mb-4"
                    />

                    <h2 className="text-xl sm:text-2xl font-bold">
                      {item.value}
                    </h2>

                    <p className="text-[10px] sm:text-xs text-neutral-500 mt-1">
                      {item.label}
                    </p>

                  </div>

                ))}

              </div>

              {/* CHART PREVIEW */}
              <div className="mt-6 bg-[#151515] border border-white/10 rounded-xl p-5">

                <div className="flex justify-between items-center mb-6">

                  <h3 className="text-sm font-semibold">
                    Dataset Analysis
                  </h3>

                  <BarChart3 size={18} className="text-white" />

                </div>

                <div className="h-36 flex items-end gap-3 justify-around border-b border-white/20">

                  {[45, 75, 55, 90, 65, 100, 80, 60, 85, 70].map(
                    (height, index) => (

                      <div
                        key={index}
                        style={{ height: `${height}%` }}
                        className="w-full rounded-t-md bg-white hover:bg-neutral-400 transition"
                      />

                    )
                  )}

                </div>

                <div className="flex justify-between text-[10px] text-neutral-500 mt-3">

                  <span>Category A</span>
                  <span>Category B</span>
                  <span>Category C</span>
                  <span>Category D</span>

                </div>

              </div>

              {/* AI INSIGHTS */}
              <div className="mt-5 bg-[#191919] border border-white/10 rounded-xl p-4">

                <div className="flex gap-3">

                  <div className="w-9 h-9 shrink-0 bg-white rounded-lg flex items-center justify-center">
                    <BrainCircuit size={20} className="text-black" />
                  </div>

                  <div>

                    <h4 className="text-sm font-semibold">
                      AI-Powered Insights
                    </h4>

                    <p className="text-xs text-neutral-400 mt-2 leading-6">
                      Discover data patterns, identify trends and generate
                      meaningful observations from your dataset.
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* INTRO STRIP */}
      <section className="border-y border-white/10 bg-white/[0.02] py-8 px-6">

        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-x-12 gap-y-5 text-sm text-neutral-400">

          <span className="flex items-center gap-2">
            <Database size={17} className="text-white" />
            Data Management
          </span>

          <span className="flex items-center gap-2">
            <Zap size={17} className="text-white" />
            Automated Processing
          </span>

          <span className="flex items-center gap-2">
            <ChartNoAxesCombined size={17} className="text-white" />
            Visual Analytics
          </span>

          <span className="flex items-center gap-2">
            <BrainCircuit size={17} className="text-white" />
            AI Assistance
          </span>

        </div>

      </section>

      {/* FEATURES SECTION */}
      <section
        id="features"
        className="py-28 px-6 lg:px-10 scroll-mt-20"
      >

        <div className="max-w-7xl mx-auto">

          <div className="max-w-2xl mx-auto text-center mb-16">

            <span className="text-neutral-400 text-sm font-semibold tracking-widest uppercase">
              Platform Capabilities
            </span>

            <h2 className="mt-5 text-4xl sm:text-5xl font-bold">

              Everything You Need for{" "}

              <span className="text-neutral-400">
                Data Analysis.
              </span>

            </h2>

            <p className="mt-6 text-neutral-400 leading-7">

              A complete workflow designed to simplify the process
              of transforming raw datasets into valuable analytical results.

            </p>

          </div>

          {/* FEATURE CARDS */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {features.map((feature, index) => (

              <div
                key={feature.title}
                className="group p-7 rounded-2xl bg-[#101010] border border-white/10 hover:border-white/40 hover:-translate-y-1 transition duration-300"
              >

                <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center group-hover:bg-white group-hover:text-black transition">

                  <feature.icon size={24} />

                </div>

                <h3 className="text-xl font-semibold mt-7">
                  {feature.title}
                </h3>

                <p className="text-sm text-neutral-400 leading-7 mt-4">
                  {feature.description}
                </p>

                <div className="mt-6 text-white flex items-center gap-2 text-sm font-medium">

                  {String(index + 1).padStart(2, "0")}

                  <div className="w-8 h-px bg-white/40" />

                  <span className="text-neutral-500">
                    Platform Feature
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* WORKFLOW SECTION */}
      <section
        id="workflow"
        className="py-28 px-6 lg:px-10 bg-[#0A0A0A] border-y border-white/5 scroll-mt-20"
      >

        <div className="max-w-7xl mx-auto">

          <div className="text-center max-w-2xl mx-auto mb-16">

            <span className="text-neutral-400 text-sm font-semibold tracking-widest uppercase">
              How It Works
            </span>

            <h2 className="mt-5 text-4xl sm:text-5xl font-bold">

              From Raw Data to{" "}

              <span className="text-neutral-400">
                Real Insights.
              </span>

            </h2>

            <p className="mt-6 text-neutral-400 leading-7">

              Follow a structured data analysis workflow without
              having to perform every operation manually.

            </p>

          </div>

          {/* WORKFLOW CARDS */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">

            {workflow.map((step, index) => (

              <div
                key={step.number}
                className="relative bg-[#111111] border border-white/10 rounded-2xl p-6 hover:border-white/40 transition"
              >

                <div className="flex justify-between items-center">

                  <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center">
                    <step.icon size={23} />
                  </div>

                  <span className="text-3xl font-bold text-white/10">
                    {step.number}
                  </span>

                </div>

                <h3 className="font-semibold text-lg mt-7">
                  {step.title}
                </h3>

                <p className="text-sm text-neutral-400 leading-6 mt-3">
                  {step.description}
                </p>

                {index !== workflow.length - 1 && (

                  <div className="hidden lg:block absolute top-12 -right-4 z-10 text-white/40">
                    <ArrowRight size={20} />
                  </div>

                )}

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="py-28 px-6 lg:px-10 scroll-mt-20"
      >

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

          {/* ABOUT CONTENT */}
          <div>

            <span className="text-neutral-400 text-sm font-semibold tracking-widest uppercase">
              About Analyxer X
            </span>

            <h2 className="text-4xl sm:text-5xl font-bold mt-5 leading-tight">

              Making Data Analysis{" "}

              <span className="text-neutral-400">
                Simpler and Smarter.
              </span>

            </h2>

            <p className="text-neutral-400 leading-8 mt-7">

              Analyxer X is an integrated dataset analysis platform
              developed to reduce the complexity of data preparation
              and exploration.

            </p>

            <p className="text-neutral-400 leading-8 mt-4">

              It combines automated data quality assessment,
              data cleaning, transformation, interactive visualization
              and AI-assisted insights into a unified workspace.

            </p>

            <button
              onClick={() => goTo("/signup")}
              className="mt-9 px-6 py-3.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-semibold flex items-center gap-3 transition"
            >
              Start Analyzing <ArrowRight size={18} />
            </button>

          </div>

          {/* ABOUT CARDS */}
          <div className="grid grid-cols-2 gap-4">

            {[
              {
                icon: Database,
                title: "Data First",
                text: "Work directly with structured datasets.",
              },
              {
                icon: Zap,
                title: "Automation",
                text: "Reduce repetitive manual operations.",
              },
              {
                icon: BarChart3,
                title: "Visualization",
                text: "Understand information visually.",
              },
              {
                icon: BrainCircuit,
                title: "Intelligence",
                text: "Discover meaningful observations.",
              },
            ].map((item) => (

              <div
                key={item.title}
                className="bg-[#111111] border border-white/10 rounded-2xl p-6 min-h-48 hover:border-white/30 transition"
              >

                <item.icon size={27} className="text-white" />

                <h3 className="font-semibold mt-7">
                  {item.title}
                </h3>

                <p className="text-sm text-neutral-400 mt-3 leading-6">
                  {item.text}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* CTA SECTION */}
      <section className="px-6 lg:px-10 pb-28">

        <div className="relative overflow-hidden max-w-7xl mx-auto rounded-3xl bg-[#151515] border border-white/10 p-10 sm:p-16 text-center">

          <div className="absolute w-72 h-72 bg-white/[0.06] blur-[100px] rounded-full -top-32 -right-20" />

          <div className="relative max-w-3xl mx-auto">

            <Sparkles size={34} className="mx-auto mb-6 text-white" />

            <h2 className="text-4xl sm:text-5xl font-bold leading-tight">

              Your Data Deserves More Than Just a Spreadsheet.

            </h2>

            <p className="text-neutral-400 mt-6 leading-7">

              Start exploring, cleaning, processing and understanding
              your datasets with Analyxer X.

            </p>

            <button
              onClick={() => goTo("/signup")}
              className="mt-9 px-8 py-4 bg-white text-black rounded-xl font-bold hover:bg-neutral-200 transition inline-flex items-center gap-3"
            >
              Get Started Now <ArrowRight size={19} />
            </button>

          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer
        id="contact"
        className="border-t border-white/10 bg-black px-6 lg:px-10 pt-16 pb-8 scroll-mt-20"
      >

        <div className="max-w-7xl mx-auto">

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 pb-14">

            {/* BRAND */}
            <div>

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center">
                  <Database size={22} />
                </div>

                <h2 className="text-xl font-bold">
                  Analyxer <span className="text-neutral-400">X</span>
                </h2>

              </div>

              <p className="text-sm text-neutral-500 leading-7 mt-5 max-w-xs">

                Simplifying data cleaning, processing, visualization
                and intelligent analytics in one platform.

              </p>

            </div>

            {/* PLATFORM */}
            <div>

              <h3 className="font-semibold mb-6">
                Platform
              </h3>

              <div className="flex flex-col gap-4 text-sm text-neutral-500">

                <button
                  onClick={() => scrollTo("features")}
                  className="text-left hover:text-white transition"
                >
                  Features
                </button>

                <button
                  onClick={() => scrollTo("workflow")}
                  className="text-left hover:text-white transition"
                >
                  Workflow
                </button>

                <button
                  onClick={() => scrollTo("about")}
                  className="text-left hover:text-white transition"
                >
                  About Project
                </button>

              </div>

            </div>

            {/* ACCOUNT */}
            <div>

              <h3 className="font-semibold mb-6">
                Account
              </h3>

              <div className="flex flex-col gap-4 text-sm text-neutral-500">

                <button
                  onClick={() => goTo("/login")}
                  className="text-left hover:text-white transition"
                >
                  Login
                </button>

                <button
                  onClick={() => goTo("/signup")}
                  className="text-left hover:text-white transition"
                >
                  Create Account
                </button>

              </div>

            </div>

            {/* CONTACT */}
            <div>

              <h3 className="font-semibold mb-6">
                Connect
              </h3>

              <div className="flex gap-4">

                <a
                  href="mailto:contact@example.com"
                  aria-label="Email"
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition"
                >
                  <Mail size={19} />
                </a>

              </div>

            </div>

          </div>

          {/* COPYRIGHT */}
          <div className="border-t border-white/10 pt-7 flex flex-col sm:flex-row justify-between gap-4 text-xs text-neutral-600">

            <p>
              © {new Date().getFullYear()} Analyxer X. All rights reserved.
            </p>

            <p>
              Built for smarter data analysis.
            </p>

          </div>

        </div>

      </footer>

    </div>
  );
};

export default LandingPage;
