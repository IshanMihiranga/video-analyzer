"use client";

import { useState, useRef } from "react";
import { UploadCloud, FileVideo, Loader2 } from "lucide-react";
import { classNames } from "@/lib/utils";

interface UploadZoneProps {
  onUpload: (file: File) => void;
  isProcessing: boolean;
}

export default function UploadZone({ onUpload, isProcessing }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("video/") || file.type.startsWith("audio/")) {
        onUpload(file);
      } else {
        alert("Please upload a video or audio file.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isProcessing) return;
    
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files[0]);
    }
  };

  return (
    <div
      className={classNames(
        "relative w-full max-w-2xl mx-auto rounded-3xl border-2 border-dashed p-12 transition-all duration-300 ease-in-out group overflow-hidden",
        isDragging
          ? "border-indigo-500 bg-indigo-500/10 scale-105"
          : "border-gray-700 hover:border-indigo-400 bg-gray-800/50 hover:bg-gray-800/80",
        isProcessing ? "opacity-75 pointer-events-none" : ""
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isProcessing && fileInputRef.current?.click()}
    >
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-6">
        {isProcessing ? (
          <div className="flex flex-col items-center animate-pulse">
            <Loader2 className="w-16 h-16 text-indigo-400 animate-spin mb-4" />
            <h3 className="text-xl font-semibold text-white">Analyzing Lecture...</h3>
            <p className="text-gray-400 mt-2">This might take a moment. We're extracting audio and detecting silences.</p>
          </div>
        ) : (
          <>
            <div className="p-4 bg-gray-900/50 rounded-full group-hover:scale-110 transition-transform duration-300 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
              <UploadCloud className="w-12 h-12 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Upload Lecture Recording</h3>
              <p className="text-gray-400">
                Drag and drop your video or audio file here, or click to browse.
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <FileVideo className="w-4 h-4" />
              <span>Supports MP4, MKV, MP3, WAV, M4A, etc.</span>
            </div>
          </>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="video/*,audio/*"
        onChange={handleFileChange}
        disabled={isProcessing}
      />
    </div>
  );
}
