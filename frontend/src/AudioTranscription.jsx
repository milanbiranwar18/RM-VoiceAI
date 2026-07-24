import { useState, useRef } from 'react';
import { UploadCloud, FileAudio, FileText, Loader2 } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

export default function AudioTranscription() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedLanguage, setSelectedLanguage] = useState('Hindi'); // Optional for transcription
    const [isProcessing, setIsProcessing] = useState(false);
    const [transcript, setTranscript] = useState(null);
    const fileInputRef = useRef(null);

    const LANGUAGES = ['Hindi', 'English', 'Tamil', 'Telugu', 'Bengali', 'Marathi'];

    const handleFileDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('audio/')) {
                setSelectedFile(file);
                setTranscript(null);
            }
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setTranscript(null);
        }
    };

    const handleTranscribe = async () => {
        if (!selectedFile) return;

        setIsProcessing(true);
        setTranscript(null);

        const formData = new FormData();
        formData.append('audio', selectedFile);
        if (selectedLanguage) {
            formData.append('language', selectedLanguage);
        }

        try {
            const response = await axios.post('http://localhost:8000/api/transcribe', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setTimeout(() => {
                setTranscript(response.data);
                setIsProcessing(false);
            }, 2000);

        } catch (error) {
            console.error("Error transcribing audio:", error);
            setIsProcessing(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-6 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent inline-block">
                    Speech-to-Text Transcription
                </h2>
                <p className="text-gray-400 mt-2">Accurately transcribe spoken audio into text.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Left Column: Upload */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                        <FileAudio className="w-5 h-5 text-teal-400" />
                        Source Audio
                    </h3>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleFileDrop}
                        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
              ${selectedFile ? 'border-teal-500 bg-teal-500/10' : 'border-white/20 hover:border-white/40 bg-black/20'}`}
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
                                <div className="w-16 h-16 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(20,184,166,0.5)]">
                                    <FileAudio className="w-8 h-8 text-white" />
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

                {/* Right Column: Actions & Results */}
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-4">
                            Expected Language (Optional)
                        </h3>
                        <select
                            value={selectedLanguage}
                            onChange={(e) => setSelectedLanguage(e.target.value)}
                            className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-teal-500 focus:bg-white/10 transition-colors"
                        >
                            <option value="">Auto-detect</option>
                            {LANGUAGES.map(lang => (
                                <option key={lang} value={lang} className="bg-gray-800">{lang}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={handleTranscribe}
                        disabled={!selectedFile || isProcessing}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300
               ${(!selectedFile || isProcessing)
                                ? 'bg-gray-700/50 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white hover:shadow-[0_0_20px_rgba(20,184,166,0.4)] hover:scale-[1.02]'}`}
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Transcribing...
                            </>
                        ) : (
                            'Transcribe Audio'
                        )}
                    </button>

                    <AnimatePresence>
                        {transcript && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 space-y-4"
                            >
                                <div className="p-4 bg-white/5 border border-white/10 rounded-xl relative overflow-hidden group">
                                    <h4 className="text-teal-400 text-sm font-semibold mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4" />
                                        Transcript ({transcript.language_detected})
                                    </h4>
                                    <p className="text-gray-200 text-lg leading-relaxed">
                                        "{transcript.text}"
                                    </p>
                                    <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-500 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
