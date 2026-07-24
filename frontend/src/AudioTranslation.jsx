import { useState, useRef } from 'react';
import { UploadCloud, FileAudio, Play, Loader2, Languages } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

export default function AudioTranslation() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [targetLanguage, setTargetLanguage] = useState('English');
    const [isProcessing, setIsProcessing] = useState(false);
    const [translationResult, setTranslationResult] = useState(null);
    const fileInputRef = useRef(null);

    const TARGET_LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Marathi'];

    const handleFileDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('audio/')) {
                setSelectedFile(file);
                setTranslationResult(null);
            }
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setTranslationResult(null);
        }
    };

    const handleTranslate = async () => {
        if (!selectedFile) return;

        setIsProcessing(true);
        setTranslationResult(null);

        const formData = new FormData();
        formData.append('audio', selectedFile);
        formData.append('target_language', targetLanguage);

        try {
            const response = await axios.post('http://localhost:8000/api/translate', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setTimeout(() => {
                const url = response.data.audio_url.startsWith('/')
                    ? 'http://localhost:8000' + response.data.audio_url
                    : response.data.audio_url;

                setTranslationResult({ ...response.data, audio_url: url });
                setIsProcessing(false);
            }, 3000);

        } catch (error) {
            console.error("Error translating audio:", error);
            setIsProcessing(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-6 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent inline-block">
                    Audio Translation
                </h2>
                <p className="text-gray-400 mt-2">Translate spoken audio from one language directly to another.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Left Column: Upload */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                        <FileAudio className="w-5 h-5 text-rose-400" />
                        Source Audio
                    </h3>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleFileDrop}
                        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
              ${selectedFile ? 'border-rose-500 bg-rose-500/10' : 'border-white/20 hover:border-white/40 bg-black/20'}`}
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
                                <div className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(244,63,94,0.5)]">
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

                {/* Right Column: Target Selection & Actions */}
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
                            <Languages className="w-5 h-5 text-orange-400" />
                            Target Language
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {TARGET_LANGUAGES.map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => setTargetLanguage(lang)}
                                    className={`p-3 rounded-xl text-center border transition-all duration-200 relative overflow-hidden group font-medium
                       ${targetLanguage === lang
                                            ? 'border-orange-500 bg-orange-500/20 text-white'
                                            : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                                >
                                    {targetLanguage === lang && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-rose-500/10 pointer-events-none" />
                                    )}
                                    {lang}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={handleTranslate}
                        disabled={!selectedFile || isProcessing}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300
               ${(!selectedFile || isProcessing)
                                ? 'bg-gray-700/50 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-orange-500 to-rose-500 text-white hover:shadow-[0_0_20px_rgba(244,63,94,0.4)] hover:scale-[1.02]'}`}
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Translating...
                            </>
                        ) : (
                            'Translate Audio'
                        )}
                    </button>

                    <AnimatePresence>
                        {translationResult && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl space-y-4"
                            >
                                <p className="text-rose-400 text-sm font-medium flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>
                                    Translation Complete
                                </p>

                                <div className="space-y-2 text-sm text-gray-300">
                                    <div className="bg-black/30 p-3 rounded-lg">
                                        <span className="text-gray-500 block mb-1 text-xs uppercase tracking-wider">Original</span>
                                        "{translationResult.original_text}"
                                    </div>
                                    <div className="bg-black/30 p-3 rounded-lg border-l-2 border-orange-500">
                                        <span className="text-orange-400 block mb-1 text-xs uppercase tracking-wider">Translated ({targetLanguage})</span>
                                        "{translationResult.translated_text}"
                                    </div>
                                </div>

                                <div className="bg-black/40 rounded-lg p-3 flex flex-col gap-2">
                                    <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Generated Audio</span>
                                    <audio controls className="w-full h-10 outline-none">
                                        <source src={translationResult.audio_url} type="audio/mpeg" />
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
