import { Clock, Mic, MicOff } from "lucide-react";
import { formatTime } from "@/lib/utils";

interface SummaryCardsProps {
  totalDuration: number;
  teachingTime: number;
  silentTime: number;
}

export default function SummaryCards({
  totalDuration,
  teachingTime,
  silentTime,
}: SummaryCardsProps) {
  const teachingPercent = totalDuration > 0 ? Math.round((teachingTime / totalDuration) * 100) : 0;
  const silentPercent = totalDuration > 0 ? Math.round((silentTime / totalDuration) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
      {/* Total Duration Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gray-800/60 border border-gray-700/50 p-6 backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(255,255,255,0.05)]">
        <div className="absolute -right-6 -top-6 text-gray-700/20 rotate-12">
          <Clock className="w-32 h-32" />
        </div>
        <div className="relative z-10 flex flex-col h-full justify-between space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gray-700/50 rounded-xl">
              <Clock className="w-5 h-5 text-gray-300" />
            </div>
            <h3 className="text-gray-400 font-medium tracking-wide text-sm uppercase">Total Duration</h3>
          </div>
          <div>
            <div className="text-4xl font-bold text-white tracking-tight">
              {formatTime(totalDuration)}
            </div>
            <div className="mt-2 text-sm text-gray-500">Analyzed lecture length</div>
          </div>
        </div>
      </div>

      {/* Teaching Time Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gray-800/60 border border-green-500/20 p-6 backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(34,197,94,0.15)] group">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute -right-6 -top-6 text-green-500/10 -rotate-12 group-hover:scale-110 transition-transform duration-500">
          <Mic className="w-32 h-32" />
        </div>
        <div className="relative z-10 flex flex-col h-full justify-between space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-green-500/20 text-green-400 rounded-xl">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-green-400/80 font-medium tracking-wide text-sm uppercase">Teaching Time</h3>
          </div>
          <div>
            <div className="flex items-baseline space-x-3">
              <span className="text-4xl font-bold text-white tracking-tight">
                {formatTime(teachingTime)}
              </span>
              <span className="text-lg font-medium text-green-400 bg-green-400/10 px-2 py-0.5 rounded-md">
                {teachingPercent}%
              </span>
            </div>
            <div className="mt-2 text-sm text-gray-500">Active speaking detected</div>
          </div>
        </div>
      </div>

      {/* Silent Time Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gray-800/60 border border-red-500/20 p-6 backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(239,68,68,0.15)] group">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute -right-6 -top-6 text-red-500/10 rotate-12 group-hover:scale-110 transition-transform duration-500">
          <MicOff className="w-32 h-32" />
        </div>
        <div className="relative z-10 flex flex-col h-full justify-between space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-red-500/20 text-red-400 rounded-xl">
              <MicOff className="w-5 h-5" />
            </div>
            <h3 className="text-red-400/80 font-medium tracking-wide text-sm uppercase">Silent Time</h3>
          </div>
          <div>
            <div className="flex items-baseline space-x-3">
              <span className="text-4xl font-bold text-white tracking-tight">
                {formatTime(silentTime)}
              </span>
              <span className="text-lg font-medium text-red-400 bg-red-400/10 px-2 py-0.5 rounded-md">
                {silentPercent}%
              </span>
            </div>
            <div className="mt-2 text-sm text-gray-500">Dead air and pauses</div>
          </div>
        </div>
      </div>
    </div>
  );
}
