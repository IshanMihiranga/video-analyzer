"use client";

import React, { useState, useRef } from "react";
import axios from "axios";
import { UploadCloud, Loader2, Clock, Mic, MicOff, FileVideo } from "lucide-react";

// --- Types ---
interface Segment {
  start_time: number;
  end_time: number;
  status: "teaching" | "silent";
}

interface AnalysisResult {
  total_duration: number;
  total_teaching_time: number;
  total_silent_time: number;
  segments: Segment[];
}

// --- Helper Functions ---
function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const hStr = h.toString().padStart(2, "0");
  const mStr = m.toString().padStart(2, "0");
  const sStr = s.toString().padStart(2, "0");
  return `${hStr}:${mStr}:${sStr}`;
}

export default function LectureAnalyzer() {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setError(null);
    }
  };

  const uploadFile = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post<AnalysisResult>("https://ishan631-video-analyzer-api.hf.space/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      setSelectedFile(null); // Clear selected file on success
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || "An error occurred during analysis.");
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Calculations ---
  const teachingPercent = result?.total_duration 
    ? Math.round((result.total_teaching_time / result.total_duration) * 100) 
    : 0;
  const silentPercent = result?.total_duration 
    ? Math.round((result.total_silent_time / result.total_duration) * 100) 
    : 0;

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="text-center pt-8">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Lecture Analyzer
          </h1>
          <p className="text-slate-400 text-lg">
            Identify active teaching periods and dead air instantly.
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        {/* Upload Section */}
        {!result && (
          <div className="flex flex-col items-center space-y-6">
            <div
              className={`relative w-full border-2 border-dashed rounded-3xl p-16 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-6 ${
                isDragging 
                  ? "border-emerald-500 bg-emerald-500/10" 
                  : "border-slate-700 bg-slate-800/50 hover:border-slate-500"
              } ${isProcessing ? "opacity-50 pointer-events-none" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={(e) => {
                // Prevent bubbling to input click infinite loops
                if (e.target !== fileInputRef.current) {
                  fileInputRef.current?.click();
                }
              }}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
                accept="video/*,audio/*"
              />
              
              {isProcessing ? (
                <div className="flex flex-col items-center text-emerald-400 animate-pulse">
                  <Loader2 className="w-16 h-16 animate-spin mb-4" />
                  <h3 className="text-xl font-semibold">Analyzing...</h3>
                  <p className="text-slate-400 mt-2 text-sm">(this may take a moment)</p>
                </div>
              ) : selectedFile ? (
                <div className="flex flex-col items-center text-emerald-400">
                  <FileVideo className="w-16 h-16 mb-4" />
                  <h3 className="text-xl font-semibold">File Selected</h3>
                  <p className="text-slate-300 mt-2 font-mono text-sm bg-slate-800 px-3 py-1 rounded">
                    {selectedFile.name}
                  </p>
                  <p className="text-slate-500 mt-4 text-xs">Click or drag again to change</p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-16 h-16 text-slate-400" />
                  <div>
                    <h3 className="text-xl font-semibold text-slate-200">Drag & Drop file here</h3>
                    <p className="text-slate-500 mt-2">or click to select your recording</p>
                  </div>
                </>
              )}
            </div>

            {/* Submit Button */}
            {!isProcessing && selectedFile && (
              <button
                onClick={uploadFile}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all text-lg w-full md:w-auto"
              >
                Analyze File
              </button>
            )}
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-10 animate-in fade-in duration-700">
            
            <div className="flex justify-end">
              <button 
                onClick={() => setResult(null)} 
                className="text-sm px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
              >
                Upload Another File
              </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-slate-800/50 border border-slate-700/50 rounded-2xl flex flex-col justify-center items-center">
                <Clock className="w-8 h-8 text-slate-400 mb-3" />
                <div className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-1">Total Duration</div>
                <div className="text-3xl font-bold text-white">{formatTime(result.total_duration)}</div>
              </div>
              
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col justify-center items-center">
                <Mic className="w-8 h-8 text-emerald-400 mb-3" />
                <div className="text-sm font-medium text-emerald-400/80 uppercase tracking-wider mb-1">Total Teaching Time</div>
                <div className="flex items-baseline space-x-2">
                  <div className="text-3xl font-bold text-emerald-400">{formatTime(result.total_teaching_time)}</div>
                  <span className="text-emerald-500/70 text-lg font-semibold">({teachingPercent}%)</span>
                </div>
              </div>

              <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col justify-center items-center">
                <MicOff className="w-8 h-8 text-rose-400 mb-3" />
                <div className="text-sm font-medium text-rose-400/80 uppercase tracking-wider mb-1">Total Silent Time</div>
                <div className="flex items-baseline space-x-2">
                  <div className="text-3xl font-bold text-rose-400">{formatTime(result.total_silent_time)}</div>
                  <span className="text-rose-500/70 text-lg font-semibold">({silentPercent}%)</span>
                </div>
              </div>
            </div>

            {/* Graphical Timeline Bar */}
            <div className="space-y-4 bg-slate-800/30 p-6 rounded-2xl border border-slate-700/50">
              <h2 className="text-xl font-semibold text-slate-200">Lecture Timeline</h2>
              <div className="w-full h-12 bg-slate-900 rounded-lg overflow-hidden flex shadow-inner relative group">
                {result.segments.map((seg, idx) => {
                  const duration = seg.end_time - seg.start_time;
                  const widthPercent = (duration / result.total_duration) * 100;
                  
                  return (
                    <div
                      key={idx}
                      className={`h-full relative group/segment transition-colors cursor-crosshair ${
                        seg.status === "teaching" ? "bg-emerald-500 hover:bg-emerald-400" : "bg-rose-500 hover:bg-rose-400"
                      }`}
                      style={{ width: `${widthPercent}%` }}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/segment:block z-50 pointer-events-none">
                        <div className="bg-slate-950 text-slate-200 text-xs py-1 px-2 rounded border border-slate-700 shadow-xl whitespace-nowrap">
                          <span className="font-bold uppercase tracking-wider text-[10px] mr-1 opacity-75">{seg.status}:</span>
                          [{formatTime(seg.start_time)} - {formatTime(seg.end_time)}]
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-mono">
                <span>00:00:00</span>
                <span>{formatTime(result.total_duration)}</span>
              </div>
            </div>

            {/* Detailed List */}
            <div className="space-y-4 bg-slate-800/30 p-6 rounded-2xl border border-slate-700/50">
              <h2 className="text-xl font-semibold text-slate-200">Segment Breakdown</h2>
              <div className="max-h-96 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {result.segments.map((seg, idx) => (
                  <div 
                    key={idx} 
                    className="flex justify-between items-center p-4 bg-slate-900/50 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-colors"
                  >
                    <div className="font-mono text-slate-300">
                      [{formatTime(seg.start_time)} - {formatTime(seg.end_time)}]
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center space-x-1.5 ${
                      seg.status === "teaching" 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}>
                      {seg.status === "teaching" ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                      <span>{seg.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}
