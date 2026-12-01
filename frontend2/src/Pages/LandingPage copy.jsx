
import React from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    Database,
    FileSpreadsheet,
    Sparkles,
    BarChart3,
    Layers3,
    UploadCloud,
    WandSparkles,
    BrainCircuit,
    Workflow,
    CheckCircle2,
    Activity,
    ChartNoAxesCombined,
} from "lucide-react";

const LandingPage = () => {
    const navigate = useNavigate();

    const workflow = [
        {
            number: "01",
            icon: UploadCloud,
            title: "Upload Dataset",
            description: "Import your CSV datasets and get started with your analysis.",
        },
        {
            number: "02",
            icon: WandSparkles,
            title: "Clean Data",
            description: "Handle missing values, duplicates, and inconsistent data.",
        },
        {
            number: "03",
            icon: Workflow,
            title: "Process Data",
            description: "Transform and prepare datasets for meaningful analysis.",
        },
        {
            number: "04",
            icon: BarChart3,
            title: "Visualize",
            description: "Explore patterns through interactive charts and dashboards.",
        },
        {
            number: "05",
            icon: BrainCircuit,
            title: "AI Insights",
            description: "Discover useful observations and insights from your data.",
        },
    ];

    return (
        <main className="min-h-screen bg-[#050507] text-white overflow-hidden">

            {/* BACKGROUND */}
            <div className="fixed inset-0 -z-0 overflow-hidden">
                {/* Video background */}
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                    poster="/images/analytics-background.jpg"
                >
                    <source src="/videos/analytics-bg.mp4" type="video/mp4" />
                </video>

                {/* Dark overlay */}
                <div className="absolute inset-0 bg-[#050507]/75" />

                {/* Glass / violet lighting */}
                <div className="absolute -top-40 left-[-10%] h-[550px] w-[550px] rounded-full bg-violet-700/20 blur-[150px]" />
                <div className="absolute right-[-10%] top-[20%] h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[150px]" />
                <div className="absolute bottom-[-20%] left-[35%] h-[450px] w-[450px] rounded-full bg-purple-600/10 blur-[150px]" />

                {/* Subtle grid texture */}
                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)",
                        backgroundSize: "55px 55px",
                    }}
                />
            </div>

            {/* SCREEN 1 */}
            <section
                id="home"
                className="relative z-10 min-h-screen flex flex-col px-5 sm:px-8 lg:px-14 py-7"
            >
                {/* TOP CORNERS - NO NAVBAR */}
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl border border-white/15 bg-white/10 backdrop-blur-xl flex items-center justify-center">
                            <Activity size={21} className="text-violet-300" />
                        </div>

                        <div>
                            <h1 className="text-lg font-semibold tracking-tight">
                                Analytic<span className="text-violet-400"> Studio</span>
                            </h1>
                            <p className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                                Data Intelligence Platform
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate("/Login")}
                            className="rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm text-white/80 backdrop-blur-xl transition hover:bg-white/15"
                        >
                            Login
                        </button>

                        <button
                            onClick={() => navigate("/signup")}
                            className="group flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium shadow-lg shadow-violet-900/30 transition hover:bg-violet-500"
                        >
                            Get Started
                            <ArrowUpRight
                                size={16}
                                className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </button>
                    </div>
                </header>

                {/* MAIN TWO GRID LAYOUT */}
                <div className="flex flex-1 items-center py-12">
                    <div className="mx-auto grid w-full max-w-[1450px] grid-cols-1 items-center gap-6 lg:grid-cols-2">

                        {/* LEFT GRID - PROJECT DETAILS */}
                        <div className="relative overflow-hidden rounded-[30px] border border-white/15 bg-black/30 p-7 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10 lg:p-12">

                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-600/20 blur-[100px]" />

                            <div className="relative">
                                <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs text-violet-200">
                                    <Sparkles size={14} />
                                    Intelligent Data Analytics
                                </div>

                                <h2 className="max-w-xl text-4xl font-semibold leading-[1.15] tracking-tight sm:text-5xl xl:text-6xl">
                                    Turn your raw data into
                                    <span className="block bg-gradient-to-r from-violet-300 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
                                        meaningful insights.
                                    </span>
                                </h2>

                                <p className="mt-7 max-w-lg text-sm leading-7 text-white/55 sm:text-base">
                                    Analytic Studio is an intelligent data analytics
                                    platform designed to simplify dataset cleaning,
                                    processing, visualization, and AI-powered insights
                                    — all in one workspace.
                                </p>

                                <div className="mt-9 flex flex-wrap items-center gap-4">
                                    <button
                                        onClick={() => navigate("/signup")}
                                        className="group flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-violet-100"
                                    >
                                        Explore Platform
                                        <ArrowRight
                                            size={17}
                                            className="transition group-hover:translate-x-1"
                                        />
                                    </button>

                                    <span className="text-xs text-white/40">
                                        Upload. Process. Discover.
                                    </span>
                                </div>

                                {/* PROJECT CAPABILITIES */}
                                <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {[
                                        { icon: Database, label: "Dataset Management" },
                                        { icon: Layers3, label: "Data Processing" },
                                        { icon: BarChart3, label: "Visual Analytics" },
                                    ].map((item, index) => {
                                        const Icon = item.icon;

                                        return (
                                            <div
                                                key={index}
                                                className="rounded-2xl border border-white/10 bg-white/[0.045] p-4 transition hover:border-violet-400/30 hover:bg-white/[0.08]"
                                            >
                                                <Icon
                                                    size={19}
                                                    className="mb-3 text-violet-300"
                                                />
                                                <p className="text-xs leading-5 text-white/65">
                                                    {item.label}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* RIGHT GRID - ANALYTICS UI PREVIEW */}
                        <div className="relative">
                            <div className="absolute inset-8 rounded-full bg-violet-600/20 blur-[100px]" />

                            <div className="relative overflow-hidden rounded-[30px] border border-white/15 bg-[#111116]/65 p-4 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-6">

                                {/* MOCK DASHBOARD HEADER */}
                                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                                    <div>
                                        <p className="text-xs text-white/40">
                                            ANALYTIC WORKSPACE
                                        </p>
                                        <h3 className="mt-1 text-lg font-semibold">
                                            Dataset Overview
                                        </h3>
                                    </div>

                                    <div className="flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                        <span className="text-[10px] text-emerald-300">
                                            Processed
                                        </span>
                                    </div>
                                </div>

                                {/* KPI CARDS */}
                                <div className="mt-5 grid grid-cols-3 gap-3">
                                    {[
                                        { label: "Total Rows", value: "12.8K", icon: Database },
                                        { label: "Columns", value: "24", icon: Layers3 },
                                        { label: "Data Quality", value: "98.4%", icon: CheckCircle2 },
                                    ].map((item, index) => {
                                        const Icon = item.icon;

                                        return (
                                            <div
                                                key={index}
                                                className="rounded-2xl border border-white/10 bg-white/[0.045] p-3 sm:p-4"
                                            >
                                                <Icon size={16} className="text-violet-300" />
                                                <p className="mt-3 text-lg font-semibold sm:text-xl">
                                                    {item.value}
                                                </p>
                                                <p className="mt-1 text-[10px] text-white/40 sm:text-xs">
                                                    {item.label}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* CHART PREVIEW */}
                                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-medium">
                                                Data Analytics
                                            </h4>
                                            <p className="mt-1 text-[10px] text-white/40">
                                                Dataset performance overview
                                            </p>
                                        </div>
                                        <ChartNoAxesCombined
                                            size={19}
                                            className="text-violet-300"
                                        />
                                    </div>

                                    <div className="mt-7 flex h-36 items-end justify-between gap-2 border-b border-l border-white/10 px-2">
                                        {[38, 65, 48, 82, 57, 94, 72, 100, 68, 86, 60, 90].map(
                                            (height, index) => (
                                                <div
                                                    key={index}
                                                    className="group relative flex h-full flex-1 items-end"
                                                >
                                                    <div
                                                        style={{ height: `${height}%` }}
                                                        className="w-full rounded-t-md bg-gradient-to-t from-violet-700/60 to-violet-300 transition group-hover:from-violet-500 group-hover:to-white"
                                                    />
                                                </div>
                                            )
                                        )}
                                    </div>

                                    <div className="mt-2 flex justify-between text-[9px] text-white/30">
                                        <span>Jan</span>
                                        <span>Mar</span>
                                        <span>May</span>
                                        <span>Jul</span>
                                        <span>Sep</span>
                                        <span>Dec</span>
                                    </div>
                                </div>

                                {/* BOTTOM CARDS */}
                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                                        <div className="flex items-center gap-2">
                                            <FileSpreadsheet size={16} className="text-violet-300" />
                                            <span className="text-xs text-white/70">
                                                Data Processing
                                            </span>
                                        </div>
                                        <p className="mt-3 text-xs text-white/40">
                                            Cleaning and transformation
                                        </p>
                                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                                            <div className="h-full w-[85%] rounded-full bg-violet-400" />
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-violet-400/20 bg-violet-500/[0.08] p-4">
                                        <div className="flex items-center gap-2">
                                            <BrainCircuit size={16} className="text-violet-300" />
                                            <span className="text-xs text-white/70">
                                                AI Insights
                                            </span>
                                        </div>
                                        <p className="mt-3 text-xs leading-5 text-white/55">
                                            Discover patterns and meaningful data insights.
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-5 text-center text-[10px] tracking-wide text-white/25">
                                    ANALYTIC STUDIO · INTELLIGENT DATA WORKSPACE
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SCROLL INDICATOR */}
                <div className="flex justify-center pb-1">
                    <a
                        href="#workflow"
                        className="flex flex-col items-center gap-2 text-[10px] tracking-[0.25em] text-white/40 transition hover:text-white/80"
                    >
                        SCROLL TO EXPLORE
                        <span className="h-8 w-px bg-gradient-to-b from-violet-400 to-transparent" />
                    </a>
                </div>
            </section>

            {/* SCREEN 2 - WORKFLOW + FOOTER */}
            <section
                id="workflow"
                className="relative z-10 min-h-screen border-t border-white/10 bg-[#08080c]/75 px-5 py-20 backdrop-blur-xl sm:px-8 lg:px-14"
            >
                <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-[1350px] flex-col">

                    {/* WORKFLOW HEADING */}
                    <div className="mb-14 text-center">
                        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs text-violet-200">
                            <Workflow size={14} />
                            Simple Workflow
                        </span>

                        <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-5xl">
                            From raw data to
                            <span className="text-violet-400"> real insights.</span>
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/45">
                            Everything you need to transform your datasets into
                            meaningful information, through one connected workflow.
                        </p>
                    </div>

                    {/* WORKFLOW GRID */}
                    <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {workflow.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.number}
                                    className="group relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-2xl transition duration-300 hover:-translate-y-2 hover:border-violet-400/30 hover:bg-violet-500/[0.07]"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs tracking-widest text-violet-300/70">
                                            {item.number}
                                        </span>

                                        <ArrowUpRight
                                            size={16}
                                            className="text-white/25 transition group-hover:text-violet-300"
                                        />
                                    </div>

                                    <div className="my-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
                                        <Icon
                                            size={25}
                                            className="text-violet-300"
                                        />
                                    </div>

                                    <h3 className="text-base font-semibold">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 text-xs leading-6 text-white/45">
                                        {item.description}
                                    </p>

                                    {index !== workflow.length - 1 && (
                                        <div className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-[#111116] text-white/40 lg:flex">
                                            <ArrowRight size={12} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* BOTTOM CTA */}
                    <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-3xl border border-violet-400/15 bg-gradient-to-r from-violet-600/10 via-white/[0.035] to-indigo-500/10 p-8 backdrop-blur-2xl sm:flex-row sm:p-10">
                        <div>
                            <h3 className="text-2xl font-semibold">
                                Ready to explore your data?
                            </h3>
                            <p className="mt-2 text-sm text-white/45">
                                Start building meaningful insights with Analytic Studio.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/signup")}
                            className="flex shrink-0 items-center gap-3 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold transition hover:bg-violet-500"
                        >
                            Get Started
                            <ArrowRight size={17} />
                        </button>
                    </div>

                    {/* FOOTER */}
                    <footer className="mt-16 border-t border-white/10 pt-7">
                        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                                    <Activity size={18} className="text-violet-300" />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold">
                                        Analytic Studio
                                    </p>
                                    <p className="text-[10px] text-white/35">
                                        Intelligent Data Analytics
                                    </p>
                                </div>
                            </div>

                            <p className="text-xs text-white/35">
                                © {new Date().getFullYear()} Analytic Studio. All rights reserved.
                            </p>

                            <div className="flex items-center gap-4 text-xs text-white/45">
                                <a
                                    href="#home"
                                    className="transition hover:text-white"
                                >
                                    Back to top
                                </a>
                                <button
                                    onClick={() => navigate("/Login")}
                                    className="transition hover:text-white"
                                >
                                    Login
                                </button>
                            </div>
                        </div>
                    </footer>
                </div>
            </section>
        </main>
    );
};

export default LandingPage;
