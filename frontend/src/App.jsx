import { useState } from 'react';
import VoiceConversion from './VoiceConversion';
import AudioTranscription from './AudioTranscription';
import AudioTranslation from './AudioTranslation';

function App() {
  const [activeTab, setActiveTab] = useState('conversion');
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background ambient light effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full mix-blend-screen filter blur-[128px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full mix-blend-screen filter blur-[128px]"></div>
      </div>

      <main className="relative z-10 w-full max-w-7xl mx-auto flex flex-col items-center">
        {/* Header / Nav Area */}
        <header className="w-full text-center py-8 mb-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            <span className="text-white">Indic</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Voice.ai</span>
          </h1>
          <p className="mt-3 text-base text-gray-400 max-w-2xl mx-auto">
            Next-generation state-of-the-art voice conversion and generation tailored for Indian languages.
          </p>
        </header>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8 bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => setActiveTab('conversion')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'conversion' ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
          >
            Conversion
          </button>
          <button
            onClick={() => setActiveTab('transcription')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'transcription' ? 'bg-teal-500 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
          >
            Transcription
          </button>
          <button
            onClick={() => setActiveTab('translation')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'translation' ? 'bg-orange-500 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
          >
            Translation
          </button>
        </div>

        {/* Main Content Area */}
        <div className="w-full">
          {activeTab === 'conversion' && <VoiceConversion />}
          {activeTab === 'transcription' && <AudioTranscription />}
          {activeTab === 'translation' && <AudioTranslation />}
        </div>
      </main>

    </div>
  );
}

export default App;
