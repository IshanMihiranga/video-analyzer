import subprocess
import re
from typing import List

class Segment:
    def __init__(self, start: float, end: float, status: str):
        self.start_time = round(start, 3)
        self.end_time = round(end, 3)
        self.status = status

    def to_dict(self) -> dict:
        return {
            "start_time": self.start_time,
            "end_time": self.end_time,
            "status": self.status,
        }

def get_total_duration(file_path: str) -> float:
    """Uses ffprobe to get the exact duration of the media file in seconds."""
    cmd = [
        "ffprobe", 
        "-v", "error", 
        "-show_entries", "format=duration", 
        "-of", "default=noprint_wrappers=1:nokey=1", 
        file_path
    ]
    try:
        result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if result.returncode != 0:
            raise RuntimeError(f"ffprobe failed to get duration: {result.stderr}")
        return float(result.stdout.strip())
    except FileNotFoundError:
        raise RuntimeError("ffprobe not found. Ensure ffmpeg is installed and on your PATH.")

def process_upload(
    source_path: str,
    silence_thresh: int = -40,
    min_silence_len_sec: float = 5.0,
    work_dir: str | None = None,
) -> dict:
    """
    Analyzes the audio directly using ffmpeg's silencedetect filter.
    Returns the exact JSON structure the frontend expects.
    """
    total_sec = get_total_duration(source_path)
    
    cmd = [
        "ffmpeg",
        "-i", source_path,
        "-af", f"silencedetect=noise={silence_thresh}dB:d={min_silence_len_sec}",
        "-f", "null", "-"
    ]
    
    try:
        result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if result.returncode != 0:
            raise RuntimeError(f"ffmpeg failed: {result.stderr}")
    except FileNotFoundError:
        raise RuntimeError("ffmpeg not found. Ensure ffmpeg is installed and on your PATH.")
        
    output = result.stderr
    
    silence_starts = []
    silence_ends = []
    
    # Parse the stderr output via Regex
    for line in output.splitlines():
        if "silence_start" in line:
            match = re.search(r"silence_start:\s+([\d\.]+)", line)
            if match:
                silence_starts.append(float(match.group(1)))
        elif "silence_end" in line:
            match = re.search(r"silence_end:\s+([\d\.]+)", line)
            if match:
                silence_ends.append(float(match.group(1)))
                
    segments: List[Segment] = []
    cursor = 0.0
    teaching_time = 0.0
    silent_time = 0.0
    
    # Build the segments
    for i in range(len(silence_starts)):
        start = silence_starts[i]
        
        # In case the file abruptly ends during silence, silence_ends might miss the last one
        end = silence_ends[i] if i < len(silence_ends) else total_sec
        
        # Calculate teaching segment (the active audio before this silence)
        if start > cursor:
            segments.append(Segment(cursor, start, "teaching"))
            teaching_time += (start - cursor)
        
        # Append the silent segment
        segments.append(Segment(start, end, "silent"))
        silent_time += (end - start)
        
        cursor = end
        
    # If there is any trailing audio after the last silence, it's a teaching segment
    if cursor < total_sec:
        segments.append(Segment(cursor, total_sec, "teaching"))
        teaching_time += (total_sec - cursor)
        
    return {
        "total_duration": round(total_sec, 3),
        "total_teaching_time": round(teaching_time, 3),
        "total_silent_time": round(silent_time, 3),
        "segments": [s.to_dict() for s in segments]
    }
