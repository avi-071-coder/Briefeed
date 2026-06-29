"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ChevronDown, ArrowRight, Bookmark, Heart, Maximize2 } from "lucide-react";
import { Story } from "@/lib/data";
import { SearchModal } from "@/components/SearchModal";
import { TimeMachineModal } from "@/components/TimeMachineModal";
import { StoryModal } from "@/components/StoryModal";
import { ArchiveModal } from "@/components/ArchiveModal";
import { BlogModal } from "@/components/BlogModal";
import { ThreeBackground } from "@/components/ThreeBackground";
import { SmoothScroll } from "@/components/SmoothScroll";
import Image from "next/image";

interface HomeClientProps {
  data: {
    world: Story[];
    nation: Story[];
    sciTech: Story[];
    sportsGaming: Story[];
    business: Story[];
    all: Story[];
    blogs: Story[];
    history: Story[];
  };
}

export function HomeClient({ data }: HomeClientProps) {
  const [showLanding, setShowLanding] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLanding(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SmoothScroll>
      <main className="relative min-h-screen w-full bg-background text-foreground">
        {/* Three.js Premium 3D Background */}
        <ThreeBackground />

        {/* Floating Logo - Flows as user scrolls */}
        <AnimatePresence>
          {!showLanding && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="fixed top-4 left-4 md:top-8 md:left-8 z-50 mix-blend-screen w-16 h-16 md:w-20 md:h-20"
            >
              <div className="relative w-full h-full">
                <Image src="/logo.png" alt="Logo" fill sizes="80px" className="object-contain object-left" priority />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {showLanding ? (
            <LandingExperience key="landing" onComplete={() => setShowLanding(false)} />
          ) : (
            <HomeExperience key="home" data={data} />
          )}
        </AnimatePresence>
      </main>
    </SmoothScroll>
  );
}

function LandingExperience({ onComplete }: { onComplete: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black"
    >
      <div className="relative text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-8 mix-blend-screen"
        >
          {/* Logo Integration: using raw image with mix-blend-screen to remove black box */}
          <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto">
            <Image src="/logo.png" alt="BRIEFEED" fill sizes="(max-width: 768px) 192px, 256px" className="object-contain" priority />
          </div>
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          className="font-serif text-5xl md:text-7xl tracking-widest text-primary font-light uppercase"
        >
          Briefeed
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.8 }}
          className="mt-6 text-sm md:text-lg font-sans tracking-[0.3em] text-muted-foreground uppercase"
        >
          Understand the World in Minutes
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="mt-12 text-xs font-serif tracking-[0.2em] text-[#D4AF37]/70"
        >
          World. Nation. Science & Tech. Sports. Business.
        </motion.div>
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        onClick={onComplete}
        className="absolute bottom-12 flex flex-col items-center text-[#D4AF37] hover:text-[#D4AF37]/100 transition-colors duration-500 group"
      >
        <span className="text-xs uppercase tracking-[0.3em] mb-3 group-hover:drop-shadow-[0_0_8px_rgba(212,175,55,0.5)] transition-all">Enter Today&apos;s Brief</span>
        <ChevronDown className="w-5 h-5 animate-bounce opacity-70 group-hover:opacity-100" />
      </motion.button>
    </motion.div>
  );
}

