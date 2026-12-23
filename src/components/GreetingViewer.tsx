import { useEffect, useState } from 'react';
import { fetchGreetingById } from '../lib/greetingsRepo';
import { RecipientExperience, type RecipientStoryData } from './RecipientExperience';
import { StudioShell } from './StudioShell';

interface GreetingViewerProps {
  greetingId: string;
  onSendOneBack: () => void;
}

export function GreetingViewer({ greetingId, onSendOneBack }: GreetingViewerProps) {
  const [loading, setLoading] = useState(true);
  const [storyData, setStoryData] = useState<RecipientStoryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchGreetingById(greetingId)
      .then((result) => {
        if (!active) return;
        if (!result) {
          setError('This greeting could not be found or may have been removed.');
          setLoading(false);
          return;
        }
        const { greeting, photos } = result;
        setStoryData({
          occasion: greeting.occasion,
          artStyle: greeting.artStyle || 'traditional',
          festivalType: greeting.festivalType,
          customPalette: greeting.customPalette,
          customParticle: greeting.customParticle,
          recipientName: greeting.recipientName,
          senderName: greeting.senderName,
          ageOrYears: greeting.ageOrYears,
          variantIndex: greeting.variantIndex,
          headline: greeting.headline,
          letter: greeting.letter,
          wishes: greeting.wishes,
          quote: greeting.quote,
          signOff: greeting.signOff,
          photos: photos.map((p) => ({
            id: p.id,
            dataUrl: p.dataUrl,
            caption: p.caption,
          })),
        });
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load this greeting right now. Please try again shortly.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [greetingId]);

  if (loading) {
    return (
      <StudioShell>
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center bg-[#120d11] text-[#f5ece0]">
          <span
            className="text-sm tracking-[0.34em] uppercase text-[#e6c989] mb-4"
            style={{ fontFamily: "'Cinzel', Georgia, serif" }}
          >
            Velora
          </span>
          <p className="text-[14px] text-[#e5d8c8]/75">Opening your sealed letter…</p>
        </div>
      </StudioShell>
    );
  }

  if (error || !storyData) {
    return (
      <StudioShell>
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center bg-[#120d11] text-[#f5ece0] space-y-5">
          <h1
            className="text-[36px] text-[#e6c989]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Letter unavailable
          </h1>
          <p className="text-[14.5px] text-[#e8d9c8]/75 max-w-[280px]">
            {error || 'This link may be expired or removed.'}
          </p>
          <button
            type="button"
            onClick={onSendOneBack}
            className="min-h-[50px] px-7 rounded-full gold-foil-bg text-[#1c0c12] text-[14.5px] font-semibold cursor-pointer"
          >
            Create a greeting
          </button>
        </div>
      </StudioShell>
    );
  }

  return (
    <RecipientExperience
      data={storyData}
      onSendOneBack={onSendOneBack}
    />
  );
}
