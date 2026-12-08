import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { reviewCode } from "../services/reviewService";
import DashboardLayout from "../layouts/DashboardLayout";
import { Bot } from "lucide-react";
import { getHistory } from "../services/historyService";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import GithubPanel from "../components/GithubPanel";
import StatsCard from "../components/StatsCard";
import ReviewResults from "../components/ReviewResults";
import {
  LANGUAGE_OPTIONS,
  detectLanguageFromPath,
} from "../utils/language";

const Dashboard = () => {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState(null);
  const { user } = useContext(AuthContext);
  const [originalCode, setOriginalCode] = useState("");

  const [stats, setStats] = useState({
    reviews: 0,
    averageScore: 0,
    issues: 0,
  });
  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getHistory();

      const reviews = data.reviews;

      const averageScore =
        reviews.reduce((sum, review) => sum + review.score, 0) /
        (reviews.length || 1);

      const totalIssues = reviews.reduce(
        (count, review) =>
          count +
          review.result.bugs.length +
          review.result.performance.length +
          review.result.security.length +
          review.result.cleanCode.length,
        0,
      );

      setStats({
        reviews: reviews.length,
        averageScore: averageScore.toFixed(1),
        issues: totalIssues,
      });
    } catch (error) {
      console.log(error);
    }
  };
  const handleReview = async () => {
    setError("");

    if (!code.trim()) {
      setError("Please enter or load some code to review.");
      return;
    }
    try {
      setLoading(true);
      setOriginalCode(code);

      const result = await reviewCode(code);

      setReview(result.review.result);
      await loadStats();
    } catch (err) {
      console.log(err);
      setError(
        err.response?.data?.message ||
          "Failed to analyze code. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <h1 className="text-2xl md:text-4xl font-bold">
          Welcome back, {user?.name}
        </h1>

        <p className="text-zinc-400 mt-2 mb-1">
          Review your code with AI-powered insights.
        </p>

        <StatsCard stats={stats} />

        <GithubPanel
          setCode={setCode}
          setOriginalCode={setOriginalCode}
          onFileSelect={(filePath) =>
            setLanguage(detectLanguageFromPath(filePath))
          }
        />

        <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 border-b-0 rounded-t-2xl px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
          </div>

          <select
            aria-label="Editor language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-2.5 py-1 text-sm text-zinc-200 focus:outline-none focus:border-blue-500"
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="text-sm text-zinc-500">
            {typeof code === "string" ? code.split("\n").length : 0} Lines
          </div>
        </div>

        <div className="h-[250px] md:h-[400px] overflow-hidden rounded-b-2xl border border-zinc-800">
          <Editor
            height="100%"
            language={language}
            theme="vs-dark"
            value={typeof code === "string" ? code : ""}
            onChange={(v) => {
              if (error) setError("");
              setCode(v || "");
            }}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        <button
          onClick={handleReview}
          disabled={loading}
          className="
            mt-6
            w-full md:w-auto
            flex
            justify-center
            items-center
            gap-2
           bg-blue-600
           hover:bg-blue-700
            hover:scale-105
            transition-all
            px-6
            py-3
            rounded-xl
            font-medium
            shadow-lg
            shadow-blue-500/20
          "
        >
          <Bot size={18} />

          {loading ? "Analyzing..." : "AI Review Code"}
        </button>

        {!review && (
          <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-10">
            <h2 className="text-2xl font-bold mb-4">🚀 Ready to review code</h2>

            <p className="text-zinc-400 mb-6">
              Paste your code into the editor and get instant AI-powered
              feedback.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-zinc-800 rounded-xl p-4">🐛 Bug Detection</div>

              <div className="bg-zinc-800 rounded-xl p-4">
                🔒 Security Review
              </div>

              <div className="bg-zinc-800 rounded-xl p-4">
                ⚡ Performance Analysis
              </div>

              <div className="bg-zinc-800 rounded-xl p-4">
                🧹 Clean Code Suggestions
              </div>
            </div>
          </div>
        )}

        <ReviewResults
          review={review}
          originalCode={originalCode}
          onReplace={() => setCode(review?.refactoredCode || "")}
          language={language}
        />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
