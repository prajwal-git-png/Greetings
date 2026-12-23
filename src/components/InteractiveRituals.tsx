import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Flame, Flower2, Heart, Send, Sparkles, Ticket } from 'lucide-react';
import { triggerHaptic } from '../lib/security';
import type { OccasionId, ThemeVariant } from '../types';

export interface InteractiveRitualsProps {
  occasion: OccasionId;
  variant: ThemeVariant;
  recipientName: string;
  senderName: string;
  isSolemn?: boolean;
  allowCelebration?: boolean;
  displayFont?: string;
}

type RitualTab = 'candles' | 'sorry' | 'lanterns' | 'promises' | 'bloom';

const DODGE_PHRASES = [
  'Not yet',
  'Missed me',
  'Nice try',
  'Still thinking?',
  'Almost!',
  'Too slow',
  'Tap the gold one',
];

function getPromisesForOccasion(occasion: OccasionId): Array<{ title: string; detail: string }> {
  switch (occasion) {
    case 'love':
    case 'anniversary':
      return [
        { title: 'One slow dinner', detail: 'Your pick of spot, phones tucked away.' },
        { title: 'Unscheduled Sunday', detail: 'Coffee in bed and nowhere to rush.' },
        { title: 'Golden-hour walk', detail: 'Music, laughter, and dessert afterward.' },
      ];
    case 'friendship':
      return [
        { title: 'Coffee & catch-up', detail: 'My treat, zero time limit.' },
        { title: 'Your movie pick', detail: 'Popcorn and full veto power included.' },
        { title: 'Spontaneous drive', detail: 'Playlist rights are officially yours.' },
      ];
    case 'birthday':
      return [
        { title: 'Birthday toast', detail: 'Dinner or cake, completely on me.' },
        { title: 'Yes-day pass', detail: 'One adventure of your choosing.' },
        { title: 'Quiet favor', detail: 'Redeem anytime, no questions asked.' },
      ];
    default:
      return [
        { title: 'Warm tea or coffee', detail: 'Whenever you need an easy hour.' },
        { title: 'A real conversation', detail: 'Call or meet—always here for you.' },
        { title: 'Small celebration', detail: 'Let us mark this chapter properly.' },
      ];
  }
}

function getSorryPrompt(occasion: OccasionId, recipientName: string) {
  if (occasion === 'love') {
    return {
      eyebrow: 'A little heart check',
      question: `Still saving a smile for me, ${recipientName}?`,
      yesLabel: 'Yes, always',
      reply: `You just made ${recipientName === 'Elena' ? 'Julian' : 'me'} the happiest person today.`,
    };
  }
  if (occasion === 'friendship') {
    return {
      eyebrow: 'The official sorry button',
      question: 'Am I officially forgiven yet?',
      yesLabel: 'Forgiven!',
      reply: 'Deal sealed. Next coffee is officially on me.',
    };
  }
  if (occasion === 'thank_you') {
    return {
      eyebrow: 'Honest question',
      question: 'Do you know how truly appreciated you are?',
      yesLabel: 'Now I do',
      reply: 'Good—never forget how much warmth you bring.',
    };
  }
  return {
    eyebrow: 'Playful check-in',
    question: 'Tap to say this made you smile—or try the other button',
    yesLabel: 'Yes, it did',
    reply: 'Worth every pixel. Sending the biggest smile right back.',
  };
}

function fireMiniSparkle(color: string, soft: string, allowed: boolean) {
  if (!allowed) return;
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  confetti({
    particleCount: 38,
    spread: 60,
    origin: { y: 0.68 },
    colors: [color, soft, '#ffffff'],
    disableForReducedMotion: true,
  });
}

