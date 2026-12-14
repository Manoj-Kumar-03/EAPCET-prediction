import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Sparkles, X, ChevronUp, HelpCircle } from 'lucide-react';
import { SpriteMascot } from './SpriteMascot';
import type { KnightPose } from './SpriteMascot';

interface CinematicMascotProps {
  loading?: boolean;
  hasSearched?: boolean;
  isOutdated?: boolean;
  resultsCount?: number;
  validationError?: string;
  rankValue?: string;
}

const IDLE_MESSAGES = [
  '👋 Welcome!\nLet\'s find your college.',
  '💡 Safe options have higher cutoffs.',
  '🎯 Moderate choices fit tight margins.',
  '📊 Browse the master registry anytime!',
  '⚔️ Sir Vee is guarding your rank data.',
];

const LOADING_SPEECHES = [
  '🏰 Searching the archives...',
  '📜 Checking every kingdom...',
  '🔍 Finding the best colleges...',
];

export function CinematicMascotOnboarding({
  loading = false,
  hasSearched = false,
  isOutdated = false,
  resultsCount = 0,
  validationError = '',
  rankValue = '',
}: CinematicMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const spriteBoxRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [pose, setPose] = useState<KnightPose>('idle');
  const [speech, setSpeech] = useState<string>('👋 Welcome!\nLet\'s find your college.');
  const [speechOpen, setSpeechOpen] = useState(false);
  const [flipX, setFlipX] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showDustPuff, setShowDustPuff] = useState(false);
  const [showQuestionMark, setShowQuestionMark] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);

  // Instant Skip Intro Handler (Click anywhere or Escape key)
  const handleSkipIntro = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    setIsSettled(true);
    setPose('idle');
    setSpeech('👋 Welcome!\nLet\'s find your college.');
    setSpeechOpen(true);
  }, []);

  // Keyboard listener (Escape to skip intro)
  useEffect(() => {
    if (isSettled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkipIntro();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettled, handleSkipIntro]);

  // 1. CINEMATIC ONBOARDING ENTRANCE SEQUENCE WITH TYPOGRAPHY & PLAYGROUND INTERACTION
  useEffect(() => {
    setIsSettled(false);

    const timer = setTimeout(() => {
      const headingEl = document.querySelector('.hero-headline');
      const rankInput = document.querySelector('input[placeholder="15000"]');
      const selects = Array.from(document.querySelectorAll('.form-panel select'));
      const submitBtn = document.querySelector('button[type="submit"]');

      if (!headingEl || !mascotRef.current) {
        setIsSettled(true);
        return;
      }

      const getPos = (el: Element, offsetY = -75, offsetX = 0) => {
        const rect = el.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 + offsetX,
          y: rect.top + window.scrollY + offsetY,
        };
      };

      const tl = gsap.timeline({
        onComplete: () => {
          setIsSettled(true);
          setPose('saluting');
          setSpeech('👋 Sir Vee at your service!');
          setSpeechOpen(true);
        },
      });
      timelineRef.current = tl;

      const titlePos = getPos(headingEl, -80, -120);

      // Set initial drop position above viewport
      gsap.set(mascotRef.current, {
        position: 'absolute',
        top: 0,
        left: 0,
        x: titlePos.x - 55,
        y: -350,
        scale: 1,
        opacity: 1,
      });

      // ─── 0.5s: Knee bend anticipation & Drop onto "EAPCET" ───
      tl.to(mascotRef.current, {
        delay: 0.5,
        y: titlePos.y,
        duration: 0.75,
        ease: 'power2.in',
        onStart: () => setPose('running'),
      })
        // Landing Impact (bounce, dust puff, helmet wobble, cape settling)
        .to(spriteBoxRef.current, {
          scaleY: 0.6,
          scaleX: 1.35,
          duration: 0.08,
          onStart: () => {
            setShowDustPuff(true);
            setTimeout(() => setShowDustPuff(false), 450);
          },
        })
        .to(spriteBoxRef.current, {
          scaleY: 1.18,
          scaleX: 0.88,
          duration: 0.12,
          ease: 'power1.out',
        })
        .to(spriteBoxRef.current, {
          scaleY: 1,
          scaleX: 1,
          duration: 0.12,
          onComplete: () => {
            setPose('wave');
            setSpeech('👋 Greetings!\nWelcome to Vanguard.');
            setSpeechOpen(true);
          },
        })
        // Look Left, Right, Wave
        .to({}, { duration: 0.4, onStart: () => setFlipX(true) })
        .to({}, { duration: 0.4, onStart: () => setFlipX(false) });

      // ─── Walk across "NAVIGATOR" and slide down letter "R" ───
      const headingRect = headingEl.getBoundingClientRect();
      const titleMidX = headingRect.left + headingRect.width * 0.5;
      const titleRightX = headingRect.right - 60;

      tl.to(mascotRef.current, {
        x: titleMidX,
        duration: 0.6,
        ease: 'linear',
        onStart: () => {
          setPose('running');
          setSpeechOpen(false);
        },
      })
        // Climb over heading & slide down letter "R"
        .to(mascotRef.current, {
          y: titlePos.y - 25,
          duration: 0.25,
          ease: 'power2.out',
        })
        .to(mascotRef.current, {
          x: titleRightX,
          y: titlePos.y + 15, // Slide down R
          duration: 0.5,
          ease: 'power2.in',
          onComplete: () => {
            setPose('point_down');
            setSpeech('Your rank, traveler.');
            setSpeechOpen(true);
          },
        })
        .to({}, { duration: 0.6 });

      // ─── Jump onto Search Card / Rank Field ───
      if (rankInput) {
        const rankPos = getPos(rankInput, -85);
        tl.to(mascotRef.current, {
          x: rankPos.x - 55,
          y: rankPos.y,
          duration: 0.6,
          ease: 'power2.out',
          onStart: () => {
            setPose('running');
            setSpeechOpen(false);
          },
          onComplete: () => {
            setPose('point_right');
            setSpeech('Start here.');
            setSpeechOpen(true);
          },
        })
          .to({}, { duration: 0.6 });
      }

      // ─── Walk across Category, Gender, District, Branch, College Type ───
      const selectLabels = [
        'Choose your category.',
        'Select gender.',
        'Pick district.',
        'Choose branch.',
        'Select type.',
      ];

      selects.forEach((selectEl, idx) => {
        const selPos = getPos(selectEl, -85);
        const speechMsg = selectLabels[idx] || 'Filter options.';

        tl.to(mascotRef.current, {
          x: selPos.x - 55,
          y: selPos.y,
          duration: 0.6,
          ease: 'linear',
          onStart: () => {
            setPose('running');
            setSpeechOpen(false);
          },
          onComplete: () => {
            setPose('point_right');
            setSpeech(speechMsg);
            setSpeechOpen(true);
          },
        })
          .to({}, { duration: 0.6 });
      });

      // ─── Run onto Calculate Eligibility Button ───
      if (submitBtn) {
        const btnPos = getPos(submitBtn, -85);
        tl.to(mascotRef.current, {
          x: btnPos.x - 55,
          y: btnPos.y,
          duration: 0.7,
          ease: 'power2.inOut',
          onStart: () => {
            setPose('running');
            setSpeechOpen(false);
          },
          onComplete: () => {
            setPose('shield_raised');
            setSpeech("When you're ready, click Calculate.");
            setSpeechOpen(true);
          },
        })
          .to({}, { duration: 0.9 });
      }

    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // 2. RANDOM ASTRO-BOT STYLE IDLE BEHAVIOR ENGINE (Every 8-15s)
  useEffect(() => {
    if (!isSettled) return;

    idleIntervalRef.current = setInterval(() => {
      if (loading || pose === 'sleeping') return;

      const randomBehaviors: KnightPose[] = [
        'wave', 'saluting', 'thumbs_up', 'laughing', 'thinking', 'shield_raised'
      ];
      const randomPose = randomBehaviors[Math.floor(Math.random() * randomBehaviors.length)];

      setPose(randomPose);
      setFlipX(Math.random() > 0.5);

      setTimeout(() => {
        setPose('idle');
        setFlipX(false);
      }, 1800);
    }, 10000 + Math.random() * 5000);

    return () => {
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
    };
  }, [isSettled, loading, pose]);

  // 3. REACT TO RANK INPUT TYPING DIGITS (6 -> 60 -> 600 -> 6000)
  useEffect(() => {
    if (!isSettled || loading) return;

    const len = rankValue.trim().length;
    if (len === 1) {
      setPose('thinking');
      setSpeech('🙂 Leaning in...');
      setSpeechOpen(true);
    } else if (len === 2) {
      setPose('thumbs_up');
      setSpeech('😄 Getting warmer...');
      setSpeechOpen(true);
    } else if (len === 3) {
      setPose('laughing');
      setSpeech('😁 Looking good!');
      setSpeechOpen(true);
    } else if (len >= 4) {
      setPose('celebrating');
      setSpeech('🤩 Nice rank!');
      setSpeechOpen(true);
    }
  }, [rankValue, isSettled, loading]);

  // 4. INACTIVITY SLEEP SYSTEM
  const resetInactivity = useCallback(() => {
    if (pose === 'sleeping') {
      setPose('idle');
      setSpeech('👋 Sir Vee ready!');
    }
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      if (isSettled && !loading) {
        setPose('sleeping');
        setSpeech('zZz...');
      }
    }, 20000);
  }, [pose, isSettled, loading]);

  useEffect(() => {
    window.addEventListener('mousemove', resetInactivity);
    window.addEventListener('scroll', resetInactivity);
    resetInactivity();
    return () => {
      window.removeEventListener('mousemove', resetInactivity);
      window.removeEventListener('scroll', resetInactivity);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [resetInactivity]);

  // 5. REACTIVE STATE REACTIONS (Validation, Loading, Results, Outdated)
  useEffect(() => {
    if (!isSettled) return;

    if (validationError) {
      setPose('facepalm');
      setSpeech(`⚠️ ${validationError}`);
      setSpeechOpen(true);
      setShowQuestionMark(true);
      setTimeout(() => setShowQuestionMark(false), 2500);
    } else if (loading) {
      setPose('thinking');
      setShowQuestionMark(true);
      const loadingMsg = LOADING_SPEECHES[Math.floor(Math.random() * LOADING_SPEECHES.length)];
      setSpeech(loadingMsg);
      setSpeechOpen(true);
    } else if (hasSearched && isOutdated) {
      setShowQuestionMark(false);
      setPose('point_right');
      setSpeech('💡 Filters changed! Click Update.');
      setSpeechOpen(true);
    } else if (hasSearched && resultsCount > 0) {
      setShowQuestionMark(false);
      setPose('celebrating');
      setSpeech('🎉 We found your colleges!');
      setSpeechOpen(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } else if (hasSearched && resultsCount === 0) {
      setShowQuestionMark(false);
      setPose('confused');
      setSpeech("Let's try different filters.");
      setSpeechOpen(true);
    } else {
      setShowQuestionMark(false);
    }
  }, [validationError, loading, hasSearched, isOutdated, resultsCount, isSettled]);

  const handleMascotClick = () => {
    if (isMinimized) {
      setIsMinimized(false);
      setSpeechOpen(true);
      return;
    }
    const nextIdx = (tipIdx + 1) % IDLE_MESSAGES.length;
    setTipIdx(nextIdx);
    setSpeech(IDLE_MESSAGES[nextIdx]);
    setPose('thumbs_up');
    setSpeechOpen(true);
  };

  return (
    <div ref={containerRef} className="select-none">
      {/* Confetti Celebration */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 35 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: Math.random() * window.innerWidth,
                y: -20,
                rotate: 0,
                scale: Math.random() * 0.8 + 0.6,
              }}
              animate={{
                y: window.innerHeight + 50,
                rotate: Math.random() * 720,
              }}
              transition={{
                duration: Math.random() * 2 + 1.5,
                ease: 'linear',
              }}
              className="absolute w-3 h-3 rounded-sm"
              style={{
                backgroundColor: ['#B8502E', '#C59B27', '#1C2536', '#4A7C59', '#D97706'][i % 5],
              }}
            />
          ))}
        </div>
      )}

      {/* ENTRANCE ANIMATION CONTAINER (Every page visit) */}
      {!isSettled && (
        <div
          className="fixed inset-0 pointer-events-none z-50"
          onClick={handleSkipIntro}
        >
          {/* Skip Intro Button */}
          <button
            onClick={handleSkipIntro}
            className="pointer-events-auto absolute top-20 right-6 bg-[var(--paper-alt)] border-2 border-[var(--ink)] shadow-[3px_3px_0px_0px_rgba(28,37,54,0.9)] px-3 py-1 font-mono text-xs text-[var(--ink)] font-bold hover:bg-[var(--rust)] hover:text-white transition-colors cursor-pointer rounded-lg"
          >
            SKIP INTRO (ESC) ➔
          </button>

          {/* Animated Sir Vee */}
          <div ref={mascotRef} className="absolute flex flex-col items-center">
            {speechOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-[var(--paper-alt)] border-2 border-[var(--ink)] shadow-[3px_3px_0px_0px_rgba(28,37,54,0.9)] p-2 rounded-xl font-mono text-xs text-[var(--ink)] mb-1 max-w-[200px] text-center font-bold relative leading-snug"
              >
                {speech}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-6 border-l-transparent border-r-6 border-r-transparent border-t-6 border-t-[var(--ink)]" />
              </motion.div>
            )}

            {/* Landing Dust Puff */}
            {showDustPuff && (
              <motion.div
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute -bottom-2 w-16 h-4 rounded-full bg-[var(--rust)] opacity-40 blur-xs"
              />
            )}

            <div ref={spriteBoxRef}>
              <SpriteMascot pose={pose} flipX={flipX} size={110} />
            </div>
          </div>
        </div>
      )}

      {/* PERMANENT BOTTOM-RIGHT RESTING HOME */}
      {isSettled && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end pointer-events-none sm:bottom-6 sm:right-6">
          <AnimatePresence>
            {!isMinimized && speechOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto mb-1 max-w-[210px] sm:max-w-[230px] bg-[var(--paper-alt)] border-2 border-[var(--ink)] shadow-[3px_3px_0px_0px_rgba(28,37,54,0.9)] p-2.5 rounded-xl text-xs font-mono relative text-[var(--ink)]"
              >
                <div className="flex items-center justify-between border-b border-dashed border-[var(--line-strong)] pb-1 mb-1.5">
                  <span className="micro-label text-[9px] font-bold text-[var(--rust-dark)] flex items-center gap-1">
                    <Sparkles size={11} className="text-[var(--rust)]" />
                    SIR VEE
                  </span>
                  <button
                    onClick={() => setSpeechOpen(false)}
                    className="text-[var(--ink-soft)] hover:text-[var(--rust)] p-0.5"
                    title="Close bubble"
                  >
                    <X size={12} />
                  </button>
                </div>

                <p className="text-xs leading-snug mb-1.5 font-semibold whitespace-pre-line">
                  {speech}
                </p>

                <div className="flex items-center justify-between text-[8px] text-[var(--ink-soft)] border-t border-dashed border-[var(--line)] pt-1">
                  <span className="flex items-center gap-1">
                    <HelpCircle size={9} className="text-[var(--rust)]" />
                    Click for tips
                  </span>
                  <span className="stamp stamp-rust text-[7px] py-0 px-1">
                    ROOKIE
                  </span>
                </div>

                <div className="absolute -bottom-2 right-8 w-0 h-0 border-l-6 border-l-transparent border-r-6 border-r-transparent border-t-6 border-t-[var(--ink)]" />
                <div className="absolute -bottom-1.5 right-8 w-0 h-0 border-l-5 border-l-transparent border-r-5 border-r-transparent border-t-5 border-t-[var(--paper-alt)]" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pointer-events-auto relative flex items-center gap-2">
            {!isMinimized ? (
              <div
                onClick={handleMascotClick}
                className="relative cursor-pointer group hover:scale-105 transition-transform"
                title="Click for tips!"
              >
                {/* Floating Question Mark (Thinking / Loading) */}
                {showQuestionMark && (
                  <motion.div
                    animate={{ y: [-2, -12, -2], opacity: [0.7, 1, 0.7] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono font-bold text-sm text-[var(--rust)]"
                  >
                    ❔
                  </motion.div>
                )}

                {/* ZZZ overlay when sleeping */}
                {pose === 'sleeping' && (
                  <motion.div
                    animate={{ y: [-2, -10, -2], opacity: [0.6, 1, 0.6] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -top-4 right-2 font-mono font-bold text-xs text-[var(--rust-dark)]"
                  >
                    zZz...
                  </motion.div>
                )}

                <SpriteMascot pose={pose} flipX={flipX} size={105} />

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMinimized(true);
                  }}
                  className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--paper-alt)] border border-[var(--ink)] text-[var(--ink)] p-1 text-[9px] shadow-sm hover:bg-[var(--rust)] hover:text-white rounded-full"
                  title="Minimize mascot"
                >
                  <X size={11} />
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
                  setSpeechOpen(true);
                  setPose('saluting');
                  setSpeech('👋 Sir Vee ready!');
                }}
                className="bg-[var(--rust)] text-[var(--paper)] font-mono text-xs border-2 border-[var(--ink)] shadow-[3px_3px_0px_0px_rgba(28,37,54,1)] px-3 py-1.5 flex items-center gap-2 font-bold cursor-pointer rounded-lg"
              >
                <Sparkles size={13} className="animate-pulse" />
                <span>SIR VEE</span>
                <ChevronUp size={13} />
              </motion.button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
