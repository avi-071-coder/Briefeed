import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black text-white">
      <div className="relative flex flex-col items-center">
        <Loader2 className="w-12 h-12 animate-spin text-[#D4AF37] mb-8" />
        <h1 className="font-serif text-3xl md:text-5xl tracking-widest text-primary font-light uppercase animate-pulse">
          Briefeed
        </h1>
        <p className="mt-4 text-xs tracking-[0.3em] text-[#D4AF37]/70 uppercase">
          Assembling Global Intelligence...
        </p>
      </div>
    </div>
  );
}
