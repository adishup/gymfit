/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Dumbbell, Phone, User, Target, CheckCircle2, AlertCircle, Loader2, Play } from 'lucide-react';
import { useGeminiLive } from './hooks/useGeminiLive';

export default function App() {
  const { isConnected, isConnecting, error, transcript, memberData, connect, disconnect } = useGeminiLive();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-emerald-500/30">
      {/* Background Grid Decoration */}
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-12 flex flex-col min-h-screen">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              <Dumbbell className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight uppercase italic">Jordan</h1>
              <p className="text-xs font-mono text-emerald-500 uppercase tracking-widest">Gym Registration Coordinator</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                {isConnected ? 'Live Session' : 'Offline'}
              </span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 flex-1">
          {/* Left Column: Call Interface */}
          <div className="lg:col-span-7 flex flex-col">
            <section className="flex-1 flex flex-col items-center justify-center text-center mb-12">
              <AnimatePresence mode="wait">
                {!isConnected && !isConnecting ? (
                  <motion.div 
                    key="start"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-8"
                  >
                    <div className="space-y-4 text-left">
                      <h2 className="text-5xl sm:text-7xl font-black tracking-tighter uppercase italic leading-[0.85]">
                        Ready to <br/><span className="text-emerald-500">Transform?</span>
                      </h2>
                      <p className="text-zinc-400 text-lg max-w-md">
                        Jordan is ready to help you kickstart your fitness journey. Start a voice call to register or book a tour.
                      </p>
                    </div>

                    <div className="flex justify-start">
                      <button
                        onClick={connect}
                        className="group relative px-12 py-6 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xl uppercase italic tracking-wider rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(16,185,129,0.2)]"
                      >
                        <div className="flex items-center gap-3">
                          <Play className="fill-current w-6 h-6" />
                          Start Call
                        </div>
                      </button>
                    </div>
                  </motion.div>
                ) : isConnecting ? (
                  <motion.div 
                    key="connecting"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-6"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full animate-pulse" />
                      <Loader2 className="w-20 h-20 text-emerald-500 animate-spin relative z-10" />
                    </div>
                    <p className="text-xl font-mono uppercase tracking-[0.2em] text-emerald-500 animate-pulse">
                      Connecting to Jordan...
                    </p>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="active"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full space-y-8"
                  >
                    {/* Voice Visualizer Mockup */}
                    <div className="flex items-center justify-center gap-1.5 h-32">
                      {[...Array(24)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ 
                            height: [10, Math.random() * 80 + 10, 10],
                          }}
                          transition={{ 
                            repeat: Infinity, 
                            duration: 0.4 + Math.random() * 0.4,
                            ease: "easeInOut"
                          }}
                          className="w-2 bg-emerald-500 rounded-full opacity-60"
                        />
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-mono uppercase tracking-widest text-emerald-500">Jordan is listening...</h3>
                      <p className="text-zinc-400 italic">"I'm here to help you hit those goals!"</p>
                    </div>

                    <div className="flex justify-center gap-4">
                      <button
                        onClick={disconnect}
                        className="px-8 py-4 bg-red-500/10 border border-red-500/50 hover:bg-red-500 text-red-500 hover:text-white font-bold uppercase tracking-widest rounded-xl transition-all"
                      >
                        End Session
                      </button>
                    </div>

                    {/* Transcript Area */}
                    <div 
                      ref={scrollRef}
                      className="w-full h-64 overflow-y-auto bg-white/5 border border-white/10 rounded-2xl p-6 text-left space-y-4 scrollbar-hide"
                    >
                      {transcript.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-30">
                          <Mic className="w-8 h-8 mb-2" />
                          <p className="text-xs font-mono uppercase tracking-widest">Transcript will appear here...</p>
                        </div>
                      ) : (
                        transcript.map((entry, i) => (
                          <div key={i} className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-1">
                              {entry.role === 'user' ? 'You' : 'Jordan'}
                            </span>
                            <p className={`px-4 py-2 rounded-xl text-sm max-w-[85%] ${
                              entry.role === 'user' 
                                ? 'bg-emerald-500 text-black font-medium' 
                                : 'bg-white/10 text-zinc-200'
                            }`}>
                              {entry.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>

          {/* Right Column: Registration Website / Form */}
          <div className="lg:col-span-5">
            <section className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl sticky top-12">
              <div className="bg-zinc-800 px-6 py-4 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                    <div className="w-3 h-3 rounded-full bg-green-500/50" />
                  </div>
                  <div className="ml-4 px-3 py-1 bg-black/20 rounded-md text-[10px] font-mono text-zinc-500">
                    gym-registration.com/new-member
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold tracking-tight">New Member Registration</h3>
                  <p className="text-zinc-500 text-sm">Fill out the details below to get started.</p>
                </div>

                <div className="space-y-6">
                  {/* Fitness Goal */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <Target className="w-3 h-3" /> Fitness Goal
                    </label>
                    <div className={`p-4 rounded-xl border transition-all duration-500 ${
                      memberData.fitnessGoal 
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
                        : 'bg-white/5 border-white/10 text-zinc-600'
                    }`}>
                      {memberData.fitnessGoal || "Waiting for input..."}
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <User className="w-3 h-3" /> Full Name
                    </label>
                    <div className={`p-4 rounded-xl border transition-all duration-500 ${
                      memberData.fullName 
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
                        : 'bg-white/5 border-white/10 text-zinc-600'
                    }`}>
                      {memberData.fullName || "Waiting for input..."}
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <Phone className="w-3 h-3" /> Phone Number
                    </label>
                    <div className={`p-4 rounded-xl border transition-all duration-500 ${
                      memberData.phoneNumber 
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
                        : 'bg-white/5 border-white/10 text-zinc-600'
                    }`}>
                      {memberData.phoneNumber || "Waiting for input..."}
                    </div>
                  </div>

                  {/* Closing Action */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <CheckCircle2 className="w-3 h-3" /> Closing Action
                    </label>
                    <div className={`p-4 rounded-xl border transition-all duration-500 ${
                      memberData.closingAction 
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
                        : 'bg-white/5 border-white/10 text-zinc-600'
                    }`}>
                      {memberData.closingAction || "Waiting for input..."}
                    </div>
                  </div>
                </div>

                {/* Submit Button (Disabled until all fields filled) */}
                <button 
                  disabled={!memberData.fitnessGoal || !memberData.fullName || !memberData.phoneNumber || !memberData.closingAction}
                  className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all ${
                    memberData.fitnessGoal && memberData.fullName && memberData.phoneNumber && memberData.closingAction
                      ? 'bg-emerald-500 text-black hover:scale-[1.02] shadow-lg shadow-emerald-500/20'
                      : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                  }`}
                >
                  Complete Registration
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* Error Handling */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </motion.div>
        )}

        {/* Footer */}
        <footer className="mt-auto pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-600 text-[10px] font-mono uppercase tracking-widest">
          <p>© 2024 Jordan Fitness Systems</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Support</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
