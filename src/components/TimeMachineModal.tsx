"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X, Clock, Hourglass, ExternalLink, Newspaper } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Story } from "@/lib/data";
import { StoryModal } from "@/components/StoryModal";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function TimeMachineModal({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"history" | "headlines">("history");

  // History tab state (month + day only) - using static defaults to prevent hydration mismatch
  const [mounted, setMounted] = useState(false);
  const [month, setMonth] = useState("1");
  const [day, setDay] = useState("1");
  const [historyEvents, setHistoryEvents] = useState<Story[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [searchedHistoryDate, setSearchedHistoryDate] = useState("");

  useEffect(() => {
    setMounted(true);
    const now = new Date();
    setMonth(String(now.getMonth() + 1));
    setDay(String(now.getDate()));
  }, []);

  // Headlines tab state (full date)
  const [headlineDate, setHeadlineDate] = useState("");
  const [headlines, setHeadlines] = useState<Story[]>([]);
  const [headlinesLoading, setHeadlinesLoading] = useState(false);
  const [searchedHeadlineDate, setSearchedHeadlineDate] = useState("");

  const handleHistorySearch = async () => {
    if (!month || !day) return;
    setHistoryLoading(true);
    try {
      const mm = String(month).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      const dateStr = `2000-${mm}-${dd}`;
      const res = await fetch(`/api/history?date=${encodeURIComponent(dateStr)}`);
      const data = await res.json();
      setHistoryEvents(data);
      setSearchedHistoryDate(`${MONTHS[parseInt(month) - 1]} ${day}`);
    } catch (error) {
      console.error(error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleHeadlineSearch = async () => {
    if (!headlineDate) return;
    setHeadlinesLoading(true);
    try {
      const res = await fetch(`/api/news-archive?date=${encodeURIComponent(headlineDate)}`);
      const data = await res.json();
      setHeadlines(data);
      const parts = headlineDate.split('-');
      const displayDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      setSearchedHeadlineDate(displayDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
    } catch (error) {
      console.error(error);
    } finally {
      setHeadlinesLoading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setHistoryEvents([]); setHeadlines([]); setSearchedHistoryDate(''); setSearchedHeadlineDate(''); } }}>
      <Dialog.Trigger asChild>
        {children ? (
          children
        ) : (
          <button className="flex items-center gap-2 hover:text-white transition-colors group">
            <Clock className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            <span>Time Machine</span>
          </button>
        )}
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay className="fixed inset-0 bg-black/90 backdrop-blur-md z-50">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0" />
            </Dialog.Overlay>
            <Dialog.Content className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-4xl bg-[#0B0B0C] border border-[#1C1C1E] p-6 md:p-12 relative overflow-hidden flex flex-col max-h-[90vh]"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/5 rounded-bl-full blur-3xl transform translate-x-32 -translate-y-32" />
                
                <Dialog.Close className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors z-20">
                  <X className="w-6 h-6" />
                </Dialog.Close>
                
                <div className="text-center mb-6 relative z-10 shrink-0">
                  <Clock className="w-8 h-8 mx-auto mb-3 text-[#D4AF37] opacity-80" />
                  <h2 className="text-3xl md:text-5xl font-serif text-white mb-4">Time Machine</h2>
                  
                  {/* Tab Switcher */}
                  <div className="flex items-center justify-center gap-0 border border-[#1C1C1E] max-w-md mx-auto mb-6">
                    <button
                      onClick={() => setTab("history")}
                      className={`flex-1 py-3 px-4 text-xs tracking-[0.2em] uppercase font-sans transition-all ${tab === 'history' ? 'bg-[#D4AF37] text-black font-medium' : 'text-white/50 hover:text-white'}`}
                    >
                      On This Day
                    </button>
                    <button
                      onClick={() => setTab("headlines")}
                      className={`flex-1 py-3 px-4 text-xs tracking-[0.2em] uppercase font-sans transition-all ${tab === 'headlines' ? 'bg-[#D4AF37] text-black font-medium' : 'text-white/50 hover:text-white'}`}
                    >
                      <span className="flex items-center justify-center gap-1"><Newspaper className="w-3 h-3" /> Headlines Lookup</span>
                    </button>
                  </div>
                </div>

                {tab === "history" ? (
                  <>
                    {/* History Tab — Month + Day only */}
                    <div className="shrink-0 mb-6">
                      <p className="font-sans text-xs tracking-[0.2em] text-white/40 uppercase text-center mb-4">
                        Pick a month & day — see what happened throughout history
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto">
                        <select
                          value={month}
                          onChange={(e) => setMonth(e.target.value)}
                          className="w-full sm:w-auto bg-[#111113] border border-[#1C1C1E] px-4 py-3 text-white font-sans outline-none focus:border-[#D4AF37] transition-colors appearance-none cursor-pointer"
                        >
                          {MONTHS.map((m, i) => (
                            <option key={i} value={String(i + 1)}>{m}</option>
                          ))}
                        </select>
                        <select
                          value={day}
                          onChange={(e) => setDay(e.target.value)}
                          className="w-full sm:w-auto bg-[#111113] border border-[#1C1C1E] px-4 py-3 text-white font-sans outline-none focus:border-[#D4AF37] transition-colors appearance-none cursor-pointer"
                        >
                          {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                            <option key={d} value={String(d)}>{d}</option>
                          ))}
                        </select>
                        <button
                          onClick={handleHistorySearch}
                          disabled={historyLoading}
                          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-black px-8 py-3 font-sans text-xs tracking-widest uppercase hover:bg-[#D4AF37] hover:text-white transition-all disabled:opacity-50"
                        >
                          {historyLoading ? <Hourglass className="w-4 h-4 animate-spin" /> : "Engage"}
                        </button>
                      </div>
                    </div>

                    {searchedHistoryDate && historyEvents.length > 0 && (
                      <p className="text-center text-sm font-sans text-white/50 mb-4 shrink-0">
                        Top 10 historical events for <span className="text-[#D4AF37] font-medium">{searchedHistoryDate}</span>
                      </p>
                    )}

                    <div className="flex-1 overflow-y-auto pr-4 scrollbar-hide space-y-6">
                      {historyLoading && (
                        <div className="flex flex-col items-center justify-center py-12 gap-4">
                          <Hourglass className="w-6 h-6 text-[#D4AF37] animate-spin" />
                          <p className="text-xs font-sans tracking-[0.2em] text-white/30 uppercase">Fetching historical events...</p>
                        </div>
                      )}

                      {!historyLoading && historyEvents.length === 0 && searchedHistoryDate && (
                        <div className="text-center py-12 text-white/30 font-sans">
                          <p className="mb-2">No events found for {searchedHistoryDate}.</p>
                          <p className="text-xs text-white/20">Wikipedia may be temporarily unavailable. Try again in a moment.</p>
                        </div>
                      )}

                      {historyEvents.map((event) => (
                        <div key={event.id} className="border-b border-[#1C1C1E] pb-6 last:border-0 hover:pl-4 transition-all duration-500">
                          <p className="text-[10px] tracking-[0.2em] text-[#D4AF37] mb-2 uppercase font-sans font-bold">{event.publishedAt}</p>
                          <p className="text-lg font-serif text-white/90 mb-2 leading-snug">{event.summary}</p>
                          {event.sourceUrl && (
                            <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] text-white/30 uppercase hover:text-[#D4AF37] transition-colors font-sans">
                              Read more <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Headlines Lookup Tab — Full DD-MM-YYYY */}
                    <div className="shrink-0 mb-6">
                      <p className="font-sans text-xs tracking-[0.2em] text-white/40 uppercase text-center mb-4">
                        Enter any date — get the top 10 real news headlines from that day
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto">
                        <input
                          type="date"
                          className="w-full bg-[#111113] border border-[#1C1C1E] px-4 py-3 text-white font-sans outline-none focus:border-[#D4AF37] transition-colors"
                          value={headlineDate}
                          onChange={(e) => setHeadlineDate(e.target.value)}
                        />
                        <button
                          onClick={handleHeadlineSearch}
                          disabled={!headlineDate || headlinesLoading}
                          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-black px-8 py-3 font-sans text-xs tracking-widest uppercase hover:bg-[#D4AF37] hover:text-white transition-all disabled:opacity-50"
                        >
                          {headlinesLoading ? <Hourglass className="w-4 h-4 animate-spin" /> : "Fetch"}
                        </button>
                      </div>
                    </div>

                    {searchedHeadlineDate && headlines.length > 0 && (
                      <p className="text-center text-sm font-sans text-white/50 mb-4 shrink-0">
                        Top headlines for <span className="text-[#D4AF37] font-medium">{searchedHeadlineDate}</span>
                      </p>
                    )}

                    <div className="flex-1 overflow-y-auto pr-4 scrollbar-hide space-y-6">
                      {headlines.map((story, idx) => (
                        <StoryModal key={story.id} story={story}>
                          <div className="border-b border-[#1C1C1E] pb-6 last:border-0 hover:pl-4 transition-all duration-500 cursor-pointer group">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-[10px] tracking-[0.2em] text-[#D4AF37] uppercase font-sans font-bold">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="text-[10px] tracking-[0.2em] text-white/30 uppercase font-sans">{story.sourceName}</span>
                            </div>
                            <p className="text-lg font-serif text-white/90 mb-2 leading-snug group-hover:text-[#D4AF37] transition-colors">{story.headline}</p>
                            {story.summary && story.summary !== story.headline && (
                              <p className="text-sm font-light text-white/50 mb-2">{story.summary}</p>
                            )}
                          </div>
                        </StoryModal>
                      ))}

                      {headlines.length === 0 && !headlinesLoading && searchedHeadlineDate && (
                        <div className="text-center py-12 text-white/30 font-sans">
                          No headlines found for this date. Try a more recent date.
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
