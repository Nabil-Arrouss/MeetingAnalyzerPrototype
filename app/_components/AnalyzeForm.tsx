"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { LoadingSpinner } from "./LoadingSpinner";
import type { AnalyzeResponse } from "@/lib/types";

interface Props {
  onSuccess: (data: AnalyzeResponse) => void;
}

export function AnalyzeForm({ onSuccess }: Props) {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (transcript.trim().length < 50) {
      toast.error("Transcript must be at least 50 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: transcript.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Analysis failed. Please try again.");
      }

      toast.success("Meeting analyzed successfully!");
      onSuccess(data as AnalyzeResponse);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500_000) {
      toast.error("File is too large. Please upload a file under 500 KB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => setTranscript((ev.target?.result as string) ?? "");
    reader.onerror = () => toast.error("Failed to read file.");
    reader.readAsText(file);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor="transcript"
          className="block text-sm font-medium text-gray-700"
        >
          Meeting Transcript
        </label>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="text-sm text-blue-600 hover:underline disabled:opacity-50"
          disabled={loading}
        >
          Upload .txt file
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>

      <textarea
        id="transcript"
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        placeholder="Paste your meeting transcript here, or upload a .txt file above…"
        rows={14}
        disabled={loading}
        className="w-full rounded-lg border border-gray-300 p-4 text-sm leading-relaxed text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">
          {transcript.length.toLocaleString()} / 100,000 characters
        </span>

        <button
          type="submit"
          disabled={loading || transcript.trim().length < 50}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && <LoadingSpinner size={4} />}
          {loading ? "Analyzing…" : "Analyze Meeting"}
        </button>
      </div>
    </form>
  );
}
