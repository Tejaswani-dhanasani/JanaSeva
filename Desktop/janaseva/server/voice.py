
import os
import tempfile

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from faster_whisper import WhisperModel

app = FastAPI(title="JanaSeva AI Voice API")

# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Whisper model
model = WhisperModel(
    "base",
    device="cpu",
    compute_type="int8"
)


@app.get("/")
def home():
    return {"message": "JanaSeva AI Voice Server is running!"}


@app.post("/api/voice/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(...),
    language: str = Form(None)
):
    temp_path = None

    try:
        # Save uploaded audio temporarily
        suffix = os.path.splitext(audio.filename or "")[1] or ".webm"

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:
            temp_file.write(await audio.read())
            temp_path = temp_file.name

        # Convert speech into text
        segments, info = model.transcribe(
            temp_path,
            language=language if language else None,
            beam_size=5,
            vad_filter=True
        )

        text = " ".join(
            segment.text.strip() for segment in segments
        ).strip()

        return {
            "text": text,
            "language": info.language
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Transcription failed: {str(error)}"
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
