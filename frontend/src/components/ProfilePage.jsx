import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchMyAnalyses } from "../api/analyses";
import { fetchMySuggestions } from "../api/suggestions";
import {
  uploadAvatar,
  uploadSavedCv,
  deleteSavedCv,
  downloadSavedCv,
  resolveAssetUrl,
} from "../api/users";
import SkillChip from "./SkillChip";
import { resendVerificationRequest } from "../api/auth";

function scoreColor(percent) {
  if (percent >= 80) return "text-[#8fd0ff] border-[#8fd0ff]/40";
  if (percent >= 60) return "text-amber-300 border-amber-400/50";
  return "text-red-400 border-red-400/50";
}

function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return isoString;
  }
}

function AnalysisCard({ analysis }) {
  const [expanded, setExpanded] = useState(false);
  const {
    job_title,
    final_score,
    matched_skills = [],
    missing_skills = [],
    feedback,
    created_at,
  } = analysis;

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
            {formatDate(created_at)}
          </p>
          <h3 className="font-display text-white text-lg sm:text-xl leading-snug truncate">
            {job_title || "Untitled job offer"}
          </h3>
        </div>
        <div
          className={`shrink-0 border rounded-full w-14 h-14 flex items-center justify-center font-display text-sm ${scoreColor(
            final_score ?? 0
          )}`}
        >
          {final_score != null ? `${Math.round(final_score)}%` : "—"}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white mt-4"
      >
        {expanded ? "Hide details" : "View details"}
      </button>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">
              Matched skills
            </p>
            <div className="flex flex-wrap gap-2">
              {matched_skills.length > 0 ? (
                matched_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} variant="good" />
                ))
              ) : (
                <p className="text-sm text-white/40">None found.</p>
              )}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">
              Missing skills
            </p>
            <div className="flex flex-wrap gap-2">
              {missing_skills.length > 0 ? (
                missing_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} variant="warn" />
                ))
              ) : (
                <p className="text-sm text-white/40">No major gaps.</p>
              )}
            </div>
          </div>

          {feedback && (
            <div>
              <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">
                Feedback
              </p>
              <p className="text-sm text-white/70 leading-relaxed whitespace-pre-line">
                {feedback}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AvatarUploader() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFileSelect(file) {
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Please choose a JPG, PNG, or WEBP image.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const updated = await uploadAvatar(file);
      updateUser(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't upload that image. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const avatarUrl = resolveAssetUrl(user?.avatar_url);

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => fileInputRef.current.click()}
        disabled={uploading}
        className="relative group w-24 h-24 rounded-full overflow-hidden border-2 border-white/20 disabled:opacity-60"
        title="Change profile picture"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Your avatar" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-white/10 flex items-center justify-center font-display text-white text-2xl">
            {(user?.name || "?").trim().charAt(0).toUpperCase()}
          </div>
        )}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-white text-[10px] font-bold uppercase tracking-wide">
            {uploading ? "..." : "Change"}
          </span>
        </div>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files[0])}
      />
      {error && <p className="text-xs text-red-400 max-w-[9rem] text-center">{error}</p>}
    </div>
  );
}

function CvManager() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState(null);

  async function handleFileSelect(file) {
    if (!file) return;
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const updated = await uploadSavedCv(file);
      updateUser(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't save that CV. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    setError(null);
    setRemoving(true);
    try {
      const updated = await deleteSavedCv();
      updateUser(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't remove your CV. Please try again.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="border border-white/10 rounded-xl p-4">
      <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">Saved CV</p>

      {user?.cv_filename ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-white font-semibold break-all">{user.cv_filename}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => downloadSavedCv(user.cv_filename)}
              className="text-[11px] font-bold uppercase tracking-wide border border-white/30 text-white px-3 py-2 rounded-md hover:border-white transition-colors"
            >
              Download
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              disabled={uploading}
              className="btn-outline-glow text-[11px] font-bold uppercase tracking-wide px-3 py-2 rounded-md disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Replace"}
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={removing}
              className="text-[11px] font-bold uppercase tracking-wide border border-red-400/40 text-red-300 px-3 py-2 rounded-md hover:bg-red-400/10 transition-colors disabled:opacity-50"
            >
              {removing ? "..." : "Remove"}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-white/50">
            No CV saved yet. Save one so you don't have to upload it every time.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            disabled={uploading}
            className="shrink-0 btn-outline-glow text-[11px] font-bold uppercase tracking-wide px-3 py-2 rounded-md disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload CV"}
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files[0])}
      />
      {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
    </div>
  );
}