/* ───────────────── 1. Interactive 5-Candle Sanctuary ───────────────── */
function CandleSanctuary({
  variant,
  isSolemn,
  allowCelebration,
  recipientName,
  displayFont,
}: {
  variant: ThemeVariant;
  isSolemn: boolean;
  allowCelebration: boolean;
  recipientName: string;
  displayFont: string;
}) {
  const [lit, setLit] = useState<boolean[]>([false, false, true, false, false]);
  const litCount = lit.filter(Boolean).length;
  const allLit = litCount === 5;

  const toggleCandle = (i: number) => {
    triggerHaptic(10);
    setLit((prev) => {
      const next = prev.map((v, idx) => (idx === i ? !v : v));
      if (next.every(Boolean) && !isSolemn) {
        fireMiniSparkle(variant.accentHex, variant.accentSoftHex, allowCelebration);
      }
      return next;
    });
  };

  return (
    <div
      className="relative rounded-[22px] p-6 sm:p-8 text-center overflow-hidden border"
      style={{
        background: isSolemn
          ? 'linear-gradient(180deg, #16191e 0%, #0e1014 100%)'
          : 'linear-gradient(180deg, #1b1216 0%, #0d090b 100%)',
        borderColor: `${variant.accentHex}38`,
      }}
    >
      {/* Ambient glow intensifying smoothly with number of lit candles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: 0.14 + (litCount / 5) * 0.56,
          background: isSolemn
            ? 'radial-gradient(circle at 50% 42%, rgba(214,194,151,0.34) 0%, transparent 62%)'
            : `radial-gradient(circle at 50% 42%, ${variant.accentHex}55 0%, transparent 64%)`,
        }}
      />

      <div className="relative z-10 space-y-5">
        <div className="space-y-1">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#f6ead0]/75">
            {litCount}/5 glowing
          </p>
          <h3
            className="text-[28px] sm:text-[32px] leading-tight text-[#faf3e6]"
            style={{ fontFamily: displayFont }}
          >
            {isSolemn ? 'Light candles in memory' : 'Candlelight sanctuary'}
          </h3>
          <p className="text-[13px] text-[#f4e8d4]/72 max-w-[34ch] mx-auto">
            {allLit
              ? isSolemn
                ? `Five quiet flames glow gently for ${recipientName}.`
                : `Every flame glows bright—make a silent wish for ${recipientName}.`
              : 'Tap any taper candle to ignite or gently extinguish its flame.'}
          </p>
        </div>

        {/* Sculpted taper candles */}
        <div className="flex items-end justify-center gap-4 sm:gap-7 pt-5 pb-2 min-h-[158px]">
          {[56, 76, 92, 72, 54].map((height, i) => {
            const isOn = lit[i];
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleCandle(i)}
                aria-label={isOn ? `Extinguish candle ${i + 1}` : `Light candle ${i + 1}`}
                className="group relative flex flex-col items-center cursor-pointer active:scale-95 transition-transform focus:outline-none"
              >
                {/* Halo */}
                <span
                  aria-hidden="true"
                  className="w-10 h-10 -mb-7 rounded-full transition-opacity duration-500 pointer-events-none"
                  style={{
                    opacity: isOn ? 0.9 : 0,
                    background:
                      'radial-gradient(circle, rgba(255,219,138,0.62) 0%, transparent 72%)',
                  }}
                />
                {/* Flame */}
                <span
                  className={`w-3.5 h-6 rounded-full mb-0.5 transition-all duration-300 ${
                    isOn ? 'candle-flame opacity-100 scale-100' : 'opacity-0 scale-50'
                  }`}
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 72%, #fffbe0 0%, #f5b942 52%, rgba(235,120,30,0.4) 88%, transparent 100%)',
                  }}
                />
                {/* Wick */}
                <span className="w-[2px] h-2 bg-[#3d312a]" />
                {/* Wax pillar */}
                <span
                  className="w-5 sm:w-6 rounded-t-[4px] border-x border-white/15 transition-all duration-500"
                  style={{
                    height,
                    background: isSolemn
                      ? 'linear-gradient(180deg, #f0ebe2 0%, #c6bfb3 100%)'
                      : 'linear-gradient(180deg, #fff5df 0%, #d8c29d 100%)',
                    boxShadow: isOn
                      ? 'inset 0 8px 14px rgba(255,214,120,0.45)'
                      : 'none',
                  }}
                />
                {/* Brass holder base */}
                <span
                  className="w-8 sm:w-9 h-2 rounded-full mt-0.5"
                  style={{
                    background:
                      'linear-gradient(90deg, #755828 0%, #e6c27a 50%, #6b4e22 100%)',
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              setLit([true, true, true, true, true]);
              if (!isSolemn) {
                fireMiniSparkle(variant.accentHex, variant.accentSoftHex, allowCelebration);
              }
            }}
            className="min-h-[42px] px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
            style={{
              background: variant.accentHex,
              color: '#18110c',
            }}
          >
            <Flame className="w-4 h-4" />
            Light all
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setLit([false, false, false, false, false]);
            }}
            className="min-h-[42px] px-4 rounded-full text-[13px] font-medium cursor-pointer border border-[#e6c27a]/35 text-[#f6ead0] hover:bg-white/10 transition-colors"
          >
            Blow gently
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────── 2. Hit Sorry / Playful Dodge Button Game ───────────────── */
function SorryButtonGame({
  occasion,
  variant,
  allowCelebration,
  recipientName,
  displayFont,
}: {
  occasion: OccasionId;
  variant: ThemeVariant;
  allowCelebration: boolean;
  recipientName: string;
  displayFont: string;
}) {
  const prompt = getSorryPrompt(occasion, recipientName);
  const [dodges, setDodges] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [accepted, setAccepted] = useState(false);

  const dodgeButton = () => {
    triggerHaptic(8);
    const nextCount = dodges + 1;
    setDodges(nextCount);
    const angle = Math.random() * Math.PI * 2;
    const dist = 54 + Math.random() * 48;
    const x = Math.max(-92, Math.min(92, Math.cos(angle) * dist));
    const y = Math.max(-36, Math.min(36, Math.sin(angle) * dist * 0.55));
    setPos({ x, y });
  };

  return (
    <div
      className="relative rounded-[22px] p-6 sm:p-8 text-center overflow-hidden border min-h-[300px] flex flex-col justify-between"
      style={{
        background: 'linear-gradient(180deg, #1d1016 0%, #10080c 100%)',
        borderColor: `${variant.accentHex}42`,
      }}
    >
      <div className="space-y-2">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#e6c27a]/85">
          {prompt.eyebrow}
        </p>
        <h3
          className="text-[28px] sm:text-[34px] leading-tight text-[#faf3e6] max-w-md mx-auto"
          style={{ fontFamily: displayFont }}
        >
          {accepted ? 'Thank you for saying yes' : prompt.question}
        </h3>
      </div>

      {!accepted ? (
        <div className="py-6 flex flex-col items-center gap-4">
          <div className="relative flex flex-wrap items-center justify-center gap-4 min-h-[96px] w-full">
            <motion.button
              type="button"
              animate={{ scale: Math.min(1.26, 1 + dodges * 0.05) }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              onClick={() => {
                triggerHaptic(16);
                setAccepted(true);
                fireMiniSparkle(variant.accentHex, variant.accentSoftHex, allowCelebration);
              }}
              className="min-h-[48px] px-7 rounded-full text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
              style={{
                background: variant.accentHex,
                color: '#190e0a',
              }}
            >
              <Heart className="w-4 h-4 fill-current" />
              {prompt.yesLabel}
            </motion.button>

            <motion.button
              type="button"
              animate={{ x: pos.x, y: pos.y }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              onMouseEnter={dodgeButton}
              onClick={dodgeButton}
              className="min-h-[44px] px-5 rounded-full text-[13px] font-medium cursor-pointer border border-white/25 bg-white/10 text-[#f4e8d4] whitespace-nowrap"
            >
              {DODGE_PHRASES[dodges % DODGE_PHRASES.length]}
            </motion.button>
          </div>
          <p className="text-[12px] text-[#f4e8d4]/60 tabular-nums">
            {dodges > 0
              ? `Escape attempts: ${dodges} — that gold button looks much easier.`
              : 'Go ahead, try tapping the other button.'}
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-6 space-y-4"
        >
          <p className="text-[15px] text-[#f5e7d2] max-w-[36ch] mx-auto leading-relaxed">
            {prompt.reply}
          </p>
          <button
            type="button"
            onClick={() => {
              setAccepted(false);
              setDodges(0);
              setPos({ x: 0, y: 0 });
            }}
            className="min-h-[40px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border border-[#e6c27a]/40 text-[#e6c27a]"
          >
            Play again
          </button>
        </motion.div>
      )}
    </div>
  );
}

/* ───────────────── 3. Release Glowing Sky Lanterns ───────────────── */
function WishLanternGame({
  variant,
  isSolemn,
  displayFont,
}: {
  variant: ThemeVariant;
  isSolemn: boolean;
  displayFont: string;
}) {
  const [wishText, setWishText] = useState('');
  const [lanterns, setLanterns] = useState<
    Array<{ id: number; text: string; left: number; delay: number }>
  >([
    { id: 1, text: isSolemn ? 'Forever remembered' : 'Peace & joy', left: 26, delay: 0 },
    { id: 2, text: isSolemn ? 'Always in light' : 'Bright days', left: 68, delay: 0.2 },
  ]);

  const release = (customText?: string) => {
    const clean = (customText ?? wishText).trim() || (isSolemn ? 'In quiet love' : 'Good energy');
    triggerHaptic(10);
    setLanterns((prev) => [
      ...prev.slice(-5),
      {
        id: Date.now(),
        text: clean.slice(0, 28),
        left: 14 + Math.random() * 68,
        delay: 0,
      },
    ]);
    if (!customText) setWishText('');
  };

  return (
    <div
      className="relative rounded-[22px] p-6 sm:p-8 text-center overflow-hidden border min-h-[340px] flex flex-col justify-between"
      style={{
        background: isSolemn
          ? 'linear-gradient(180deg, #0d1117 0%, #171c24 100%)'
          : 'linear-gradient(180deg, #0d1220 0%, #1b1420 100%)',
        borderColor: `${variant.accentHex}3d`,
      }}
    >
      {/* Floating sky lanterns */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {lanterns.map((l) => (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, y: 260, scale: 0.7 }}
              animate={{ opacity: [0, 0.95, 0.92, 0.15], y: -26, scale: [0.78, 1, 0.92] }}
              transition={{ duration: 7.2, ease: 'easeOut', delay: l.delay }}
              style={{ left: `${l.left}%` }}
              className="absolute bottom-6 -translate-x-1/2 flex flex-col items-center gap-1 will-change-transform"
            >
              <div
                className="w-10 h-12 rounded-[10px] flex items-end justify-center pb-1.5 shadow-[0_0_24px_rgba(244,196,106,0.58)]"
                style={{
                  background: isSolemn
                    ? 'linear-gradient(180deg, #e7decb 0%, #c8b691 100%)'
                    : 'linear-gradient(180deg, #fff1ca 0%, #e59d47 100%)',
                }}
              >
                <span className="w-3 h-2 rounded-full bg-white/90" />
              </div>
              <span className="text-[10px] whitespace-nowrap text-[#f7ebd2]/85 drop-shadow">
                {l.text}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative z-10 space-y-1">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#e6c27a]/85">
          {isSolemn ? 'Quiet sky tribute' : 'Sky lantern ritual'}
        </p>
        <h3
          className="text-[28px] sm:text-[32px] leading-tight text-[#faf3e6]"
          style={{ fontFamily: displayFont }}
        >
          {isSolemn ? 'Send a gentle thought upward' : 'Release a wish lantern'}
        </h3>
      </div>

      <div className="relative z-10 pt-24 space-y-3 max-w-md mx-auto w-full">
        <div className="flex gap-2">
          <input
            type="text"
            value={wishText}
            maxLength={28}
            onChange={(e) => setWishText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') release();
            }}
            placeholder={isSolemn ? 'Write a quiet word…' : 'Type a short wish…'}
            className="flex-1 min-h-[46px] px-4 rounded-full text-[13.5px] bg-black/45 text-[#faf3e6] placeholder:text-[#f4e8d4]/45 border border-[#e6c27a]/35 focus:outline-none focus:border-[#e6c27a]"
          />
          <button
            type="button"
            onClick={() => release()}
            className="min-h-[46px] px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            style={{ background: variant.accentHex, color: '#17100c' }}
          >
            <Send className="w-3.5 h-3.5" />
            Release
          </button>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {(isSolemn
            ? ['Forever loved', 'Rest in peace', 'Always near']
            : ['Endless joy', 'Safe travels', 'Big dreams']
          ).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => release(preset)}
              className="min-h-[32px] px-3 rounded-full text-[11.5px] border border-[#e6c27a]/30 text-[#f5e7ce]/85 bg-black/35 cursor-pointer hover:bg-white/10 transition-colors"
            >
              + {preset}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────── 4. Redeemable Gold-Foil Keepsake Promises ───────────────── */
function PromiseTickets({
  occasion,
  variant,
  allowCelebration,
  displayFont,
}: {
  occasion: OccasionId;
  variant: ThemeVariant;
  allowCelebration: boolean;
  displayFont: string;
}) {
  const tickets = getPromisesForOccasion(occasion);
  const [claimed, setClaimed] = useState<boolean[]>([false, false, false]);

  return (
    <div
      className="rounded-[22px] p-6 sm:p-8 border space-y-6"
      style={{
        background: 'linear-gradient(180deg, #1b1315 0%, #100b0c 100%)',
        borderColor: `${variant.accentHex}3d`,
      }}
    >
      <div className="text-center space-y-1">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#e6c27a]/85">
          Tap to punch &amp; claim
        </p>
        <h3
          className="text-[28px] sm:text-[32px] leading-tight text-[#faf3e6]"
          style={{ fontFamily: displayFont }}
        >
          Keepsake promises
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {tickets.map((t, i) => {
          const isClaimed = claimed[i];
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                triggerHaptic(12);
                setClaimed((prev) => {
                  const next = prev.map((v, idx) => (idx === i ? true : v));
                  if (!prev[i]) {
                    fireMiniSparkle(variant.accentHex, variant.accentSoftHex, allowCelebration);
                  }
                  return next;
                });
              }}
              className="relative rounded-[16px] p-5 text-left border border-dashed cursor-pointer transition-all active:scale-[0.98] flex flex-col justify-between min-h-[146px]"
              style={{
                borderColor: isClaimed ? variant.accentHex : `${variant.accentHex}55`,
                background: isClaimed
                  ? 'rgba(230,194,122,0.16)'
                  : 'rgba(255,250,242,0.04)',
              }}
            >
              <div className="flex items-center justify-between text-[#e6c27a]">
                <Ticket className="w-4 h-4" />
                <span className="text-[10.5px] tracking-[0.2em] uppercase">
                  {isClaimed ? 'Claimed' : `0${i + 1}`}
                </span>
              </div>
              <div className="space-y-1 pt-3">
                <p className="text-[16px] font-semibold text-[#faf3e6]">{t.title}</p>
                <p className="text-[12.5px] leading-snug text-[#f4e8d4]/75">{t.detail}</p>
              </div>
              {isClaimed && (
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#efd394]">
                  <Check className="w-3.5 h-3.5" />
                  Saved for you
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────── 5. Tap-to-Bloom Secret Message Garden ───────────────── */
function PetalBloomGame({
  variant,
  allowCelebration,
  senderName,
  displayFont,
}: {
  variant: ThemeVariant;
  allowCelebration: boolean;
  senderName: string;
  displayFont: string;
}) {
  const [bloomed, setBloomed] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
    false,
  ]);
  const count = bloomed.filter(Boolean).length;
  const complete = count === 6;

  return (
    <div
      className="rounded-[22px] p-6 sm:p-8 text-center border space-y-6"
      style={{
        background: 'linear-gradient(180deg, #121a16 0%, #0b100e 100%)',
        borderColor: `${variant.accentHex}3d`,
      }}
    >
      <div className="space-y-1">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#e6c27a]/85">
          {count}/6 bloomed
        </p>
        <h3
          className="text-[28px] sm:text-[32px] leading-tight text-[#faf3e6]"
          style={{ fontFamily: displayFont }}
        >
          {complete ? 'A garden in full bloom' : 'Tap each bud to bloom'}
        </h3>
        <p className="text-[13px] text-[#f4e8d4]/72 max-w-[38ch] mx-auto">
          {complete
            ? `Unlocked secret note: “You make ordinary days feel extraordinary.” — ${senderName}`
            : 'Open all six botanical buds to unlock a hidden closing note.'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 max-w-[300px] mx-auto py-2">
        {bloomed.map((open, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setBloomed((prev) => {
                const next = prev.map((v, idx) => (idx === i ? true : v));
                if (next.every(Boolean) && !prev.every(Boolean)) {
                  fireMiniSparkle(variant.accentHex, variant.accentSoftHex, allowCelebration);
                }
                return next;
              });
            }}
            aria-label={open ? `Flower ${i + 1} bloomed` : `Bloom bud ${i + 1}`}
            className="aspect-square rounded-full flex items-center justify-center cursor-pointer border transition-all duration-500 active:scale-90"
            style={{
              borderColor: open ? variant.accentHex : 'rgba(230,194,122,0.28)',
              background: open
                ? `radial-gradient(circle, ${variant.accentHex}44 0%, transparent 74%)`
                : 'rgba(255,255,255,0.04)',
              transform: open ? 'scale(1.06) rotate(12deg)' : 'scale(0.92)',
            }}
          >
            <Flower2
              className="w-8 h-8 transition-all duration-500"
              style={{
                color: open ? variant.accentHex : 'rgba(244,232,212,0.4)',
                transform: open ? 'scale(1.2)' : 'scale(0.8)',
              }}
            />
          </button>
        ))}
      </div>

      {complete && (
        <button
          type="button"
          onClick={() => setBloomed([false, false, false, false, false, false])}
          className="min-h-[38px] px-4 rounded-full text-[12px] border border-[#e6c27a]/35 text-[#f6ead0] cursor-pointer"
        >
          Reset garden
        </button>
      )}
    </div>
  );
}

/* ───────────────── Unified Tabbed Interactive Suite ───────────────── */
export function InteractiveRituals({
  occasion,
  variant,
  recipientName,
  senderName,
  isSolemn = false,
  allowCelebration = true,
  displayFont = "'Cormorant Garamond', Georgia, serif",
}: InteractiveRitualsProps) {
  const tabs: Array<{ id: RitualTab; label: string; icon: typeof Flame }> = isSolemn
    ? [
        { id: 'candles', label: 'Candlelight', icon: Flame },
        { id: 'lanterns', label: 'Sky Lantern', icon: Sparkles },
      ]
    : [
        { id: 'sorry', label: 'Hit Sorry', icon: Heart },
        { id: 'candles', label: 'Candlelight', icon: Flame },
        { id: 'lanterns', label: 'Lanterns', icon: Sparkles },
        { id: 'promises', label: 'Promises', icon: Ticket },
        { id: 'bloom', label: 'Bloom', icon: Flower2 },
      ];

  const [activeTab, setActiveTab] = useState<RitualTab>(
    isSolemn ? 'candles' : 'sorry'
  );

  return (
    <div className="space-y-5">
      {/* Horizontal pill switcher safe at 360px wide */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Interactive keepsake activities"
          className="inline-flex items-center gap-1 p-1.5 rounded-full max-w-full overflow-x-auto no-scrollbar border"
          style={{
            background: 'rgba(14,10,12,0.88)',
            borderColor: `${variant.accentHex}3d`,
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  triggerHaptic(8);
                  setActiveTab(tab.id);
                }}
                className="min-h-[38px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                style={{
                  background: active ? variant.accentHex : 'transparent',
                  color: active ? '#18110c' : 'rgba(246,238,226,0.82)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active game/ritual card */}
      <div>
        {activeTab === 'candles' && (
          <CandleSanctuary
            variant={variant}
            isSolemn={isSolemn}
            allowCelebration={allowCelebration}
            recipientName={recipientName}
            displayFont={displayFont}
          />
        )}
        {activeTab === 'sorry' && !isSolemn && (
          <SorryButtonGame
            occasion={occasion}
            variant={variant}
            allowCelebration={allowCelebration}
            recipientName={recipientName}
            displayFont={displayFont}
          />
        )}
        {activeTab === 'lanterns' && (
          <WishLanternGame
            variant={variant}
            isSolemn={isSolemn}
            displayFont={displayFont}
          />
        )}
        {activeTab === 'promises' && !isSolemn && (
          <PromiseTickets
            occasion={occasion}
            variant={variant}
            allowCelebration={allowCelebration}
            displayFont={displayFont}
          />
        )}
        {activeTab === 'bloom' && !isSolemn && (
          <PetalBloomGame
            variant={variant}
            allowCelebration={allowCelebration}
            senderName={senderName}
            displayFont={displayFont}
          />
        )}
      </div>
    </div>
  );
}
