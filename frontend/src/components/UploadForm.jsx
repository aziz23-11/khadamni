import React, { useState, useRef } from "react";
import { submitAnalysis, fetchJobFromUrl } from "../api/analyze";
import { useAuth } from "../context/AuthContext";

export default function UploadForm({ onResult }) {
  const { user } = useAuth();
  const [inputMode, setInputMode] = useState("text"); // "text" | "url"
  const [jobText, setJobText] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [cvFile, setCvFile] = useState(null);
  const [useSavedCv, setUseSavedCv] = useState(!!user?.cv_filename);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const jobCardRef = useRef(null);

  function handleFileSelect(file) {
    if (!file) return;
    const validTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }
    setError(null);
    setUseSavedCv(false);
    setCvFile(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files[0]);
  }

  async function resolveJobText() {
    if (inputMode === "text") {
      if (!jobText.trim()) throw new Error("Please paste the job description.");
      return jobText.trim();
    }
    if (!jobUrl.trim()) throw new Error("Please paste a LinkedIn job URL.");
    try {
      const fetched = await fetchJobFromUrl(jobUrl.trim());
      if (!fetched) throw new Error("empty");
      return fetched;
    } catch {
      throw new Error(
        "Couldn't fetch that job page automatically. Please switch to 'Paste text' and paste the description manually."
      );
    }
  }

  async function handleSubmit() {
    setError(null);
    if (!cvFile && !useSavedCv) {
      setError("Please upload your CV.");
      return;
    }
    setLoading(true);
    try {
      const resolvedJobText = await resolveJobText();
      const result = await submitAnalysis(useSavedCv ? null : cvFile, resolvedJobText);
      onResult(result);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function scrollToJobCard() {
    jobCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="pb-16">
      {/* ---------- Hero ---------- */}
      <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10 mb-6">
        <div className="grid sm:grid-cols-2 gap-8">
          <div>
            <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-8">
              <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
                How It Work......
              </p>
            </div>

            <h1 className="font-display text-white text-4xl sm:text-5xl leading-[0.95] mb-8 [text-shadow:0_0_30px_rgba(60,155,255,0.35)]">
              CHECK
              <br />
              IF YOU ARE
              <br />
              FIT FOR THE JOB
            </h1>

            <button
              type="button"
              onClick={scrollToJobCard}
              className="btn-outline-glow text-sm font-bold uppercase tracking-wide px-6 py-3 rounded-full"
            >
              Try it now
            </button>
          </div>

          <div className="flex flex-col justify-between">
            <p className="text-white/85 text-base sm:text-lg leading-[1.8]">
              <span className="font-bold text-white">KHADAMNI</span> analyzes how well a
              candidate&rsquo;s CV matches a job offer. You paste the job
              description and upload your CV in PDF or DOCX format, and we compute
              a compatibility percentage, sub-scores, skill chips, and feedback all
              displayed instantly on a clean interface.
            </p>

            <h2 className="font-display text-white text-xl sm:text-2xl leading-tight text-right mt-8 [text-shadow:0_0_30px_rgba(60,155,255,0.35)]">
              WHAT ARE YOU
              <br />
              WAITING FOR ?
            </h2>
          </div>
        </div>
      </section>

      <hr className="border-white/10 mb-6" />

      {/* ---------- Job Offer + CV cards ---------- */}
      <div ref={jobCardRef} id="job-offer-section" className="grid sm:grid-cols-2 gap-4 mb-6">
        {/* Job Offer card */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <p className="font-display text-white text-base tracking-wide">Job Offer</p>
            <div className="flex gap-1 text-[11px] font-bold uppercase">
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className={`px-3 py-1.5 rounded-md border transition-colors ${
                  inputMode === "text"
                    ? "btn-glow border-transparent text-white"
                    : "border-white/25 text-white/60 hover:border-white/50"
                }`}
              >
                Paste
              </button>
              <button
                type="button"
                onClick={() => setInputMode("url")}
                className={`px-3 py-1.5 rounded-md border transition-colors ${
                  inputMode === "url"
                    ? "btn-glow border-transparent text-white"
                    : "border-white/25 text-white/60 hover:border-white/50"
                }`}
              >
                URL
              </button>
            </div>
          </div>

          {inputMode === "text" ? (
            <textarea
              rows={8}
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder="Paste the job offer here...."
              className="w-full flex-1 text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md resize-none"
            />
          ) : (
            <input
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="https://www.linkedin.com/jobs/view/..."
              className="w-full text-sm p-3 bg-white/5 text-white placeholder-white/40 border border-white/20 rounded-md"
            />
          )}
        </div>

        {/* CV card */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col">
          <p className="font-display text-white text-base tracking-wide mb-3">Your CV</p>

          {user?.cv_filename && useSavedCv ? (
            <div className="flex-1 border border-white/25 rounded-md py-10 px-4 text-center flex flex-col items-center justify-center gap-1">
              <p className="text-[11px] uppercase tracking-widest text-white/40">Using saved CV</p>
              <p className="text-sm text-white font-semibold break-all mb-3">{user.cv_filename}</p>
              <button
                type="button"
                onClick={() => {
                  setUseSavedCv(false);
                  fileInputRef.current.click();
                }}
                className="btn-outline-glow text-xs font-bold uppercase tracking-wide px-4 py-2 rounded-md"
              >
                Use a different file
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex-1 border border-dashed rounded-md py-10 px-4 text-center flex flex-col items-center justify-center transition-colors ${
                isDragging ? "border-[#5aa4f5] bg-[#1c6fe0]/10" : "border-white/25"
              }`}
            >
              {cvFile ? (
                <p className="text-sm text-white font-semibold break-all">{cvFile.name}</p>
              ) : (
                <>
                  <p className="text-sm text-white mb-1">Drag and drop your CV here</p>
                  <p className="text-xs text-white/40 mb-4">PDF or DOCX, up to 10 MB</p>
                </>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="btn-outline-glow text-xs font-bold uppercase tracking-wide px-4 py-2 rounded-md"
              >
                {cvFile ? "Change file" : "Browse file"}
              </button>
              {user?.cv_filename && (
                <button
                  type="button"
                  onClick={() => {
                    setCvFile(null);
                    setUseSavedCv(true);
                  }}
                  className="text-[11px] font-semibold text-white/50 hover:text-white mt-3 underline underline-offset-2"
                >
                  Use my saved CV instead
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files[0])}
              />
            </div>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full disabled:opacity-50"
      >
        {loading ? "Analyzing..." : "Analyze compatibility"}
      </button>
    </div>
  );
}
