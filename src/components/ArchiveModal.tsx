"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { X, BookOpen, ChevronRight, Loader2, ExternalLink, ArrowLeft } from "lucide-react";
import { Story } from "@/lib/data";

export function ArchiveModal() {
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(false);

  // Generate past 10 dates
  const pastDates = Array.from({ length: 10 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (i + 1));
    return d;
  });

  const handleDateClick = async (date: Date) => {
    setSelectedDate(date);
    setLoading(true);
    try {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;

      const res = await fetch(`/api/news-archive?date=${encodeURIComponent(dateStr)}`);
      const data = await res.json();
      setStories(data);
    } catch (error) {
      console.error(error);
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedDate(null);
    setStories([]);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setSelectedDate(null); setStories([]); } }}>
      <Dialog.Trigger asChild>
        <button className="flex items-center gap-2 hover:text-white transition-colors group">
          <BookOpen className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          <span>Archive</span>
        </button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0" />
            </Dialog.Overlay>
            <Dialog.Content className="fixed inset-0 z-50 flex flex-col p-6 md:p-12 overflow-hidden">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full max-w-7xl mx-auto flex flex-col relative"
              >
                <Dialog.Close className="absolute top-0 right-0 text-white/40 hover:text-white transition-colors z-20">
                  <X className="w-8 h-8" />
                </Dialog.Close>

                {!selectedDate ? (
                  <>
                    {/*Grid view for archieve*/}
                    <div className="mb-12 mt-8">
                      <h2 className="text-sm font-sans tracking-[0.4em] text-[#D4AF37] uppercase mb-4">News Archive</h2>
                      <h3 className="text-4xl md:text-7xl font-serif text-white font-light tracking-wide">Last 10 Days</h3>
                      <p className="text-sm font-sans text-white/40 mt-2">Tap a date to load the top 10 headlines from that day</p>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-4 scrollbar-hide">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 pb-12">
                        {pastDates.map((date, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleDateClick(date)}
                            className="group relative border border-[#1C1C1E] bg-[#111113] p-6 hover:border-[#D4AF37]/50 transition-all cursor-pointer text-left w-full"
                          >
                            <div className="text-[10px] tracking-[0.2em] font-sans text-[#D4AF37] uppercase mb-3">
                              {date.toLocaleDateString('en-US', { weekday: 'short' })}
                            </div>
                            <h4 className="text-2xl md:text-3xl font-serif text-white mb-1">
                              {date.toLocaleDateString('en-US', { day: 'numeric' })}
                            </h4>
                            <p className="text-sm font-light text-white/40 mb-6">
                              {date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                            </p>

                            <div className="flex items-center text-[10px] tracking-[0.2em] uppercase text-white/30 group-hover:text-[#D4AF37] transition-colors font-sans">
                              View Headlines <ChevronRight className="w-3 h-3 ml-1 transform group-hover:translate-x-1 transition-transform" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Archive Detail View */}
                    <div className="mb-8 mt-8">
                      <button
                        onClick={handleBack}
                        className="text-xs font-sans tracking-[0.2em] text-white/40 hover:text-white transition-colors uppercase mb-6 flex items-center gap-2"
                      >
                        <ArrowLeft className="w-3 h-3" /> Back to Archive
                      </button>
                      <h2 className="text-sm font-sans tracking-[0.4em] text-[#D4AF37] uppercase mb-4">Top Headlines</h2>
                      <h3 className="text-3xl md:text-6xl font-serif text-white font-light tracking-wide">
                        {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </h3>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-4 scrollbar-hide">
                      {loading ? (
                        <div className="flex flex-col items-center justify-center py-24 gap-4">
                          <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
                          <p className="text-xs font-sans tracking-[0.2em] text-white/30 uppercase">Retrieving headlines...</p>
                        </div>
                      ) : stories.length > 0 ? (
                        <div className="space-y-6 pb-12">
                          {stories.map((story, idx) => (
                            <div key={story.id} className="border-b border-[#1C1C1E] pb-6 last:border-0 hover:pl-4 transition-all duration-500">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="text-xs font-sans tracking-[0.2em] text-[#D4AF37] font-bold">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="text-[10px] tracking-[0.2em] text-white/30 uppercase font-sans">{story.sourceName}</span>
                                {story.publishedAt && (
                                  <>
                                    <span className="text-white/10">•</span>
                                    <span className="text-[10px] tracking-[0.2em] text-white/20 font-sans">{story.publishedAt}</span>
                                  </>
                                )}
                              </div>
                              <p className="text-lg md:text-xl font-serif text-white/90 mb-2 leading-snug">{story.headline}</p>
                              {story.summary && story.summary !== story.headline && (
                                <p className="text-sm font-light text-white/50 mb-3">{story.summary}</p>
                              )}
                              {story.sourceUrl && (
                                <a
                                  href={story.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] text-white/30 uppercase hover:text-[#D4AF37] transition-colors font-sans"
                                >
                                  Read full article <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-24 text-white/30 font-sans">
                          <p className="mb-2">No headlines found for this date.</p>
                          <p className="text-xs text-white/20">Google News may not have cached results for this day.</p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
