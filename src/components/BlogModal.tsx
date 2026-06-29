"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { X, BookOpen, Clock } from "lucide-react";
import { Story } from "@/lib/data";
import { StoryModal } from "./StoryModal";

interface BlogModalProps {
  blogs: Story[];
}

export function BlogModal({ blogs }: BlogModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="flex items-center gap-2 hover:text-white transition-colors group">
          <BookOpen className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          <span>Daily Blogs</span>
        </button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 transition-all duration-700" />
            <Dialog.Content className="fixed inset-0 z-50 flex flex-col p-6 md:p-12 overflow-hidden">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full max-w-7xl mx-auto bg-[#0B0B0C] border border-[#1C1C1E] relative flex flex-col"
              >
                {/* Header */}
                <div className="flex justify-between items-center p-8 md:p-12 border-b border-[#1C1C1E]">
                  <div>
                    <h2 className="text-3xl md:text-5xl font-serif text-white mb-2">Curated Essays</h2>
                    <p className="text-xs font-sans tracking-[0.3em] text-[#D4AF37] uppercase">
                      Deep Dives from Elite Publications
                    </p>
                  </div>
                  <Dialog.Close className="w-12 h-12 bg-[#111113] border border-[#1C1C1E] rounded-full flex items-center justify-center text-white/40 hover:text-white hover:border-[#D4AF37]/50 transition-all">
                    <X className="w-5 h-5" />
                  </Dialog.Close>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto scrollbar-hide p-8 md:p-12 bg-[#050505]">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-12 h-full">
                    {blogs && blogs.length > 0 ? (
                      blogs.map((blog, idx) => (
                        <StoryModal key={blog.id} story={blog}>
                          <div className="group cursor-pointer flex flex-col h-full border border-[#1C1C1E] bg-[#0B0B0C] hover:border-[#D4AF37]/30 transition-all duration-700 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-bl-full blur-2xl transform translate-x-16 -translate-y-16 group-hover:bg-[#D4AF37]/10 transition-colors" />
                            
                            <div className="p-8 flex-1 flex flex-col">
                              <div className="flex items-center gap-3 mb-8 text-[10px] font-sans tracking-[0.2em] text-[#D4AF37] uppercase">
                                <span>0{idx + 1}</span>
                                <span className="w-4 h-px bg-[#D4AF37]/30" />
                                <span>{blog.category}</span>
                              </div>
                              
                              <h3 className="text-2xl lg:text-3xl font-serif text-white/90 mb-6 leading-snug group-hover:text-[#D4AF37] transition-colors flex-1">
                                {blog.headline}
                              </h3>
                              
                              <p className="text-sm font-sans font-light text-white/50 leading-relaxed mb-8 line-clamp-4">
                                {blog.summary}
                              </p>
                              
                              <div className="mt-auto pt-6 border-t border-[#1C1C1E] flex items-center justify-between text-white/40 group-hover:text-white/70 transition-colors">
                                <span className="text-[10px] font-sans tracking-[0.2em] uppercase">{blog.sourceName}</span>
                                <div className="flex gap-4">
                                  <span className="flex items-center gap-1 text-xs"><Clock className="w-3 h-3" /> {blog.estimatedRead}m</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </StoryModal>
                      ))
                    ) : (
                      <div className="col-span-3 flex items-center justify-center h-full">
                        <p className="text-muted-foreground font-sans tracking-widest uppercase text-sm">
                          Compiling today's essays...
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
