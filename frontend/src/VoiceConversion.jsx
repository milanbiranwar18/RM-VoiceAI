import { useState, useRef } from 'react';
import { UploadCloud, FileAudio, Play, Loader2, ArrowRightLeft } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const VOICES = [
    { id: 'hi_female_1', name: 'Aarti', language: 'Hindi', accent: 'Indian', gender: 'Female' },
    { id: 'hi_male_1', name: 'Rahul', language: 'Hindi', accent: 'Indian', gender: 'Male' },
    { id: 'ta_female_1', name: 'Priya', language: 'Tamil', accent: 'Indian', gender: 'Female' },
    { id: 'en_in_male_1', name: 'Vikram', language: 'English', accent: 'Indian', gender: 'Male' },
];

export default function VoiceConversion() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedVoice, setSelectedVoice] = useState(VOICES[0].id);
    const [isProcessing, setIsProcessing] = useState(false);
    const [resultAudio, setResultAudio] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('audio/')) {
                setSelectedFile(file);
                setResultAudio(null);
            }
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setResultAudio(null);
        }
    };

    const handleConvert = async () => {
        if (!selectedFile || !selectedVoice) return;

        setIsProcessing(true);
        setResultAudio(null);

        const formData = new FormData();
        formData.append('audio', selectedFile);
        formData.append('voice_id', selectedVoice);

        try {
            const response = await axios.post('http://localhost:8000/api/sts', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            // In a real app we would play the audio_url directly or load it into an audio element
            // For the mock, we simulate a delay and use a placeholder or local audio buffer simulation
            setTimeout(() => {
                const url = response.data.audio_url.startsWith('/')
                    ? 'http://localhost:8000' + response.data.audio_url
                    : response.data.audio_url;
                setResultAudio(url);
                setIsProcessing(false);
            }, 2500);

        } catch (error) {
            console.error("Error converting voice:", error);
            setIsProcessing(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-6 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent inline-block">
                    Intelligent Voice Conversion
                </h2>
                <p className="text-gray-400 mt-2">Convert an Indian audio file into a new voice, perfectly reproducing the language.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">

                {/* Left Column: Upload */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                        <FileAudio className="w-5 h-5 text-indigo-400" />
                        Source Audio
                    </h3>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleFileDrop}
                        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
              ${selectedFile ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/20 hover:border-white/40 bg-black/20'}`}
                    >
                        <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                        />

                        {selectedFile ? (
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                                <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4 scale-animation shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                                    <Play className="w-8 h-8 text-white ml-1" />
                                </div>
                                <p className="text-white font-medium truncate max-w-[200px]">{selectedFile.name}</p>
                                <p className="text-xs text-gray-400 mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                            </motion.div>
                        ) : (
                            <>
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                    <UploadCloud className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-gray-300 text-sm font-medium">Click or drag audio to upload</p>
                                <p className="text-gray-500 text-xs mt-2">Supports MP3, WAV, M4A up to 10MB</p>
                            </>
                        )}
                    </div>
                </div>

                {/* Right Column: Voice Selection & Conversion */}
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
                            <ArrowRightLeft className="w-5 h-5 text-purple-400" />
                            Target Target Voice
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {VOICES.map((voice) => (
                                <button
                                    key={voice.id}
                                    onClick={() => setSelectedVoice(voice.id)}
                                    className={`p-4 rounded-xl text-left border transition-all duration-200 relative overflow-hidden group
                       ${selectedVoice === voice.id
                                            ? 'border-purple-500 bg-purple-500/10'
                                            : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
                                >
                                    {selectedVoice === voice.id && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-transparent pointer-events-none" />
                                    )}
                                    <p className="font-semibold text-white group-hover:text-purple-300 transition-colors">{voice.name}</p>
                                    <p className="text-xs text-gray-400 mt-1">{voice.language} • {voice.gender}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={handleConvert}
                        disabled={!selectedFile || isProcessing}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300
               ${(!selectedFile || isProcessing)
                                ? 'bg-gray-700/50 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:scale-[1.02]'}`}
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Cloning Voice...
                            </>
                        ) : (
                            'Convert Audio'
                        )}
                    </button>

                    <AnimatePresence>
                        {resultAudio && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl"
                            >
                                <p className="text-green-400 text-sm font-medium mb-3 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                    Conversion Complete
                                </p>
                                {/* In a real scenario we'd pipe the response buffer or use the URL directly */}
                                <div className="bg-black/40 rounded-lg p-3 flex flex-col gap-2">
                                    <audio controls className="w-full h-10 outline-none">
                                        <source src={resultAudio} type="audio/mpeg" />
                                        Your browser does not support the audio element.
                                    </audio>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

            </div>
        </div>
    );
}