function HomeExperience({ data }: { data: HomeClientProps["data"] }) {
  const topStory = data.all[0];
  const otherStories = data.all.slice(1, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      className="relative z-10 w-full min-h-screen px-4 py-8 pb-28 md:px-12 md:py-16 md:pb-16 mx-auto"
      style={{ maxWidth: '1600px' }}
    >
      <header className="flex justify-between items-center mb-16 border-b border-[#1C1C1E] pb-8 pt-8 md:pt-4 md:pl-28">
        <div className="flex flex-col">
          <h2 className="text-3xl md:text-4xl font-serif text-white font-light tracking-wide mb-2">
            Hello, <span className="italic text-[#D4AF37]">Reader</span>
          </h2>
          <p className="text-muted-foreground tracking-[0.2em] font-sans text-xs uppercase">
            Today&apos;s Brief
          </p>
        </div>
        <div className="hidden md:flex gap-8 text-xs uppercase tracking-widest text-muted-foreground font-sans items-center">
          <SearchModal data={data.all} />
          <TimeMachineModal />
          <ArchiveModal />
          <BlogModal blogs={data.blogs} />
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#050505]/90 backdrop-blur-xl border-t border-[#1C1C1E] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex justify-between items-center shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
        <div className="flex-1 flex justify-center text-[10px] uppercase tracking-widest text-muted-foreground font-sans">
          <SearchModal data={data.all} />
        </div>
        <div className="flex-1 flex justify-center text-[10px] uppercase tracking-widest text-muted-foreground font-sans">
          <TimeMachineModal />
        </div>
        <div className="flex-1 flex justify-center text-[10px] uppercase tracking-widest text-muted-foreground font-sans">
          <ArchiveModal />
        </div>
        <div className="flex-1 flex justify-center text-[10px] uppercase tracking-widest text-muted-foreground font-sans">
          <BlogModal blogs={data.blogs} />
        </div>
      </div>

      {/* Hero: TOP 10 STORIES OF TODAY */}
      {topStory && (
        <motion.section 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-32"
        >
          <div className="flex items-center gap-4 mb-10">
            <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse" />
            <h3 className="text-xs tracking-[0.3em] text-[#D4AF37] uppercase font-sans">
              Top Stories of Today
            </h3>
          </div>

          <StoryModal story={topStory}>
            <div className="group relative w-full min-h-[65dvh] md:min-h-[75dvh] h-auto overflow-hidden bg-[#111113] border border-[#1C1C1E] hover:border-[#D4AF37]/30 transition-all duration-1000 cursor-pointer text-left flex flex-col justify-end">
              <div className="absolute inset-0 bg-black/60 z-10 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/95 to-transparent z-10 pointer-events-none" />
              <div className="absolute inset-0 bg-[#0B0B0C] group-hover:scale-105 transition-transform duration-[1.5s] ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center">
                {topStory.imageUrl && (
                  <div
                    className="w-full h-full bg-cover bg-center opacity-50 mix-blend-luminosity group-hover:opacity-70 transition-opacity duration-1000"
                    style={{ backgroundImage: `url('${topStory.imageUrl}')` }}
                  ></div>
                )}
              </div>
              
              <div className="relative z-20 p-8 md:p-16 w-full md:w-3/4">
                <div className="flex items-center gap-4 mb-6 text-[10px] md:text-xs font-sans tracking-[0.2em] text-white/50">
                  <span className="uppercase text-[#D4AF37]">01 // {topStory.category}</span>
                  <span className="w-px h-3 bg-white/20"></span>
                  <span>{topStory.sourceName}</span>
                  <span className="w-px h-3 bg-white/20"></span>
                  <span>{topStory.publishedAt}</span>
                </div>
                <h4 className="font-serif text-white leading-[1.1] mb-6 group-hover:text-white/90 transition-colors drop-shadow-2xl" style={{ fontSize: 'clamp(2rem, 5vw, 4.5rem)' }}>
                  {topStory.headline}
                </h4>
                <p className="text-white/60 max-w-2xl text-[clamp(1rem,1.5vw,1.125rem)] font-sans font-light leading-relaxed mb-10 hidden md:block border-l border-[#D4AF37]/30 pl-6">
                  {topStory.summary}
                </p>
                
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-3 bg-transparent text-white px-0 py-2 rounded-sm font-sans text-xs tracking-[0.2em] uppercase group-hover:text-[#D4AF37] transition-colors border-b border-transparent group-hover:border-[#D4AF37]">
                    Read Brief <ArrowRight className="w-4 h-4 transform group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </StoryModal>
        </motion.section>
      )}

      {/* The Briefing - Next stories */}
      {otherStories.length > 0 && (
        <motion.section 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-32"
        >
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {otherStories.map((story, i) => (
              <StoryCard key={story.id} index={i + 1} story={story} />
            ))}
          </div>
        </motion.section>
      )}

      {/* NATION PULSE - Asymmetrical Split */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-32 relative"
      >
        <div className="flex flex-col md:flex-row gap-12 items-stretch min-h-[60dvh]">
          <div className="md:w-1/12 flex items-center justify-center border-r border-[#1C1C1E] hidden md:flex">
             <div className="transform -rotate-90 text-[#D4AF37] font-serif text-3xl whitespace-nowrap tracking-[0.2em]">
                02 // NATION TODAY
             </div>
          </div>
          <div className="md:w-5/12 flex flex-col justify-center py-12">
            <h3 className="text-sm tracking-[0.3em] text-muted-foreground uppercase font-sans mb-8 md:hidden">
              02 // Nation Today
            </h3>
            <div className="space-y-12">
              {data.nation.slice(0, 3).map((story, idx) => (
                <StoryModal key={story.id} story={story}>
                  <div className="group cursor-pointer border-b border-[#1C1C1E] pb-8 last:border-0 hover:pl-4 transition-all duration-500">
                    <p className="text-[10px] tracking-[0.2em] text-[#D4AF37] mb-3 uppercase">{story.sourceName}</p>
                    <h4 className="font-serif text-white/90 mb-3 leading-snug group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.25rem, 2vw, 2rem)' }}>{story.headline}</h4>
                    <p className="text-sm font-light text-white/50">{story.summary}</p>
                  </div>
                </StoryModal>
              ))}
            </div>
          </div>
          <div className="md:w-1/2 relative bg-[#111113] overflow-hidden group">
            {data.nation[0]?.imageUrl && (
              <div 
                className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-50 group-hover:scale-105 transition-transform duration-[2s]"
                style={{ backgroundImage: `url('${data.nation[0].imageUrl}')` }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] to-transparent pointer-events-none" />
          </div>
        </div>
        </motion.section>

      {/* SCIENCE PULSE - Alternating Asymmetrical */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-32 relative"
      >
        <div className="flex flex-col md:flex-row-reverse gap-12 items-stretch min-h-[60dvh]">
          <div className="md:w-1/12 flex items-center justify-center border-l border-[#1C1C1E] hidden md:flex">
             <div className="transform -rotate-90 text-[#D4AF37] font-serif text-3xl whitespace-nowrap tracking-[0.2em]">
                03 // SCIENCE & TECH
             </div>
          </div>
          <div className="md:w-5/12 flex flex-col justify-center py-12 text-right">
            <h3 className="text-sm tracking-[0.3em] text-muted-foreground uppercase font-sans mb-8 md:hidden text-left">
              03 // Science & Tech
            </h3>
            <div className="space-y-12">
              {data.sciTech.slice(0, 3).map((story, idx) => (
                <StoryModal key={story.id} story={story}>
                  <div className="group cursor-pointer border-b border-[#1C1C1E] pb-8 last:border-0 hover:pr-4 transition-all duration-500 text-left md:text-right">
                    <p className="text-[10px] tracking-[0.2em] text-[#D4AF37] mb-3 uppercase">{story.sourceName}</p>
                    <h4 className="font-serif text-white/90 mb-3 leading-snug group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.25rem, 2vw, 2rem)' }}>{story.headline}</h4>
                    <p className="text-sm font-light text-white/50">{story.summary}</p>
                  </div>
                </StoryModal>
              ))}
            </div>
          </div>
          <div className="md:w-1/2 relative bg-[#111113] overflow-hidden group">
            {data.sciTech[0]?.imageUrl && (
              <div 
                className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-40 group-hover:scale-105 transition-transform duration-[2s]"
                style={{ backgroundImage: `url('${data.sciTech[0].imageUrl}')` }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-l from-[#0B0B0C] to-transparent pointer-events-none" />
          </div>
        </div>
        </motion.section>

      {/* WORLD PULSE - Newspaper Layout */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-32"
      >
        <div className="border-y-2 border-[#1C1C1E] py-6 mb-12 flex justify-between items-center">
          <h3 className="text-4xl md:text-6xl font-serif text-white uppercase tracking-wider">World Affairs</h3>
          <p className="text-xs font-sans tracking-[0.3em] text-muted-foreground uppercase hidden md:block">04 // Global Intelligence</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 border-r border-[#1C1C1E] pr-8">
             {data.world[4] && (
                <StoryModal story={data.world[4]}>
                  <div className="group cursor-pointer text-left">
                    {data.world[4].imageUrl && (
                      <div className="w-full h-64 bg-[#111113] mb-6 overflow-hidden">
                        <div className="w-full h-full bg-cover bg-center mix-blend-luminosity opacity-60 group-hover:scale-105 transition-transform duration-1000" style={{backgroundImage: `url('${data.world[4].imageUrl}')`}} />
                      </div>
                    )}
                    <h4 className="font-serif text-white mb-4 group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>{data.world[4].headline}</h4>
                    <p className="text-white/60 font-light font-sans mb-4">{data.world[4].summary}</p>
                    <p className="text-[10px] tracking-[0.2em] text-[#D4AF37] uppercase">{data.world[4].sourceName}</p>
                  </div>
                </StoryModal>
             )}
          </div>
          <div className="md:col-span-1 border-r border-[#1C1C1E] pr-8 flex flex-col gap-8">
            {data.world.slice(5, 7).map((story) => (
              <StoryModal key={story.id} story={story}>
                <div className="group cursor-pointer text-left border-b border-[#1C1C1E] pb-8 last:border-0">
                  <h4 className="font-serif text-white mb-3 group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)' }}>{story.headline}</h4>
                  <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase">{story.sourceName}</p>
                </div>
              </StoryModal>
            ))}
          </div>
          <div className="md:col-span-1 flex flex-col gap-8">
            {data.world.slice(7, 10).map((story) => (
              <StoryModal key={story.id} story={story}>
                <div className="group cursor-pointer text-left border-b border-[#1C1C1E] pb-8 last:border-0">
                  <h4 className="font-serif text-white/80 mb-2 group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.125rem, 1.5vw, 1.5rem)' }}>{story.headline}</h4>
                  <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase">{story.publishedAt}</p>
                </div>
              </StoryModal>
            ))}
          </div>
        </div>
      </motion.section>

      {/* BUSINESS & MARKETS - Financial Matrix */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-32"
      >
        <h3 className="text-xs tracking-[0.3em] text-muted-foreground uppercase font-sans mb-12 flex items-center gap-4">
          <div className="w-8 h-px bg-[#1C1C1E]" />
          05 // Business & Markets
          <div className="flex-1 h-px bg-[#1C1C1E]" />
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {data.business.slice(0, 3).map((story, i) => (
             <StoryCard key={story.id} index={i + 1} story={story} />
          ))}
        </div>
      </motion.section>

      {/* SPORTS & GAMING - Immersive Horizontal Cinematic */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-32"
      >
        <h3 className="text-xs tracking-[0.3em] text-muted-foreground uppercase font-sans mb-12 flex items-center gap-4">
          <div className="w-8 h-px bg-[#1C1C1E]" />
          06 // Sports & Gaming
          <div className="flex-1 h-px bg-[#1C1C1E]" />
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.sportsGaming.slice(0, 2).map((story) => (
            <StoryModal key={story.id} story={story}>
               <div className="group relative min-h-[40dvh] h-auto overflow-hidden bg-[#111113] cursor-pointer">
                  {story.imageUrl && (
                    <div className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-40 group-hover:opacity-60 group-hover:scale-105 transition-all duration-1000" style={{backgroundImage: `url('${story.imageUrl}')`}} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                     <p className="text-[10px] tracking-[0.2em] text-[#D4AF37] uppercase mb-2">{story.sourceName}</p>
                     <h4 className="font-serif text-white group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.25rem, 2.5vw, 2rem)' }}>{story.headline}</h4>
                  </div>
               </div>
            </StoryModal>
          ))}
        </div>
      </motion.section>

      {/* HISTORY TODAY - Museum Layout */}
      <motion.section 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-24 relative overflow-hidden rounded-xl border border-[#1C1C1E] bg-[#111113]"
      >
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay opacity-10" />
         <div className="relative p-12 md:p-24 text-center">
            <h3 className="text-sm tracking-[0.4em] text-[#D4AF37] uppercase font-sans mb-6">
              History Pulse
            </h3>
            <h4 className="text-4xl md:text-6xl font-serif text-white mb-8 max-w-4xl mx-auto leading-tight">
              Understand the foundations of the present by exploring the archives of the past.
            </h4>
            
            <div className="max-w-2xl mx-auto mb-16 space-y-6">
               {data.history.slice(0, 3).map((event) => (
                 <div key={event.id} className="border-l-2 border-[#D4AF37]/30 pl-6 text-left hover:border-[#D4AF37] transition-colors">
                    <p className="text-2xl font-serif text-white/90 mb-2">{event.headline}</p>
                    <p className="text-sm font-sans font-light text-white/60">{event.summary}</p>
                 </div>
               ))}
            </div>

            <TimeMachineModal>
              <button className="border border-[#D4AF37]/50 text-[#D4AF37] px-8 py-4 rounded-sm font-sans text-xs tracking-[0.2em] uppercase hover:bg-[#D4AF37] hover:text-black transition-all">
                Enter The Time Machine
              </button>
            </TimeMachineModal>
         </div>
      </motion.section>
    </motion.div>
  );
}

function StoryCard({ index, story }: { index: number; story: Story }) {
  return (
    <StoryModal story={story}>
      <div className="group flex flex-col p-8 bg-[#111113] border border-[#1C1C1E] hover:border-[#D4AF37]/30 transition-all duration-700 cursor-pointer text-left w-full h-full relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-bl-full blur-2xl transform translate-x-16 -translate-y-16 group-hover:bg-[#D4AF37]/10 transition-colors" />
        <div className="flex items-center gap-3 mb-6 text-[10px] font-sans tracking-[0.2em] text-white/40">
          <span className="uppercase text-[#D4AF37]">0{index + 1}</span>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <span className="uppercase">{story.category}</span>
        </div>
        <h4 className="font-serif text-white mb-4 leading-snug group-hover:text-[#D4AF37] transition-colors" style={{ fontSize: 'clamp(1.25rem, 2.5vw, 2rem)' }}>
          {story.headline}
        </h4>
        <p className="text-sm text-white/50 leading-relaxed flex-grow font-sans font-light">
          {story.summary}
        </p>
        <div className="mt-8 pt-6 border-t border-[#1C1C1E] flex items-center justify-between text-white/40 group-hover:text-white/70 transition-colors">
          <span className="text-[10px] font-sans tracking-[0.2em] uppercase">{story.sourceName}</span>
        </div>
      </div>
    </StoryModal>
  );
}
