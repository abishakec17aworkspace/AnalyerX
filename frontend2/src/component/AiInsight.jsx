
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
  FileText,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import { useDataset } from "../context/DatasetContext";

import {
  generateAIInsights,
  askDatasetQuestion,
} from "../services/aiServices";

// --------------------------------------------------
// SUGGESTED QUESTIONS
// --------------------------------------------------

const suggestedQuestions = [
  "What are the most important patterns in this dataset?",
  "Which columns have missing values or data quality issues?",
  "What trends can you identify in the numerical columns?",
  "What recommendations would improve this dataset?",
];

// --------------------------------------------------
// RESPONSE HELPERS
// --------------------------------------------------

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
        typeof item === "string"
          ? item
          : JSON.stringify(item, null, 2)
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

// --------------------------------------------------
// INLINE MARKDOWN FORMATTER
// Supports bold, italic and inline code.
// --------------------------------------------------

function renderInline(text) {
  const parts = text.split(
    /(\*\*.*?\*\*|`.*?`|\*.*?\*)/g
  );

  return parts.map((part, index) => {
    if (
      part.startsWith("**") &&
      part.endsWith("**")
    ) {
      return (
        <strong
          key={index}
          className="font-semibold text-gray-950 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (
      part.startsWith("`") &&
      part.endsWith("`")
    ) {
      return (
        <code
          key={index}
          className="rounded-md bg-violet-100 px-1.5 py-0.5 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (
      part.startsWith("*") &&
      part.endsWith("*")
    ) {
      return (
        <em key={index}>
          {part.slice(1, -1)}
        </em>
      );
    }

    return part;
  });
}

// --------------------------------------------------
// AI RESPONSE FORMATTER
// Converts Gemini Markdown into readable UI.
// --------------------------------------------------

function FormattedAIResponse({ content }) {
  if (!content) return null;

  const lines = content
    .replace(/\r/g, "")
    .split("\n");

  const blocks = [];

  let index = 0;

  const isListItem = (line) =>
    /^\s*[-*•]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line);

  while (index < lines.length) {
    const currentLine = lines[index].trim();

    if (!currentLine) {
      index++;
      continue;
    }

    // HEADINGS

    if (/^#{1,3}\s+/.test(currentLine)) {
      const headingLevel =
        currentLine.match(/^#{1,3}/)[0].length;

      blocks.push({
        type: "heading",
        level: headingLevel,
        text: currentLine.replace(/^#{1,3}\s+/, ""),
      });

      index++;
      continue;
    }

    // BULLET AND NUMBERED LISTS

    if (isListItem(currentLine)) {
      const ordered =
        /^\d+[.)]\s+/.test(currentLine);

      const items = [];

      while (
        index < lines.length &&
        isListItem(lines[index].trim())
      ) {
        const item = lines[index]
          .trim()
          .replace(
            ordered
              ? /^\d+[.)]\s+/
              : /^[-*•]\s+/,
            ""
          );

        items.push(item);
        index++;
      }

      blocks.push({
        type: "list",
        ordered,
        items,
      });

      continue;
    }

    // BLOCKQUOTES

    if (currentLine.startsWith(">")) {
      blocks.push({
        type: "quote",
        text: currentLine.replace(/^>\s?/, ""),
      });

      index++;
      continue;
    }

    // PARAGRAPHS

    const paragraph = [currentLine];

    index++;

    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^#{1,3}\s+/.test(lines[index].trim()) &&
      !isListItem(lines[index].trim()) &&
      !lines[index].trim().startsWith(">")
    ) {
      paragraph.push(lines[index].trim());
      index++;
    }

    blocks.push({
      type: "paragraph",
      text: paragraph.join(" "),
    });
  }

  return (
    <div className="space-y-5 text-sm leading-7 text-gray-700 dark:text-gray-300">

      {blocks.map((block, blockIndex) => {
        // HEADING

        if (block.type === "heading") {
          return (
            <div key={blockIndex} className="pt-2">

              <h3 className="flex items-center gap-2 border-b border-gray-200 pb-3 text-base font-bold text-gray-950 dark:border-white/10 dark:text-white">

                <span className="h-5 w-1 rounded-full bg-violet-500" />

                {renderInline(block.text)}

              </h3>

            </div>
          );
        }

        // LIST

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";

          return (
            <ListTag
              key={blockIndex}
              className={`space-y-2 pl-6 ${
                block.ordered
                  ? "list-decimal"
                  : "list-disc"
              } marker:text-violet-500`}
            >

              {block.items.map((item, itemIndex) => (
                <li
                  key={itemIndex}
                  className="pl-1 leading-7"
                >
                  {renderInline(item)}
                </li>
              ))}

            </ListTag>
          );
        }

        // QUOTE

        if (block.type === "quote") {
          return (
            <blockquote
              key={blockIndex}
              className="rounded-r-xl border-l-4 border-violet-500 bg-violet-50 px-4 py-3 text-gray-700 dark:bg-violet-500/10 dark:text-gray-300"
            >
              {renderInline(block.text)}
            </blockquote>
          );
        }

        // PARAGRAPH

        return (
          <p
            key={blockIndex}
            className="leading-7"
          >
            {renderInline(block.text)}
          </p>
        );
      })}

    </div>
  );
}

