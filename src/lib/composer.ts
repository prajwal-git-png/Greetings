import { composeFromLibrary, type ComposeInput, type ComposedCopy } from '../data/copyLibrary';

export async function composeGreetingCopy(
  input: ComposeInput,
  preferLibraryOnly = false
): Promise<ComposedCopy> {
  if (preferLibraryOnly) {
    return composeFromLibrary(input);
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6500);
    const response = await fetch('/api/compose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        occasion: input.occasion,
        festivalType: input.festivalType,
        recipientName: input.recipientName,
        senderName: input.senderName,
        memory: input.memory,
        relationship: input.relationship,
        tone: input.tone,
        ageOrYears: input.ageOrYears,
      }),
    }).finally(() => window.clearTimeout(timer));

    if (!response.ok) {
      return composeFromLibrary(input);
    }

    const data = (await response.json()) as {
      ok?: boolean;
      copy?: {
        headline: string;
        letter: string;
        quote: string;
        signOff: string;
        wishes: [{ title: string; body: string }, { title: string; body: string }, { title: string; body: string }];
      };
    };

    if (data.ok && data.copy && Array.isArray(data.copy.wishes) && data.copy.wishes.length === 3) {
      return {
        headline: data.copy.headline,
        letter: data.copy.letter,
        quote: data.copy.quote,
        signOff: data.copy.signOff,
        wishes: data.copy.wishes,
        source: 'ai',
      };
    }

    return composeFromLibrary(input);
  } catch {
    return composeFromLibrary(input);
  }
}
