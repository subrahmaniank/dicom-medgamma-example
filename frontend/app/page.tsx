"use client";

import { useState } from "react";
import { analyzeDicom, AnalysisResult } from "@/lib/api";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const data = await analyzeDicom(file);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans selection:bg-teal-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <header className="text-center space-y-4">
          <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
            MedGamma DICOM Analyzer
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Advanced medical image analysis powered by MedGamma LLM. Upload a DICOM file to get instant classification and diagnosis.
          </p>
        </header>

        {/* Upload Section */}
        <section className="flex flex-col items-center justify-center space-y-6">
          <div className="w-full max-w-xl">
            <label
              htmlFor="dicom-upload"
              className={`
                flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer
                transition-all duration-300 ease-in-out
                ${file
                  ? "border-teal-500/50 bg-teal-500/5"
                  : "border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-800/50"
                }
              `}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className={`w-12 h-12 mb-4 ${file ? "text-teal-400" : "text-slate-500"}`} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
                </svg>
                <p className="mb-2 text-sm text-slate-400">
                  <span className="font-semibold">{file ? file.name : "Click to upload"}</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500">DICOM files (.dcm)</p>
              </div>
              <input
                id="dicom-upload"
                type="file"
                accept=".dcm,.dicom"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className={`
              px-8 py-4 rounded-full font-bold text-lg shadow-lg transition-all transform hover:scale-105 active:scale-95
              ${!file || loading
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-gradient-to-r from-teal-500 to-blue-600 text-white hover:shadow-teal-500/25"
              }
            `}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing...
              </span>
            ) : (
              "Analyze Image"
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              {error}
            </div>
          )}
        </section>

        {/* Results Section */}
        {result && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Image Card */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm">
              <h2 className="text-2xl font-bold mb-6 text-slate-200 flex items-center gap-2">
                <span className="w-2 h-8 bg-teal-500 rounded-full"></span>
                Medical Image
              </h2>
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black border border-slate-800 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.image_base64}
                  alt="DICOM Scan"
                  className="object-contain w-full h-full"
                />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                {Object.entries(result.metadata).map(([key, value]) => (
                  <div key={key} className="bg-slate-950/50 p-3 rounded-lg border border-slate-800/50">
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">{key}</p>
                    <p className="text-sm text-slate-300 font-mono truncate" title={value}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Report Card */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm flex flex-col">
              <h2 className="text-2xl font-bold mb-6 text-slate-200 flex items-center gap-2">
                <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
                Analysis Report
              </h2>
              <div className="flex-grow bg-slate-950/30 rounded-xl p-6 border border-slate-800/50 overflow-y-auto max-h-[600px] shadow-inner">
                <div className="prose prose-invert prose-slate max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-slate-300 leading-relaxed">
                    {result.analysis}
                  </pre>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="text-xs text-slate-600">
                  Generated by MedGamma. Verify with a medical professional.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
