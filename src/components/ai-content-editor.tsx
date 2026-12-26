'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';

export function AIContentEditor() {
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('business');
  const [language, setLanguage] = useState('en');
  const [seoScore, setSeoScore] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const analyzeSEO = (val: string) => {
    setTopic(val);
    let score = 0;
    if (val.length > 10) score += 30;
    if (val.match(/\d+/)) score += 20;
    if (/guide|2025|ultimate|best/i.test(val)) score += 50;
    setSeoScore(Math.min(100, score));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    // API call to /api/ai-generate would go here
    setTimeout(() => setIsGenerating(false), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-2xl shadow-lg"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6">🧬 AI Content Synthesizer</h2>
      
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Topic / Title *</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => analyzeSEO(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="e.g., The Ultimate Guide to Quantum Leadership in 2025"
          />
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">SEO Score:</span>
            <div className="flex-1 bg-gray-200 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  seoScore > 70 ? 'bg-green-500' : seoScore > 40 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${seoScore}%` }}
              />
            </div>
            <span className="text-xs font-bold">{seoScore}/100</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg"
            >
              <option value="business">Business</option>
              <option value="technology">Technology</option>
              <option value="health">Health</option>
              <option value="education">Education</option>
              <option value="research">Research</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg"
            >
              <option value="en">🇬🇧 English</option>
              <option value="hi">🇮🇳 Hindi</option>
              <option value="mr">🇮🇳 Marathi</option>
              <option value="ta">🇮🇳 Tamil</option>
              <option value="es">🇪🇸 Spanish</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !topic}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isGenerating ? '⏳ Synthesizing...' : '🚀 Generate & Publish'}
        </button>
      </div>
    </motion.div>
  );
}
