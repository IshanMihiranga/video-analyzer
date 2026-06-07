import { formatTime, classNames } from "@/lib/utils";
import { Mic, MicOff } from "lucide-react";

interface Segment {
  start_time: number;
  end_time: number;
  status: "teaching" | "silent";
}

interface SegmentListProps {
  segments: Segment[];
}

export default function SegmentList({ segments }: SegmentListProps) {
  if (segments.length === 0) return null;

  return (
    <div className="w-full bg-gray-800/40 border border-gray-700/50 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex flex-col h-[500px]">
      <h3 className="text-lg font-semibold text-white mb-4">Detailed Timeframes</h3>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {segments.map((seg, idx) => (
          <div 
            key={idx}
            className="flex items-center justify-between p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-indigo-500/30 transition-colors group"
          >
            <div className="flex items-center space-x-4">
              <div className="font-mono text-gray-300 text-sm group-hover:text-white transition-colors">
                [{formatTime(seg.start_time)} - {formatTime(seg.end_time)}]
              </div>
            </div>
            
            <div className={classNames(
              "flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium border",
              seg.status === "teaching" 
                ? "bg-green-500/10 text-green-400 border-green-500/20" 
                : "bg-red-500/10 text-red-400 border-red-500/20"
            )}>
              {seg.status === "teaching" ? (
                <Mic className="w-3.5 h-3.5" />
              ) : (
                <MicOff className="w-3.5 h-3.5" />
              )}
              <span className="capitalize">{seg.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
