
import { useState } from "react";
import {
  Sparkles,
  BrainCircuit,
  MessageCircle,
  Send,
  RefreshCw,
  Database,
  Lightbulb,
  AlertCircle,
  Bot,
  User,
  BarChart3,
  WandSparkles,
} from "lucide-react";

import { useDataset } from "../../context/DatasetContext";

import {
  generateAIInsights,
  askDatasetQuestion,
} from "../../services/aiServices";

const suggestedQuestions = [
  "What are the most important patterns in this dataset?",
  "Which columns have missing values or data quality issues?",
  "What trends can you identify in the numerical columns?",
  "What recommendations would improve this dataset?",
];

const formatResponse = (value) => {
  if (value === null || value === undefined) {
    return "No response was returned.";
  }

  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "string" ? item : JSON.stringify(item, null, 2)
      )
      .join("\n\n");
  }

  return JSON.stringify(value, null, 2);
};

const getInsightText = (data) => {
  if (typeof data === "string") return data;

  return (
    data?.insights ??
    data?.analysis ??
    data?.response ??
    data?.result ??
    data?.message ??
    data
  );
};

const getAnswerText = (data) => {
  if (typeof data === "string") return data;

  return (
    data?.answer ??
    data?.response ??
    data?.result ??
    data?.message ??
    data
  );
};

