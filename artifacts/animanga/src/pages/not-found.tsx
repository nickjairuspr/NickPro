import { Link } from "wouter";
import { motion } from "framer-motion";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background px-4 text-center relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full opacity-8"
          style={{ background: "radial-gradient(ellipse, rgba(0,230,118,1) 0%, transparent 70%)" }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative z-10 flex flex-col items-center gap-6"
      >
        <div className="relative select-none">
          <span
            className="text-[120px] md:text-[180px] font-display font-black leading-none"
            style={{
              background: "linear-gradient(135deg, hsl(152 100% 45%) 0%, hsl(190 100% 42%) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 0 40px rgba(0,230,118,0.25))",
            }}
          >
            404
          </span>
        </div>

        <div className="font-display font-black text-2xl leading-none -mt-6">
          <span className="text-foreground">Nick</span>
          <span className="text-primary" style={{ textShadow: "0 0 20px rgba(0,230,118,0.5)" }}>Pro</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-display font-bold">Page not found</h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-sm">
            This page doesn't exist. Head back to explore the latest anime and manga.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/">
            <button className="flex items-center gap-2 btn-primary px-6 py-3 rounded-xl font-bold text-sm">
              <Home className="w-4 h-4" /> Go Home
            </button>
          </Link>
          <Link href="/search">
            <button className="flex items-center gap-2 glass border border-border/60 hover:border-primary/30 px-6 py-3 rounded-xl font-bold text-sm transition-all">
              <Search className="w-4 h-4" /> Search
            </button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