function SuggestedJobCard({ job }) {
  const [expanded, setExpanded] = useState(false);
  const {
    title,
    company_name,
    location,
    remote,
    url,
    tags = [],
    final_score_percent,
    matched_skills = [],
    missing_skills = [],
  } = job;

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6 flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
            {company_name || "Unknown company"}
            {location ? ` \u2014 ${location}` : ""}
            {remote ? " \u2014 Remote" : ""}
          </p>
          <h3 className="font-display text-white text-lg leading-snug">{title}</h3>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] uppercase tracking-wide text-white/50 border border-white/15 rounded-full px-2 py-0.5"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div
          className={`shrink-0 border rounded-full w-14 h-14 flex items-center justify-center font-display text-sm ${scoreColor(
            final_score_percent ?? 0
          )}`}
        >
          {final_score_percent != null ? `${Math.round(final_score_percent)}%` : "—"}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-4">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline-glow text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-md"
        >
          View posting
        </a>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white"
        >
          {expanded ? "Hide details" : "View match details"}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">
              Matched skills
            </p>
            <div className="flex flex-wrap gap-2">
              {matched_skills.length > 0 ? (
                matched_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} variant="good" />
                ))
              ) : (
                <p className="text-sm text-white/40">None found.</p>
              )}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">
              Missing skills
            </p>
            <div className="flex flex-wrap gap-2">
              {missing_skills.length > 0 ? (
                missing_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} variant="warn" />
                ))
              ) : (
                <p className="text-sm text-white/40">No major gaps.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SuggestedJobsSection() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  function loadSuggestions() {
    setLoading(true);
    setError(null);
    fetchMySuggestions()
      .then((data) => {
        setJobs(data);
        setHasLoadedOnce(true);
      })
      .catch((err) => {
        setError(
          err.response?.data?.detail || "Couldn't load suggestions right now. Please try again."
        );
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (user?.cv_filename) loadSuggestions();
    // eslint-disable-next-line
  }, [user?.cv_filename]);

  if (!user?.cv_filename) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center mb-8">
        <p className="text-white/60 text-sm">
          Save a CV to your profile above to get live job suggestions matched to it.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <p className="font-display text-white text-lg tracking-wide">Suggested for you</p>
        <button
          type="button"
          onClick={loadSuggestions}
          disabled={loading}
          className="text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="glass-panel border-red-400/30 rounded-2xl p-5 text-sm text-red-300 mb-4">
          {error}
        </div>
      )}

      {loading && !hasLoadedOnce && (
        <p className="text-sm text-white/50 text-center py-8">Finding matches for you...</p>
      )}

      {!loading && hasLoadedOnce && !error && jobs.length === 0 && (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-white/60 text-sm">No suggestions available right now.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {jobs.map((job) => (
          <SuggestedJobCard key={job.url || job.title} job={job} />
        ))}
      </div>
    </div>
  );
}

function VerificationBanner() {
  const { user, updateUser } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  if (!user || user.is_verified) return null;

  async function handleResend() {
    setSending(true);
    setError(null);
    try {
      await resendVerificationRequest();
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't send verification email.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="glass-panel border-amber-300/30 rounded-2xl px-5 py-4 mb-6 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-amber-200/90">
        {sent
          ? "Verification email sent — check your inbox."
          : "Your email isn't verified yet."}
      </p>
      {!sent && (
        <button
          type="button"
          onClick={handleResend}
          disabled={sending}
          className="text-[11px] font-bold uppercase tracking-widest border border-amber-300/40 text-amber-200 px-3 py-2 rounded-md hover:bg-amber-300/10 transition-colors disabled:opacity-50 shrink-0"
        >
          {sending ? "Sending..." : "Resend email"}
        </button>
      )}
      {error && <p className="text-xs text-red-400 w-full">{error}</p>}
    </div>
  );
}

export default function ProfilePage({ onCancel }) {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchMyAnalyses()
      .then((data) => {
        if (!cancelled) setAnalyses(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.detail || "Couldn't load your history. Please try again."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pb-16">
      <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-4">
        <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
          Your profile......
        </p>
      </div>

      <VerificationBanner />

      <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-6">
          <AvatarUploader />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-white text-2xl sm:text-3xl leading-tight mb-1">
              {user?.name || "YOUR ACCOUNT"}
            </h1>
            <p className="text-white/50 text-sm mb-3">{user?.email}</p>
            <p className="text-white/70 text-sm">
              {loading
                ? "Loading your history..."
                : `${analyses.length} job offer${analyses.length === 1 ? "" : "s"} analyzed so far.`}
            </p>
          </div>
        </div>

        <CvManager />
      </section>

      <SuggestedJobsSection />

      {error && (
        <div className="glass-panel border-red-400/30 rounded-2xl p-5 text-sm text-red-300 mb-6">
          {error}
        </div>
      )}

      {!loading && !error && analyses.length === 0 && (
        <div className="glass-panel rounded-2xl p-8 text-center mb-6">
          <p className="text-white/60 text-sm">
            You haven't analyzed any job offers yet. Once you do, they'll show up here.
          </p>
        </div>
      )}

      {analyses.length > 0 && (
        <p className="font-display text-white text-lg tracking-wide mb-4">Your history</p>
      )}

      <div className="flex flex-col gap-4 mb-6">
        {analyses.map((analysis) => (
          <AnalysisCard key={analysis.id} analysis={analysis} />
        ))}
      </div>

      <button
        type="button"
        onClick={onCancel}
        className="btn-glow w-full text-white text-sm font-bold uppercase tracking-widest py-4 rounded-full"
      >
        Back to home
      </button>
    </div>
  );
}
