"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X, Share2, Loader2, ExternalLink } from "lucide-react";
import { Story } from "@/lib/data";
import { useState, useEffect } from "react";

interface StoryModalProps {
  story: Story;
  children: React.ReactNode;
}

export function StoryModal({ story, children }: StoryModalProps) {
  const [open, setOpen] = useState(false);
  const [quickSummary, setQuickSummary] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (open && !quickSummary && story.category !== "HISTORY") {
      setIsAnalyzing(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline: story.headline, summary: story.summary }),
        signal: controller.signal
      })
      .then(res => res.json())
      .then(data => {
        clearTimeout(timeoutId);
        if (!data.error && data.quickSummary) {
          setQuickSummary(data.quickSummary);
        }
      })
      .catch(err => {
        console.warn("AI Summary failed:", err);
      })
      .finally(() => setIsAnalyzing(false));
    }
  }, [open, story, quickSummary]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: story.headline,
        text: story.summary,
        url: window.location.href,
      }).catch(() => {});
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        {children}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 transition-all duration-700" />
        <Dialog.Content className="fixed top-0 right-0 w-full md:w-2/3 lg:w-1/2 h-full bg-background border-l border-border/50 shadow-2xl z-50 overflow-y-auto scrollbar-hide outline-none animate-in slide-in-from-right-full duration-500 ease-out">
          
          {story.imageUrl && (
            <div className="relative w-full h-[40vh] bg-muted">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url('${story.imageUrl}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <Dialog.Close asChild>
                <button className="absolute top-[max(1.5rem,env(safe-area-inset-top))] right-6 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-black/80 transition-all border border-white/10">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>
          )}

          <div className="p-8 md:p-12 -mt-16 relative z-10">
            {!story.imageUrl && (
              <div className="flex justify-end mb-8 pt-[env(safe-area-inset-top)]">
                <Dialog.Close asChild>
                  <button className="w-10 h-10 bg-card rounded-full flex items-center justify-center text-muted-foreground hover:text-white transition-all border border-border/50">
                    <X className="w-5 h-5" />
                  </button>
                </Dialog.Close>
              </div>
            )}
            
            {/* Category & Source */}
            <div className="flex items-center gap-3 mb-6 text-xs font-sans tracking-widest text-muted-foreground uppercase">
              <span className="border border-white/10 px-3 py-1 rounded-sm bg-white/5">{story.category}</span>
              <span>{story.sourceName}</span>
            </div>

            {/* Headline */}
            <h2 className="font-serif text-white leading-tight mb-6" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
              {story.headline}
            </h2>

            {/* Published Date */}
            <p className="text-sm font-sans text-[#D4AF37] mb-8 tracking-wide">
              Published on {story.publishedAt}
            </p>

            {/* Share Button */}
            <div className="flex gap-4 mb-10 pb-8 border-b border-border/50">
              <button 
                onClick={handleShare}
                className="flex items-center gap-2 text-sm uppercase tracking-widest font-sans text-muted-foreground hover:text-white transition-colors"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>

            {/* Quick Summary Section */}
            <div className="mb-16">
              <h3 className="text-lg font-sans tracking-[0.15em] uppercase text-[#D4AF37] mb-6 font-medium">
                Quick Summary
              </h3>

              {isAnalyzing && (
                <div className="flex items-center gap-3 py-8">
                  <Loader2 className="w-5 h-5 text-[#D4AF37] animate-spin" />
                  <span className="text-sm font-sans text-[#D4AF37]/80 tracking-wider uppercase animate-pulse">Analyzing...</span>
                </div>
              )}

              {!isAnalyzing && quickSummary && (
                <p className="font-sans font-light text-white/85 leading-[1.9] text-base">
                  {quickSummary}
                </p>
              )}

              {!isAnalyzing && !quickSummary && (
                <p className="font-sans font-light text-white/85 leading-[1.9] text-base">
                  {story.summary}
                </p>
              )}
            </div>

            {/* Read Full Story */}
            <div className="mt-8 pb-12 text-center">
              {story.sourceUrl ? (
                <a
                  href={story.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 border border-[#D4AF37]/50 text-[#D4AF37] px-8 py-4 rounded-sm font-sans text-sm tracking-widest uppercase hover:bg-[#D4AF37] hover:text-black transition-all"
                >
                  Read Full Story <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <span className="inline-block border border-white/10 text-white/30 px-8 py-4 rounded-sm font-sans text-sm tracking-widest uppercase cursor-not-allowed">
                  Source Unavailable
                </span>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
