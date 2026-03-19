"use client";
import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Generate user UUID
  useEffect(() => {
    let uuid = localStorage.getItem("user_uuid");
    if (!uuid) {
      uuid = uuidv4();
      localStorage.setItem("user_uuid", uuid);
    }
  }, []);

  const analyzeWebsite = async () => {
    if (!url) return;

    setLoading(true);
    setResult(null);

    try {
      const uuid = localStorage.getItem("user_uuid");

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // ✅ IMPORTANT FIX
        },
        body: JSON.stringify({ url, user_uuid: uuid }),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({
        success: false,
        error: "Something went wrong. Please try again.",
      });
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      
      <div className="w-full max-w-2xl bg-white shadow-lg rounded-2xl p-6">
        
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">
          GOODUI SITE OPTIMIZER
        </h1>

        {/* INPUT */}
        <input
          type="text"
          placeholder="Enter website URL (https://example.com)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-black text-gray-800"
        />

        {/* BUTTON */}
        <button
          onClick={analyzeWebsite}
          disabled={loading}
          className={`w-full py-3 rounded-lg transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-black text-white hover:bg-gray-800"
          }`}
        >
          {loading ? "Analyzing..." : "Analyze Website"}
        </button>

        {/* EMPTY STATE */}
        {!result && !loading && (
          <p className="text-gray-500 text-sm mt-4 text-center">
            Enter a website URL and get AI-powered conversion insights
          </p>
        )}

        {/* RESULT */}
        {result && result.success && (
          <div className="mt-6 bg-gray-100 p-5 rounded-xl border border-gray-200">
            
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              AI Analysis
            </h2>

            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {result.analysis}
            </div>

          </div>
        )}

        {/* ERROR */}
        {result && !result.success && (
          <div className="mt-6 bg-red-100 border border-red-300 text-red-700 p-4 rounded-lg">
            <h2 className="font-semibold mb-2">Error</h2>
            <p>{result.error}</p>
          </div>
        )}

      </div>
    </main>
  );
}