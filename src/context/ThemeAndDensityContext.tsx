import React, { createContext, useContext, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sun, Moon, Sparkles } from "lucide-react";

export type ThemeMode = "light" | "dark" | "system";
export type DensityMode = "compact" | "default" | "comfortable";

export interface ThemeAndDensityContextType {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark"; // actually active theme
  density: DensityMode;
  setTheme: (theme: ThemeMode) => void;
  setDensity: (density: DensityMode) => void;
  
  // Dynamic spacing classes based on density selection
  spacing: {
    xs: string; // spacing unit 1
    sm: string; // spacing unit 2
    md: string; // spacing unit 3
    lg: string; // spacing unit 4
    gap: string; // standard grid gap
    padding: string; // standard card/view padding
  };
  
  // Font scaling helper
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
  };
}

const ThemeAndDensityContext = createContext<ThemeAndDensityContextType | undefined>(undefined);

export const ThemeAndDensityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem("app-theme") as ThemeMode) || "system";
  });
  
  const [density, setDensityState] = useState<DensityMode>(() => {
    return (localStorage.getItem("app-density") as DensityMode) || "default";
  });

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [overlayActive, setOverlayActive] = useState(false);
  const [pendingTheme, setPendingTheme] = useState<ThemeMode | null>(null);

  // Determine active theme based on preferences
  useEffect(() => {
    const root = window.document.documentElement;
    
    const updateTheme = () => {
      let activeTheme: "light" | "dark" = "light";
      if (theme === "system") {
        const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        activeTheme = systemPrefersDark ? "dark" : "light";
      } else {
        activeTheme = theme;
      }
      
      setResolvedTheme(activeTheme);
      
      if (activeTheme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    updateTheme();

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const listener = () => updateTheme();
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, [theme]);

  // Persist settings with a smooth transition overlay effect
  const setTheme = (nextTheme: ThemeMode) => {
    if (nextTheme === theme) return;
    
    setPendingTheme(nextTheme);
    setOverlayActive(true);
    
    // Hold theme change until the overlay is fully opaque and covering (250ms)
    setTimeout(() => {
      setThemeState(nextTheme);
      localStorage.setItem("app-theme", nextTheme);
      
      // Let the rendering settle under the overlay, then fade out (150ms)
      setTimeout(() => {
        setOverlayActive(false);
        setPendingTheme(null);
      }, 150);
    }, 250);
  };

  const setDensity = (nextDensity: DensityMode) => {
    setDensityState(nextDensity);
    localStorage.setItem("app-density", nextDensity);
  };

  // Synchronize density classes to document root element
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("density-compact", "density-default", "density-comfortable");
    root.classList.add(`density-${density}`);
  }, [density]);

  // Setup dynamic spacing configurations
  // Automatically responds to Desktop/Mobile context inside component usage by using responsive class definitions
  const spacing = {
    xs: density === "compact" ? "space-y-1 gap-1 p-1" : density === "comfortable" ? "space-y-3 gap-3 p-3" : "space-y-2 gap-2 p-2",
    sm: density === "compact" ? "space-y-2 gap-2 p-2" : density === "comfortable" ? "space-y-4 gap-4 p-4" : "space-y-3 gap-3 p-3",
    md: density === "compact" ? "space-y-3 gap-3 p-3" : density === "comfortable" ? "space-y-6 gap-6 p-6" : "space-y-4 gap-4 p-4",
    lg: density === "compact" ? "space-y-4 gap-4 p-4" : density === "comfortable" ? "space-y-8 gap-8 p-8" : "space-y-6 gap-6 p-6",
    gap: density === "compact" ? "gap-1.5 md:gap-2.5" : density === "comfortable" ? "gap-6 md:gap-8" : "gap-3.5 md:gap-5",
    padding: density === "compact" ? "p-3 md:p-4" : density === "comfortable" ? "p-6 md:p-8" : "p-4.5 md:p-5.5",
  };

  // Typography auto scaling helpers
  const fontSize = {
    xs: density === "compact" ? "text-[10px]" : density === "comfortable" ? "text-[12px]" : "text-[11px]",
    sm: density === "compact" ? "text-[11px]" : density === "comfortable" ? "text-[13px]" : "text-[12px]",
    base: density === "compact" ? "text-xs md:text-[13px]" : density === "comfortable" ? "text-sm md:text-base" : "text-xs md:text-sm",
    lg: density === "compact" ? "text-sm md:text-base font-semibold" : density === "comfortable" ? "text-base md:text-lg lg:text-xl font-bold" : "text-sm md:text-base font-bold",
    xl: density === "compact" ? "text-base md:text-lg tracking-tight font-bold" : density === "comfortable" ? "text-lg md:text-xl lg:text-2xl xl:text-3xl tracking-tight font-extrabold" : "text-base md:text-lg lg:text-xl tracking-tight font-bold",
  };

  return (
    <ThemeAndDensityContext.Provider value={{ theme, resolvedTheme, density, setTheme, setDensity, spacing, fontSize }}>
      {children}
      
      {/* Premium Theme Transition Overlay */}
      <AnimatePresence>
        {overlayActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center backdrop-blur-xl ${
              pendingTheme === "dark" || (pendingTheme === "system" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches)
                ? "bg-slate-950/80 text-white"
                : "bg-white/80 text-slate-900"
            }`}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ delay: 0.05, duration: 0.18, ease: "easeOut" }}
              className="text-center space-y-4"
            >
              <div className="relative flex items-center justify-center">
                {/* Pulsing glow effect */}
                <div className="absolute w-20 h-20 rounded-full bg-indigo-500/10 animate-ping" />
                <div className="absolute w-16 h-16 rounded-full bg-indigo-500/20 blur-md animate-pulse" />
                
                <div className="relative p-4 rounded-2xl bg-slate-100/50 dark:bg-white/10 border border-slate-200/50 dark:border-white/20 shadow-2xl backdrop-blur-md">
                  {pendingTheme === "dark" ? (
                    <motion.div
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                    >
                      <Moon className="h-8 w-8 text-indigo-500 dark:text-indigo-400" />
                    </motion.div>
                  ) : pendingTheme === "light" ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                    >
                      <Sun className="h-8 w-8 text-amber-500" />
                    </motion.div>
                  ) : (
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    >
                      <Sparkles className="h-8 w-8 text-indigo-500 dark:text-emerald-400" />
                    </motion.div>
                  )}
                </div>
              </div>
              
              <div className="space-y-1 px-6">
                <p className="font-sans text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-mono">
                  Appearance
                </p>
                <h4 className="font-sans text-sm font-bold opacity-90 text-slate-900 dark:text-white">
                  {pendingTheme === "dark" 
                    ? "Initializing Dark Slate Canvas..." 
                    : pendingTheme === "light"
                    ? "Reactivating Alabaster Lumina..."
                    : "Synchronizing system preferences..."}
                </h4>
                <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  Optimizing sub-pixel typography and vector scales...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ThemeAndDensityContext.Provider>
  );
};

export const useThemeAndDensity = () => {
  const context = useContext(ThemeAndDensityContext);
  if (!context) {
    throw new Error("useThemeAndDensity must be used within a ThemeAndDensityProvider");
  }
  return context;
};
