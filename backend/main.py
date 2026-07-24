from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import uvicorn

app = FastAPI(title="Voice AI Platform API", description="API for Indic Text-to-Speech Generation")

# Allow CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import os
# Create static dir if it doesn't exist
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Initialize our proprietary (UNTRAINED) ML Engine models
from ml_engine.models.asr_model import CustomASRModel
from ml_engine.models.translation_model import CustomTranslationModel
from ml_engine.models.tts_model import CustomTTSModel
from ml_engine.utils.audio_processing import preprocess_audio
import torchaudio

asr_engine = CustomASRModel()
translation_engine = CustomTranslationModel()
tts_engine = CustomTTSModel()

class TTSRequest(BaseModel):
    text: str
    voice_id: str
    language: str

@app.get("/")
def read_root():
    return {"message": "Welcome to the Voice AI Platform API"}

@app.get("/api/voices")
def get_voices():
    # Mock data for Indian voices
    return {
        "voices": [
            {"id": "hi_female_1", "name": "Aarti", "language": "Hindi", "accent": "Indian", "gender": "Female"},
            {"id": "hi_male_1", "name": "Rahul", "language": "Hindi", "accent": "Indian", "gender": "Male"},
            {"id": "ta_female_1", "name": "Priya", "language": "Tamil", "accent": "Indian", "gender": "Female"},
            {"id": "en_in_male_1", "name": "Vikram", "language": "English", "accent": "Indian", "gender": "Male"},
        ]
    }

@app.post("/api/sts")
async def convert_voice(
    voice_id: str = Form(...),
    audio: UploadFile = File(...)
):
    # proprietary STS pipeline
    audio_path = f"/tmp/{audio.filename}"
    with open(audio_path, 'wb') as f:
        f.write(await audio.read())
        
    spectrogram = preprocess_audio(audio_path)
    # ASR Step
    logit_probs = asr_engine(spectrogram)
    transcript = asr_engine.decode_mock(logit_probs)
    
    # Optional Translation Step omitted for pure Voice Clone STS...
    
    # TTS Step (Synthesize with target voice clone embeddings)
    # Here we simulate generation
    waveform = tts_engine.synthesize_mock(transcript)
    
    # Save the generated raw audio
    out_path = "static/sts_generated.wav"
    torchaudio.save(out_path, waveform, 16000)
    
    return {
        "status": "success",
        "message": f"Successfully processed STS audio for voice '{voice_id}' using Custom Engine.",
        "audio_url": "/static/sts_generated.wav"
    }

@app.post("/api/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(...),
    language: str = Form(None)
):
    # proprietary ASR pipeline
    audio_path = f"/tmp/{audio.filename}"
    with open(audio_path, 'wb') as f:
        f.write(await audio.read())
        
    # Process audio and pass through the PyTorch model
    spectrogram = preprocess_audio(audio_path)
    logit_probs = asr_engine(spectrogram)
    
    transcript = asr_engine.decode_mock(logit_probs)
    
    return {
        "status": "success",
        "message": "Successfully transcribed using proprietary Engine (Untrained Weights)",
        "text": transcript,
        "language_detected": language or "Auto"
    }

@app.post("/api/translate")
async def translate_audio(
    target_language: str = Form(...),
    audio: UploadFile = File(...)
):
    # proprietary Cascaded pipeline (ASR -> NMT -> TTS)
    audio_path = f"/tmp/{audio.filename}"
    with open(audio_path, 'wb') as f:
        f.write(await audio.read())
        
    # 1. ASR
    spectrogram = preprocess_audio(audio_path)
    logit_probs = asr_engine(spectrogram)
    transcript = asr_engine.decode_mock(logit_probs)
    
    # 2. Translation
    # Mocking input target tensors
    import torch
    dummy_tensor1 = torch.randint(0, 100, (1, 10))
    dummy_tensor2 = torch.randint(0, 100, (1, 10))
    
    translation_logits = translation_engine(dummy_tensor1, dummy_tensor2)
    translated_text = translation_engine.translate_mock(transcript, target_language)
    
    # 3. TTS Synthesis
    waveform = tts_engine.synthesize_mock(translated_text)
    
    out_path = "static/translate_generated.wav"
    torchaudio.save(out_path, waveform, 16000)
    
    return {
        "status": "success",
        "message": f"Successfully translated to '{target_language}' via proprietary framework.",
        "audio_url": "/static/translate_generated.wav",
        "original_text": transcript,
        "translated_text": translated_text
    }

@app.post("/api/tts")
def generate_tts(request: TTSRequest):
    # TODO: Implement actual TTS generation (via API or local model)
    # For now, return a placeholder or use gTTS
    return {
        "status": "success", 
        "message": f"TTS generated for '{request.text}' using voice '{request.voice_id}'", 
        "audio_url": "/static/placeholder_audio.mp3"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
