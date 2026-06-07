import os
import uuid
import tempfile
import shutil
from pathlib import Path

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from analyzer import process_upload

# ── App setup ──────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Lecture Audio Analyzer API",
    description="Analyzes lecture recordings to detect teaching vs silent periods.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Constants ──────────────────────────────────────────────────────────────────
MAX_UPLOAD_SIZE_BYTES = 2 * 1024 * 1024 * 1024  # 2 GB hard cap

ALLOWED_EXTENSIONS = {
    # Audio
    ".mp3", ".wav", ".ogg", ".flac", ".aac", ".m4a", ".wma", ".opus",
    # Video
    ".mp4", ".mkv", ".avi", ".mov", ".wmv", ".flv", ".webm", ".m4v",
    ".ts", ".mpeg", ".mpg",
}


def validate_file(file: UploadFile) -> None:
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )


# ── Routes ─────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def health_check():
    return {"status": "ok", "message": "Lecture Analyzer API is running."}


@app.post("/upload", tags=["Analysis"])
async def analyze(
    file: UploadFile = File(..., description="Video or audio lecture recording"),
    silence_thresh: int = Form(
        default=-40,
        description="Silence threshold in dBFS (e.g. -40). Anything quieter is considered silent.",
    ),
    min_silence_len: float = Form(
        default=5.0,
        description="Minimum silence duration in seconds to count as a silent gap.",
    ),
):
    """
    Upload a lecture recording (video or audio).

    The backend will:
    1. Extract the audio track if a video is uploaded (via ffmpeg).
    2. Detect teaching vs silent segments using pydub amplitude analysis.
    3. Return a JSON summary with per-segment timestamps.
    """
    validate_file(file)

    # Stream to a temp file so we don't exhaust memory on large uploads
    tmp_dir = tempfile.mkdtemp(prefix="lecture_")
    ext = Path(file.filename or "upload").suffix.lower()
    tmp_path = os.path.join(tmp_dir, f"{uuid.uuid4().hex}{ext}")

    try:
        written = 0
        chunk_size = 1024 * 1024  # 1 MB chunks

        with open(tmp_path, "wb") as f:
            while True:
                chunk = await file.read(chunk_size)
                if not chunk:
                    break
                written += len(chunk)
                if written > MAX_UPLOAD_SIZE_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File too large. Maximum allowed size is {MAX_UPLOAD_SIZE_BYTES // (1024**3)} GB.",
                    )
                f.write(chunk)

        # Run the analysis (CPU-bound but acceptable for a lecture tool)
        result = process_upload(
            source_path=tmp_path,
            silence_thresh=silence_thresh,
            min_silence_len_sec=min_silence_len,
            work_dir=tmp_dir,
        )
        return JSONResponse(content=result)

    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(exc)}")
    finally:
        # Always clean up the temp directory
        shutil.rmtree(tmp_dir, ignore_errors=True)
