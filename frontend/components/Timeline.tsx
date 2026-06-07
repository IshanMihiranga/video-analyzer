import { formatTime, classNames } from "@/lib/utils";

interface Segment {
  start_time: number;
  end_time: number;
  status: "teaching" | "silent";
}

interface TimelineProps {
  totalDuration: number;
  segments: Segment[];
}

export default function Timeline({ totalDuration, segments }: TimelineProps) {
  if (totalDuration === 0 || segments.length === 0) return null;

  return (
    <div className="w-full bg-gray-800/40 border border-gray-700/50 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Lecture Timeline</h3>
        <div className="flex space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span>
            <span className="text-gray-300">Teaching</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
            <span className="text-gray-300">Silent</span>
          </div>
        </div>
      </div>

      <div className="relative w-full h-12 bg-gray-900 rounded-lg overflow-hidden flex shadow-inner">
        {segments.map((seg, idx) => {
          const duration = seg.end_time - seg.start_time;
          const widthPercent = (duration / totalDuration) * 100;
          
          return (
            <div
              key={idx}
              className={classNames(
                "h-full group relative cursor-pointer transition-all hover:brightness-125",
                seg.status === "teaching" ? "bg-green-500/80 hover:bg-green-400" : "bg-red-500/80 hover:bg-red-400"
              )}
              style={{ width: `${widthPercent}%` }}
            >
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                <div className="bg-gray-900 text-white text-xs py-1.5 px-3 rounded shadow-xl border border-gray-700 whitespace-nowrap">
                  <span className="font-semibold capitalize text-gray-300">{seg.status}:</span>{" "}
                  {formatTime(seg.start_time)} &rarr; {formatTime(seg.end_time)}
                </div>
                {/* Arrow */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="flex justify-between mt-2 text-xs text-gray-500 font-medium">
        <span>00:00</span>
        <span>{formatTime(totalDuration)}</span>
      </div>
    </div>
  );
}