// --------------------------------------------------
// MAIN AI INSIGHTS COMPONENT
// --------------------------------------------------

export default function AiInsight() {
  const context = useDataset();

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

  // ------------------------------------------------
  // GENERATE DATASET INSIGHTS
  // ------------------------------------------------

  const handleGenerateInsights = async () => {
    if (!datasetId) {
      setInsightError(
        "Please upload a dataset before generating insights."
      );
      return;
    }

    try {
      setIsGenerating(true);
      setInsightError("");
      setInsights(null);

      const data = await generateAIInsights(
        datasetId,
        version
      );

      setInsights(
        formatResponse(getInsightText(data))
      );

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

  // ------------------------------------------------
  // ASK DATASET QUESTION
  // ------------------------------------------------

  const handleAskQuestion = async (customQuestion) => {
    const currentQuestion = (
      customQuestion ?? question
    ).trim();

    if (!currentQuestion || isAsking) return;

    if (!datasetId) {
      setChatError(
        "Please upload a dataset before asking questions."
      );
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

  // ------------------------------------------------
  // MAIN UI
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-white p-4 text-gray-900 dark:bg-[#09090b] dark:text-white sm:p-6 lg:p-8">

      {/* ------------------------------------------ */}
      {/* HEADER */}
      {/* ------------------------------------------ */}

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="mb-2 flex items-center gap-2">

            <div className="rounded-xl bg-violet-100 p-2 dark:bg-violet-500/15">
              <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>

            <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              GEMINI AI POWERED
            </span>

          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            AI Insights
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 dark:text-gray-400">
            Discover meaningful patterns, understand your
            dataset and receive intelligent recommendations
            through AI-powered analysis.
          </p>

        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          <select
            value={version}
            onChange={(event) => setVersion(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500 dark:border-white/10 dark:bg-[#18181b]"
          >
            <option value="original">
              Original Dataset
            </option>

            <option value="cleaned">
              Cleaned Dataset
            </option>

            <option value="processed">
              Processed Dataset
            </option>
          </select>

          <button
            onClick={handleGenerateInsights}
            disabled={isGenerating || !datasetId}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {isGenerating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <WandSparkles className="h-4 w-4" />
                Generate Insights
              </>
            )}

          </button>

        </div>

      </div>

      {/* ------------------------------------------ */}
      {/* ACTIVE DATASET */}
      {/* ------------------------------------------ */}

      <div className="mb-7 flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">

        <div className="rounded-xl bg-violet-100 p-3 dark:bg-violet-500/15">
          <Database className="h-5 w-5 text-violet-600 dark:text-violet-400" />
        </div>

        <div className="min-w-0 flex-1">

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Active Dataset
          </p>

          <p className="truncate text-sm font-semibold">
            {datasetName}
          </p>

        </div>

        <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-medium capitalize text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
          {version}
        </span>

      </div>

      {/* NO DATASET WARNING */}

      {!datasetId && (
        <div className="mb-7 flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">

          <AlertCircle className="h-5 w-5 shrink-0" />

          <p className="text-sm">
            No active dataset found. Upload a CSV dataset
            to start using AI Insights.
          </p>

        </div>
      )}

      {/* ------------------------------------------ */}
      {/* FEATURE CARDS */}
      {/* ------------------------------------------ */}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <FeatureCard
          icon={<BrainCircuit />}
          title="Intelligent Analysis"
          description="Understand your dataset through AI-powered analysis and clear explanations."
        />

        <FeatureCard
          icon={<BarChart3 />}
          title="Pattern Discovery"
          description="Identify meaningful trends, relationships and unusual values."
        />

        <FeatureCard
          icon={<Lightbulb />}
          title="Smart Recommendations"
          description="Get practical suggestions to improve data quality and analysis."
        />

      </div>

      {/* ------------------------------------------ */}
      {/* GENERATED INSIGHTS */}
      {/* ------------------------------------------ */}

      <section className="mb-8">

        <div className="mb-4 flex items-center gap-2">

          <Sparkles className="h-5 w-5 text-violet-500" />

          <h2 className="text-lg font-bold">
            Generated Insights
          </h2>

        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#111114]">

          {/* INSIGHT HEADER */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-white/10">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-violet-100 p-2 dark:bg-violet-500/15">
                <Bot className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              </div>

              <div>

                <p className="text-sm font-semibold">
                  Gemini Analysis
                </p>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Dataset intelligence report
                </p>

              </div>

            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-500 dark:bg-white/[0.05] dark:text-gray-400">
              AI-generated
            </span>

          </div>

          {/* INSIGHT CONTENT */}

          <div className="min-h-[220px] p-5 sm:p-7">

            {/* LOADING */}

            {isGenerating && (
              <div className="flex flex-col items-center justify-center py-16">

                <div className="relative mb-5">

                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600 dark:border-violet-500/20 dark:border-t-violet-400" />

                  <Sparkles className="absolute inset-0 m-auto h-5 w-5 text-violet-500" />

                </div>

                <p className="text-sm font-semibold">
                  Analyzing your dataset...
                </p>

                <p className="mt-2 max-w-sm text-center text-xs leading-5 text-gray-500 dark:text-gray-400">
                  Gemini is examining your data, identifying
                  patterns and preparing recommendations.
                </p>

              </div>
            )}

            {/* ERROR */}

            {!isGenerating && insightError && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">

                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                <div>
                  <p className="text-sm font-semibold">
                    Analysis could not be completed
                  </p>

                  <p className="mt-1 text-sm leading-6">
                    {insightError}
                  </p>
                </div>

              </div>
            )}

            {/* EMPTY STATE */}

            {!isGenerating && !insightError && !insights && (
              <div className="flex flex-col items-center justify-center py-14 text-center">

                <div className="mb-4 rounded-2xl bg-violet-100 p-4 dark:bg-violet-500/10">
                  <BrainCircuit className="h-8 w-8 text-violet-600 dark:text-violet-400" />
                </div>

                <h3 className="mb-2 text-base font-semibold">
                  Ready to analyze your data?
                </h3>

                <p className="max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                  Select a dataset version and generate an
                  intelligent report with key findings,
                  patterns and practical recommendations.
                </p>

                <button
                  onClick={handleGenerateInsights}
                  disabled={!datasetId}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  Start Analysis
                </button>

              </div>
            )}

            {/* FORMATTED AI RESPONSE */}

            {!isGenerating && !insightError && insights && (
              <div className="space-y-5">

                <div className="flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 p-4 dark:border-violet-500/20 dark:bg-violet-500/[0.07]">

                  <div className="rounded-xl bg-violet-100 p-2 dark:bg-violet-500/15">
                    <CheckCircle2 className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                  </div>

                  <div>

                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Your dataset analysis is ready
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Review the findings and recommendations below.
                    </p>

                  </div>

                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 dark:border-white/10 dark:bg-white/[0.02] sm:p-7">

                  <FormattedAIResponse content={insights} />

                </div>

              </div>
            )}

          </div>

        </div>

      </section>

      {/* ------------------------------------------ */}
      {/* ASK YOUR DATASET */}
      {/* ------------------------------------------ */}

      <section>

        <div className="mb-4 flex items-center gap-2">

          <MessageCircle className="h-5 w-5 text-violet-500" />

          <h2 className="text-lg font-bold">
            Ask Your Dataset
          </h2>

        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#111114]">

          {/* CHAT HEADER */}

          <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4 dark:border-white/10">

            <div className="rounded-xl bg-violet-100 p-2 dark:bg-violet-500/15">
              <Bot className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>

            <div>

              <p className="text-sm font-semibold">
                Analytic Studio AI Assistant
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Ask questions about your selected dataset
              </p>

            </div>

            <div className="ml-auto flex items-center gap-2">

              <span className="h-2 w-2 rounded-full bg-green-500" />

              <span className="text-xs text-gray-500">
                Assistant
              </span>

            </div>

          </div>

          {/* CHAT MESSAGES */}

          <div className="max-h-[560px] space-y-5 overflow-y-auto p-5 sm:p-6">

            {/* INITIAL CHAT STATE */}

            {messages.length === 0 && (
              <div className="py-7 text-center">

                <div className="mb-4 inline-flex rounded-2xl bg-violet-100 p-4 dark:bg-violet-500/10">
                  <MessageCircle className="h-7 w-7 text-violet-600 dark:text-violet-400" />
                </div>

                <h3 className="mb-2 font-semibold">
                  What would you like to know?
                </h3>

                <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                  Ask questions and explore your dataset
                  with your AI assistant.
                </p>

                {/* SUGGESTED QUESTIONS */}

                <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-2">

                  {suggestedQuestions.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => handleAskQuestion(item)}
                      disabled={isAsking || !datasetId}
                      className="group rounded-xl border border-gray-200 p-4 text-left transition hover:border-violet-400 hover:bg-violet-50 dark:border-white/10 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
                    >

                      <div className="mb-2 flex items-center justify-between">

                        <Sparkles className="h-4 w-4 text-violet-500" />

                        <ChevronRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-1 group-hover:text-violet-500" />

                      </div>

                      <p className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                        {item}
                      </p>

                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* CHAT HISTORY */}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >

                {/* AVATAR */}

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    message.role === "user"
                      ? "bg-gray-200 dark:bg-white/10"
                      : "bg-violet-100 dark:bg-violet-500/15"
                  }`}
                >

                  {message.role === "user" ? (
                    <User className="h-4 w-4 text-gray-700 dark:text-gray-300" />
                  ) : (
                    <Bot className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  )}

                </div>

                {/* MESSAGE CONTENT */}

                <div
                  className={`min-w-0 max-w-[90%] rounded-2xl p-4 sm:max-w-[85%] ${
                    message.role === "user"
                      ? "bg-violet-600 text-white"
                      : "border border-gray-200 bg-gray-50 text-gray-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-200"
                  }`}
                >

                  <p className="mb-2 text-[11px] font-semibold opacity-60">
                    {message.role === "user"
                      ? "You"
                      : "Analytic Studio AI"}
                  </p>

                  {message.role === "assistant" ? (
                    <FormattedAIResponse
                      content={message.content}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap text-sm leading-6">
                      {message.content}
                    </p>
                  )}

                </div>

              </div>
            ))}

            {/* AI THINKING */}

            {isAsking && (
              <div className="flex items-center gap-3">

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-500/15">
                  <Bot className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-white/10 dark:bg-white/[0.05]">

                  <div className="flex items-center gap-2">

                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-violet-500" />

                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Analyzing your question...
                    </span>

                  </div>

                </div>

              </div>
            )}

            {/* CHAT ERROR */}

            {chatError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">

                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

                <p>{chatError}</p>

              </div>
            )}

          </div>

          {/* CHAT INPUT */}

          <form
            onSubmit={handleQuestionSubmit}
            className="border-t border-gray-200 p-4 dark:border-white/10 sm:p-5"
          >

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2 transition focus-within:ring-2 focus-within:ring-violet-500 dark:border-white/10 dark:bg-[#09090b]">

              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask something about your dataset..."
                disabled={isAsking || !datasetId}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={
                  !question.trim() ||
                  isAsking ||
                  !datasetId
                }
                className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
              >

                <Send className="h-4 w-4" />

                <span className="hidden text-xs font-medium sm:inline">
                  Send
                </span>

              </button>

            </div>

            <p className="mt-3 text-center text-[11px] text-gray-400">
              AI-generated responses may contain inaccuracies.
              Verify important findings against your data.
            </p>

          </form>

        </div>

      </section>

    </div>
  );
}

// --------------------------------------------------
// REUSABLE FEATURE CARD
// --------------------------------------------------

function FeatureCard({ icon, title, description }) {
  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400 dark:border-white/10 dark:bg-[#111114] dark:hover:border-violet-500/40">

      <div className="mb-4 inline-flex rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">

        {icon}

      </div>

      <h3 className="mb-2 text-sm font-semibold">
        {title}
      </h3>

      <p className="text-xs leading-6 text-gray-500 dark:text-gray-400">
        {description}
      </p>

    </div>
  );
}
