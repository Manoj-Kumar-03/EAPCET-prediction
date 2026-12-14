import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, HelpCircle, ChevronUp } from 'lucide-react';
import { MascotCanvas } from './MascotCanvas';
import type { MascotState } from './ChibiHeroModel';

interface VanguardMascotProps {
  pageContext?: 'predictor' | 'browse' | 'analytics' | 'home';
  loading?: boolean;
  hasSearched?: boolean;
  isOutdated?: boolean;
  resultsCount?: number;
}

const GENERAL_TIPS = [
  '👋 Welcome to Vanguard! I am your EAPCET counseling guide.',
  '👉 Enter your EAPCET rank to predict eligible engineering colleges.',
  '💡 Tip: Safe colleges have closing ranks higher than your rank.',
  '🎯 Moderate options are close to your rank margin.',
  '📊 Browse master cutoffs across all 163 colleges in the Browse tab.',
  '⚡ Explore district-wise college distribution in the Analytics tab!',
];

export function VanguardMascot({
  pageContext = 'predictor',
  loading = false,
  hasSearched = false,
  isOutdated = false,
  resultsCount = 0,
}: VanguardMascotProps) {
  const [mascotState, setMascotState] = useState<MascotState>('WAVE');
  const initialGreeting = pageContext === 'predictor' 
    ? '👋 Welcome to Vanguard College Predictor!'
    : pageContext === 'browse' 
    ? '📚 Browse all 173 colleges & cutoffs!'
    : pageContext === 'analytics'
    ? '📊 Check category & district distributions!'
    : '👋 Welcome to Vanguard!';

  const [speechText, setSpeechText] = useState(initialGreeting);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isBubbleOpen, setIsBubbleOpen] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);

  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset inactivity timer
  const resetInactivity = () => {
    if (mascotState === 'SLEEP') {
      setMascotState('IDLE');
    }
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      setMascotState('SLEEP');
      setSpeechText('zZz... Click me when you need guidance!');
    }, 25000); // Sleep after 25s idle
  };

  useEffect(() => {
    window.addEventListener('mousemove', resetInactivity);
    window.addEventListener('scroll', resetInactivity);
    resetInactivity();
    return () => {
      window.removeEventListener('mousemove', resetInactivity);
      window.removeEventListener('scroll', resetInactivity);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [mascotState]);

  // Contextual Guidance Reaction Logic
  useEffect(() => {
    if (loading) {
      setMascotState('THINKING');
      setSpeechText('🧠 Analyzing 173 colleges & 100% final phase cutoffs...');
      setIsBubbleOpen(true);
    } else if (hasSearched && isOutdated) {
      setMascotState('POINTING');
      setSpeechText('💡 Filters have changed! Click Update Results to refresh recommendations.');
      setIsBubbleOpen(true);
    } else if (hasSearched && resultsCount > 0) {
      setMascotState('HAPPY');
      setSpeechText(`🎉 Great! I found ${resultsCount} eligible college options for your rank.`);
      setIsBubbleOpen(true);
    } else if (hasSearched && resultsCount === 0) {
      setMascotState('LOOKING');
      setSpeechText('🔍 No colleges matched these exact filters. Try broadening your branch or district choices.');
      setIsBubbleOpen(true);
    } else {
      if (mascotState !== 'SLEEP') {
        setMascotState('IDLE');
      }
    }
  }, [loading, hasSearched, isOutdated, resultsCount]);

  // Handle click on Mascot
  const handleMascotClick = () => {
    if (isMinimized) {
      setIsMinimized(false);
      setIsBubbleOpen(true);
      return;
    }
    // Cycle tips
    const nextIdx = (tipIndex + 1) % GENERAL_TIPS.length;
    setTipIndex(nextIdx);
    setSpeechText(GENERAL_TIPS[nextIdx]);
    setMascotState('WAVE');
    setIsBubbleOpen(true);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end pointer-events-none sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {!isMinimized && isBubbleOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-auto mb-2 max-w-xs sm:max-w-sm bg-[var(--paper-alt)] border-2 border-[var(--ink)] shadow-[4px_4px_0px_0px_rgba(28,37,54,0.9)] p-3 rounded-none text-xs font-mono relative text-[var(--ink)]"
          >
            {/* Header controls */}
            <div className="flex items-center justify-between border-b border-dashed border-[var(--line-strong)] pb-1.5 mb-2">
              <span className="micro-label text-[9px] font-bold text-[var(--rust-dark)] flex items-center gap-1">
                <Sparkles size={11} className="text-[var(--rust)]" />
                AEGIS COMPANION
              </span>
              <button
                onClick={() => setIsBubbleOpen(false)}
                className="text-[var(--ink-soft)] hover:text-[var(--rust)] transition-colors p-0.5"
                title="Dismiss message"
              >
                <X size={13} />
              </button>
            </div>

            {/* Speech Text */}
            <p className="text-xs leading-relaxed mb-2 font-medium">
              {speechText}
            </p>

            {/* Footer Tip Cycle Hint */}
            <div className="flex items-center justify-between text-[9px] text-[var(--ink-soft)] border-t border-dashed border-[var(--line)] pt-1.5">
              <span className="flex items-center gap-1">
                <HelpCircle size={10} className="text-[var(--rust)]" />
                Click mascot for tips
              </span>
              <span className="stamp stamp-rust text-[8px] py-0 px-1">
                VANGUARD AI
              </span>
            </div>

            {/* Downward Speech Tail Triangle */}
            <div className="absolute -bottom-2 right-10 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-[var(--ink)]" />
            <div className="absolute -bottom-1.5 right-10 w-0 h-0 border-l-7 border-l-transparent border-r-7 border-r-transparent border-t-7 border-t-[var(--paper-alt)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot 3D Canvas / Minimized Toggle */}
      <div className="pointer-events-auto relative flex items-center gap-2">
        {!isMinimized ? (
          <div className="relative group">
            {/* Clickable 3D Mascot Canvas */}
            <MascotCanvas
              mascotState={mascotState}
              onMascotClick={handleMascotClick}
            />

            {/* Quick Action Minimize Button */}
            <button
              onClick={() => setIsMinimized(true)}
              className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--paper-alt)] border border-[var(--ink)] text-[var(--ink)] p-1 text-[9px] shadow-sm hover:bg-[var(--rust)] hover:text-white"
              title="Minimize Companion"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <motion.button
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsMinimized(false);
              setIsBubbleOpen(true);
              setSpeechText('👋 Need help exploring EAPCET colleges?');
            }}
            className="bg-[var(--rust)] text-[var(--paper)] font-mono text-xs border-2 border-[var(--ink)] shadow-[3px_3px_0px_0px_rgba(28,37,54,1)] px-3 py-2 flex items-center gap-2 font-bold cursor-pointer"
          >
            <Sparkles size={14} className="animate-pulse" />
            <span>AEGIS GUIDE</span>
            <ChevronUp size={14} />
          </motion.button>
        )}
      </div>
    </div>
  );
}