export default function AIInsights() {
  const context = useDataset();

  // Get the active dataset from your existing DatasetContext
  const datasetResponse = context?.datasetResponse;

  const datasetId =
    datasetResponse?.dataset_id ??
    context?.datasetId ??
    context?.activeDatasetId;

  const datasetName =
    datasetResponse?.filename ??
    datasetResponse?.file_name ??
    "Current Dataset";

  const [version, setVersion] = useState("original");

  const [insights, setInsights] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [insightError, setInsightError] = useState("");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const [chatError, setChatError] = useState("");

  // -----------------------------------------
  // GENERATE DATASET INSIGHTS
  // -----------------------------------------

  const handleGenerateInsights = async () => {
    if (!datasetId) {
      setInsightError("Please upload a dataset before generating insights.");
      return;
    }

    try {
      setIsGenerating(true);
      setInsightError("");
      setInsights(null);

      const data = await generateAIInsights(datasetId, version);

      setInsights(formatResponse(getInsightText(data)));
    } catch (error) {
      console.error("AI Insights Error:", error);

      setInsightError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message ||
          "Unable to generate insights. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // -----------------------------------------
  // ASK DATASET QUESTION
  // -----------------------------------------

  const handleAskQuestion = async (customQuestion) => {
    const currentQuestion = (customQuestion ?? question).trim();

    if (!currentQuestion || isAsking) return;

    if (!datasetId) {
      setChatError("Please upload a dataset before asking questions.");
      return;
    }

    setChatError("");
    setQuestion("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: currentQuestion,
      },
    ]);

    try {
      setIsAsking(true);

      const data = await askDatasetQuestion(
        datasetId,
        currentQuestion,
        version
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: formatResponse(getAnswerText(data)),
        },
      ]);
    } catch (error) {
      console.error("AI Question Error:", error);

      setChatError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message ||
          "Unable to get an answer. Please try again."
      );
    } finally {
      setIsAsking(false);
    }
  };

  const handleQuestionSubmit = (event) => {
    event.preventDefault();
    handleAskQuestion();
  };

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090b] text-gray-900 dark:text-white p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-xl bg-violet-100 dark:bg-violet-500/15">
              <Sparkles className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>

            <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              GEMINI AI POWERED
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            AI Insights
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Discover patterns, understand your data and generate intelligent
            recommendations.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">

          <select
            value={version}
            onChange={(event) => setVersion(event.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-sm outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="original">Original Dataset</option>
            <option value="cleaned">Cleaned Dataset</option>
            <option value="processed">Processed Dataset</option>
          </select>

          <button
            onClick={handleGenerateInsights}
            disabled={isGenerating || !datasetId}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <WandSparkles className="w-4 h-4" />
                Generate Insights
              </>
            )}
          </button>

        </div>
      </div>

      {/* DATASET STATUS */}

      <div className="flex items-center gap-3 p-4 mb-7 rounded-2xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.03]">

        <div className="p-3 rounded-xl bg-violet-100 dark:bg-violet-500/15">
          <Database className="w-5 h-5 text-violet-600 dark:text-violet-400" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Active Dataset
          </p>

          <p className="text-sm font-semibold truncate">
            {datasetName}
          </p>
        </div>

        <span className="text-xs px-3 py-1.5 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300">
          {version}
        </span>
      </div>

      {!datasetId && (
        <div className="flex items-center gap-3 p-4 mb-7 rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">
            No active dataset found. Upload a CSV dataset to start using AI
            Insights.
          </p>
        </div>
      )}

      {/* FEATURE CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">

        <FeatureCard
          icon={<BrainCircuit />}
          title="Intelligent Analysis"
          description="Understand your dataset through AI-powered analysis."
        />

        <FeatureCard
          icon={<BarChart3 />}
          title="Pattern Discovery"
          description="Identify trends, relationships and unusual values."
        />

        <FeatureCard
          icon={<Lightbulb />}
          title="Smart Recommendations"
          description="Get practical suggestions to improve data quality."
        />

      </div>

      {/* AI GENERATED INSIGHTS */}

      <section className="mb-8">

        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-violet-500" />

          <h2 className="text-lg font-bold">
            Generated Insights
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#111114] overflow-hidden">

          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-violet-500" />

              <span className="text-sm font-semibold">
                Gemini Analysis
              </span>
            </div>

            <span className="text-xs text-gray-500">
              AI-generated
            </span>
          </div>

          <div className="p-5 sm:p-6 min-h-[220px]">

            {isGenerating && (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="relative mb-5">
                  <div className="w-12 h-12 rounded-full border-4 border-violet-200 dark:border-violet-500/20 border-t-violet-600 animate-spin" />
                  <Sparkles className="w-5 h-5 text-violet-500 absolute inset-0 m-auto" />
                </div>

                <p className="font-semibold text-sm">
                  Analyzing your dataset...
                </p>

                <p className="text-xs text-gray-500 mt-2">
                  Gemini is examining patterns and generating insights.
                </p>
              </div>
            )}

            {!isGenerating && insightError && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />

                <p className="text-sm whitespace-pre-wrap">
                  {insightError}
                </p>
              </div>
            )}

            {!isGenerating && !insightError && !insights && (
              <div className="flex flex-col items-center justify-center text-center py-12">
                <div className="p-4 rounded-2xl bg-violet-100 dark:bg-violet-500/10 mb-4">
                  <BrainCircuit className="w-8 h-8 text-violet-600 dark:text-violet-400" />
                </div>

                <h3 className="font-semibold mb-2">
                  Ready to analyze your data?
                </h3>

                <p className="text-sm text-gray-500 max-w-md">
                  Select a dataset version and click Generate Insights to
                  receive an AI-powered report about your data.
                </p>
              </div>
            )}

            {!isGenerating && !insightError && insights && (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                  {insights}
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* ASK YOUR DATASET */}

      <section>

        <div className="flex items-center gap-2 mb-4">
          <MessageCircle className="w-5 h-5 text-violet-500" />

          <h2 className="text-lg font-bold">
            Ask Your Dataset
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#111114] overflow-hidden">

          {/* CHAT HEADER */}

          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 dark:border-white/10">
            <div className="p-2 rounded-xl bg-violet-100 dark:bg-violet-500/15">
              <Bot className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Analytic Studio AI Assistant
              </p>

              <p className="text-xs text-gray-500">
                Ask questions about your selected dataset
              </p>
            </div>
          </div>

          {/* CHAT MESSAGES */}

          <div className="p-5 space-y-5 max-h-[480px] overflow-y-auto">

            {messages.length === 0 && (
              <div className="text-center py-7">
                <div className="inline-flex p-4 rounded-2xl bg-violet-100 dark:bg-violet-500/10 mb-4">
                  <MessageCircle className="w-7 h-7 text-violet-600 dark:text-violet-400" />
                </div>

                <h3 className="font-semibold mb-2">
                  What would you like to know?
                </h3>

                <p className="text-sm text-gray-500 mb-6">
                  Ask Gemini anything about your dataset.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                  {suggestedQuestions.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => handleAskQuestion(item)}
                      disabled={isAsking || !datasetId}
                      className="p-3 rounded-xl border border-gray-200 dark:border-white/10 text-xs text-gray-600 dark:text-gray-300 hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition text-left disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-violet-500 mb-2" />
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${
                    message.role === "user"
                      ? "bg-gray-200 dark:bg-white/10"
                      : "bg-violet-100 dark:bg-violet-500/15"
                  }`}
                >
                  {message.role === "user" ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-4 ${
                    message.role === "user"
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100 dark:bg-white/[0.05] text-gray-800 dark:text-gray-200"
                  }`}
                >
                  <p className="text-sm leading-6 whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}

            {isAsking && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-violet-600" />
                </div>

                <div className="bg-gray-100 dark:bg-white/[0.05] rounded-xl px-4 py-3 text-sm text-gray-500">
                  Gemini is thinking...
                </div>
              </div>
            )}

            {chatError && (
              <div className="text-sm text-red-500 whitespace-pre-wrap">
                {chatError}
              </div>
            )}

          </div>

          {/* CHAT INPUT */}

          <form
            onSubmit={handleQuestionSubmit}
            className="p-4 border-t border-gray-200 dark:border-white/10"
          >
            <div className="flex items-center gap-2 p-2 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#09090b] focus-within:ring-2 focus-within:ring-violet-500">

              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask something about your dataset..."
                disabled={isAsking || !datasetId}
                className="flex-1 min-w-0 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!question.trim() || isAsking || !datasetId}
                className="p-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>

            </div>

            <p className="text-[11px] text-gray-400 mt-2 text-center">
              AI-generated responses may contain inaccuracies. Verify
              important findings against your data.
            </p>
          </form>

        </div>
      </section>

    </div>
  );
}

// -----------------------------------------
// REUSABLE FEATURE CARD
// -----------------------------------------

function FeatureCard({ icon, title, description }) {
  return (
    <div className="p-5 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#111114] hover:border-violet-400 dark:hover:border-violet-500/40 transition">
      <div className="inline-flex p-3 rounded-xl bg-violet-100 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 mb-4">
        {icon}
      </div>

      <h3 className="font-semibold text-sm mb-2">
        {title}
      </h3>

      <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}
