/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  BookOpen, 
  CheckCircle2, 
  Loader2, 
  AlertCircle, 
  RefreshCw,
  Image as ImageIcon,
  ArrowRight,
  GraduationCap,
  Eye
} from "lucide-react";
import Markdown from "react-markdown";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("Scanning Board Style...");
  const [result, setResult] = useState<{ text: string; solution: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let timers: NodeJS.Timeout[] = [];
    if (isLoading) {
      setLoadingMsg("Scanning Board Style...");
      timers.push(setTimeout(() => setLoadingMsg("Analyzing complex problem..."), 3000));
      timers.push(setTimeout(() => setLoadingMsg("Consulting NCERT guidelines..."), 6000));
      timers.push(setTimeout(() => setLoadingMsg("Deriving final solution..."), 9000));
    } else {
      setLoadingMsg("Scanning Board Style...");
    }
    return () => timers.forEach(clearTimeout);
  }, [isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("/api/solve", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.details || data.error || "An unexpected error occurred while processing your question.";
        throw new Error(errorMsg);
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF9] text-gray-900 font-sans selection:bg-orange-100">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 p-1.5 rounded-lg flex items-center gap-0.5">
              <Eye className="w-4 h-4 text-white" />
              <Eye className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">NCERT <span className="text-orange-500">Vision</span></span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-500 hidden sm:block">
              Grade 12 • Step-by-Step Solutions
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid gap-12">
          {/* Hero Section */}
          <section className="text-center space-y-4">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-[1.1]"
            >
              Master Your Boards with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">Official NCERT Methods</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-gray-500 max-w-xl mx-auto text-lg"
            >
              No short tricks. No lazy answers. Just clear, board-approved step-marking solutions for your worksheets.
            </motion.p>
          </section>

          {/* Upload Section */}
          <section className="max-w-2xl mx-auto w-full">
            <AnimatePresence mode="wait">
              {!preview ? (
                <motion.div
                  key="upload-prompt"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative border-2 border-dashed border-gray-200 rounded-3xl p-12 text-center hover:border-orange-400 hover:bg-orange-50 transition-all cursor-pointer"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <div className="bg-white shadow-sm w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-orange-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Upload Worksheet</h3>
                  <p className="text-gray-400">Click to browse or drag and drop your photo here</p>
                  <div className="mt-8 flex justify-center gap-4 text-xs font-medium uppercase tracking-widest text-gray-400">
                    <span>Physics</span>
                    <span>•</span>
                    <span>Chemistry</span>
                    <span>•</span>
                    <span>Maths</span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="preview-state"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden"
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="relative w-full md:w-1/3 aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
                      <img src={preview} alt="Upload Preview" className="w-full h-full object-cover" />
                      {isLoading && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                          <div className="relative flex items-center justify-center">
                            <motion.div
                              animate={{ 
                                x: [-20, 20, -20],
                                scale: [1, 1.1, 1]
                              }}
                              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                              className="flex gap-4"
                            >
                              <div className="bg-white/20 p-2 rounded-full backdrop-blur-md border border-white/30">
                                <Eye className="w-8 h-8 text-white" />
                              </div>
                              <div className="bg-white/20 p-2 rounded-full backdrop-blur-md border border-white/30">
                                <Eye className="w-8 h-8 text-white" />
                              </div>
                            </motion.div>
                            {/* Scanning line */}
                            <motion.div 
                              animate={{ top: ["0%", "100%", "0%"] }}
                              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                              className="absolute left-[-20%] right-[-20%] h-0.5 bg-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.8)] z-10"
                            />
                          </div>
                          <div className="text-center">
                            <motion.p 
                                key={loadingMsg}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-white text-xs font-bold uppercase tracking-widest mb-1"
                            >
                                {loadingMsg}
                            </motion.p>
                            <Loader2 className="w-4 h-4 text-orange-400 animate-spin mx-auto" />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 space-y-6">
                      <div className="space-y-1">
                        <h3 className="font-bold text-lg">Question Photo Loaded</h3>
                        <p className="text-sm text-gray-400">Ready to derive NCERT-style solution</p>
                      </div>

                      <div className="flex flex-col gap-3">
                        <button
                          disabled={isLoading}
                          onClick={handleSubmit}
                          className="w-full h-12 bg-gray-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-50"
                        >
                          {isLoading ? "Analyzing..." : "Derive Solution"}
                          {!isLoading && <ArrowRight className="w-4 h-4" />}
                        </button>
                        <button
                          disabled={isLoading}
                          onClick={reset}
                          className="w-full h-12 border border-gray-200 text-gray-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Try Another
                        </button>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-start gap-3 border border-red-100"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <p className="text-sm font-medium">{error}</p>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Results Section */}
          <AnimatePresence>
            {result && (
              <motion.section
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-[2rem] shadow-2xl shadow-gray-200/50 border border-orange-100 overflow-hidden">
                  <div className="bg-orange-50 px-8 py-5 border-b border-orange-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-orange-600" />
                      <h2 className="font-bold text-orange-950">Official NCERT Solution</h2>
                    </div>
                    <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-orange-200 shadow-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-orange-900">Verified Board Method</span>
                    </div>
                  </div>
                  
                  <div className="p-8 md:p-12 text-gray-800">
                    <div className="markdown-body">
                      <Markdown>
                        {result.solution}
                      </Markdown>
                    </div>
                  </div>

                  <div className="bg-gray-50 px-8 py-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-500 font-medium">
                      Did this help? Share with your classmates!
                    </div>
                    <button 
                      onClick={() => window.print()}
                      className="px-6 h-10 bg-white border border-gray-200 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 transition-all active:scale-95"
                    >
                      Print Solution
                    </button>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-400 text-sm">
        <p>© 2026 NCERT Method-Matched Tutor • Built for Excellence</p>
      </footer>
    </div>
  );
}
