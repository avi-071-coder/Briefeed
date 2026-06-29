"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Search as SearchIcon, X, Calendar } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Story } from "@/lib/data";

interface SearchModalProps {
  data: Story[];
}

export function SearchModal({ data }: SearchModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = query 
    ? data.filter(s => s.headline?.toLowerCase().includes(query.toLowerCase()) || s.category?.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="flex items-center gap-2 hover:text-white transition-colors group">
          <SearchIcon className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          <span>Search</span>
        </button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0"
              />
            </Dialog.Overlay>
            <Dialog.Content className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-3xl bg-[#0B0B0C] border border-[#1C1C1E] shadow-2xl z-50 overflow-hidden outline-none">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col h-full max-h-[70vh]"
              >
                <div className="flex items-center px-8 py-6 border-b border-[#1C1C1E]">
                  <SearchIcon className="w-6 h-6 text-[#D4AF37] mr-6" />
                  <input
                    type="text"
                    placeholder="Search global intelligence..."
                    className="flex-1 bg-transparent border-none outline-none text-2xl font-serif placeholder:text-white/20 text-white"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                  />
                  <Dialog.Close className="text-white/40 hover:text-white transition-colors ml-4">
                    <X className="w-6 h-6" />
                  </Dialog.Close>
                </div>
                
                <div className="p-8 overflow-y-auto scrollbar-hide flex-1">
                  {query === "" ? (
                    <div className="text-center py-16 text-white/30">
                      <SearchIcon className="w-12 h-12 mx-auto mb-6 opacity-20" />
                      <p className="font-serif text-2xl mb-2 text-white/50">Global Search Engine</p>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37]">Predictive Analysis Offline</p>
                    </div>
                  ) : results.length > 0 ? (
                    <div className="space-y-6">
                      {results.map((story) => (
                        <div key={story.id} className="group cursor-pointer border-b border-[#1C1C1E] pb-6 last:border-0 hover:pl-4 transition-all duration-500">
                          <div className="flex items-center gap-3 mb-3 text-[10px] font-sans tracking-[0.2em] text-white/40">
                            <span className="uppercase text-[#D4AF37]">{story.category}</span>
                            <span className="w-1 h-1 rounded-full bg-white/20" />
                            <span className="uppercase">{story.publishedAt}</span>
                          </div>
                          <h5 className="font-serif text-xl text-white/90 group-hover:text-[#D4AF37] transition-colors leading-snug">{story.headline}</h5>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 text-white/30 font-sans font-light">
                      No intelligence found matching "{query}".
                    </div>
                  )}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
