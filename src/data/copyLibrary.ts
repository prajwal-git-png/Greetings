import type { FestivalType, OccasionId, ToneId, WishItem } from '../types';

interface OccasionLibrary {
  openings: string[];
  middles: string[];
  endings: string[];
  headlines: Record<ToneId, string[]>;
  quotes: string[];
  wishes: Array<[WishItem, WishItem, WishItem]>;
  signOffs: Record<ToneId, string[]>;
}

const LIBRARIES: Record<OccasionId, OccasionLibrary> = {
  love: {
    openings: [
      'Every room grows gentler the moment you walk into it, {name}, and I still marvel at how easily you turn ordinary hours into something worth keeping.',
      'There are a thousand quiet ways to say how deeply you matter to me, {name}, yet every time I try, my thoughts circle back to the stillness of simply being beside you.',
      'When I picture home, {name}, it is never a street or a doorway—it is the cadence of your laughter and the steady warmth of your hand in mine.',
      'From the earliest conversations to the unhurried mornings we share now, {name}, loving you has felt like learning a language I was always meant to speak.',
    ],
    middles: [
      'What moves me most is not only the grand milestones we celebrate, but the small kindnesses you offer without expecting applause—the way you listen, the way you remember, the way you stay steady.',
      'You meet the world with rare honesty and quiet courage, and watching your life unfold up close has taught me how patient and luminous devotion can truly be.',
      'Even on days when time moves too fast and the calendar overflows, a single glance from you slows everything down to the pace that actually matters.',
      'Somehow you manage to keep both my feet on the ground and my imagination wide open, cheering for who I am today while believing in who we are becoming.',
    ],
    endings: [
      'Thank you for choosing me, for laughing with me, and for building a life rich with tenderness. I am yours in every season ahead.',
      'Wherever the next years carry us, I promise to meet you with open hands, an attentive heart, and gratitude that never wears thin.',
      'Tonight and on every quiet Tuesday to come, know that you are treasured beyond measure and chosen anew every single morning.',
      'May we keep collecting late conversations, sunlit corners, and small traditions that belong solely to us.',
    ],
    headlines: {
      heartfelt: ['For my dearest {name}', 'Always my favorite place', 'Every day with you'],
      playful: ['Still wildly fond of you', 'My favorite distraction', 'Locked in forever, {name}'],
      poetic: ['Soft light, steady heart', 'Written in quiet gold', 'Where my compass rests'],
      formal: ['In deepest devotion', 'For {name}, with love', 'To my constant companion'],
    },
    quotes: [
      'True closeness is two quiet rhythms discovering they were written for the same room.',
      'Love asks for nothing loud—only two hands willing to reach back.',
      'In the ledger of a well-lived life, every gentle morning beside you counts twice.',
      'You are the calm sentence I keep returning to at the center of a busy page.',
    ],
    wishes: [
      [
        { title: 'Unhurried mornings', body: 'Slow coffee, open windows, and hours with nowhere else to be.' },
        { title: 'Gentle laughter', body: 'Jokes only we understand returning at the exact right moment.' },
        { title: 'Steady shelter', body: 'A quiet harbor for every season, bright or stormy alike.' },
      ],
      [
        { title: 'New horizons', body: 'Roads we have not walked yet and tables waiting to welcome us.' },
        { title: 'Deep calm', body: 'Peaceful nights and mornings that begin with kindness.' },
        { title: 'Enduring grace', body: 'Patience that deepens with every year we share.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With all my love,', 'Forever yours,'],
      playful: ['Still completely yours,', 'Sending a hundred hugs,'],
      poetic: ['In quiet devotion,', 'Always in your corner of the sky,'],
      formal: ['With enduring affection,', 'Most devotedly,'],
    },
  },
  friendship: {
    openings: [
      'Life is infinitely brighter—and far funnier—because you are in it, {name}. Good friends are rare, and the kind of steady, fearless company you bring is rarer still.',
      'If there were an award for showing up at the exact moment a day needs saving, {name}, you would have run out of shelf space years ago.',
      'Some friendships take careful tending, while others feel effortless from the very first hour. With you, {name}, every conversation picks up without missing a beat.',
      'Here is a quick reminder, {name}, that you do not need a major holiday to hear how deeply you are appreciated by the people lucky enough to know you.',
    ],
    middles: [
      'You know how to turn a minor detour into the best story of the month, and you also know when to set the jokes aside and simply sit beside someone in honest silence.',
      'Across shifting seasons and busy calendars, your loyalty has never wavered. You celebrate others without hesitation and offer truth with kindness.',
      'Half of my favorite memories involve your laugh, an improvised plan, and the comforting certainty that we can figure out almost anything over a good meal.',
      'Thank you for being the person who remembers the small updates, sends the right message out of the blue, and keeps life grounded in warmth.',
    ],
    endings: [
      'Here is to many more late talks, spontaneous detours, and stories we will still be laughing about ten years from now.',
      'Thank you for being endlessly yourself—I am proud to walk through this chapter with you as my friend.',
      'Never forget how much steadier the world feels with you in it. Save me a seat at our next table.',
      'May this season return a fraction of the lightness and loyalty you pour into everyone around you.',
    ],
    headlines: {
      heartfelt: ['Grateful for you, {name}', 'To a truest friend', 'Always in my corner'],
      playful: ['Certified legend, {name}', 'Partner in great stories', 'Still my favorite human'],
      poetic: ['Fireflies and easy laughter', 'A steady lantern nearby', 'Kindred across seasons'],
      formal: ['In sincere appreciation', 'To {name}, with gratitude', 'A lasting friendship'],
    },
    quotes: [
      'A real friend turns an ordinary week into a story worth telling twice.',
      'Good company is light carried in both directions at once.',
      'The finest measure of luck is how easily someone makes you laugh on a tired Tuesday.',
      'True friendship travels light and leaves every room warmer than it found it.',
    ],
    wishes: [
      [
        { title: 'Bold adventures', body: 'Unexpected detours that turn into your favorite memories.' },
        { title: 'Easy rest', body: 'Quiet weekends with zero alarms and good company.' },
        { title: 'Bright momentum', body: 'Every plan you care about falling cleanly into place.' },
      ],
      [
        { title: 'Shared tables', body: 'Long dinners filled with stories and warm plates.' },
        { title: 'Fearless joy', body: 'More days that make you laugh until your shoulders ache.' },
        { title: 'Clear skies', body: 'Confidence and peace following you into every room.' },
      ],
    ],
    signOffs: {
      heartfelt: ['Gratefully yours,', 'With warmest love,'],
      playful: ['Your biggest fan,', 'Cheers to us,'],
      poetic: ['With bright regard,', 'Until the next lantern evening,'],
      formal: ['With sincere thanks,', 'Warmest regards,'],
    },
  },
  wedding: {
    openings: [
      'What a radiant privilege it is to celebrate the beginning of your marriage, {name}. Today marks not only a promise spoken aloud, but a quiet home built with two hearts.',
      'Seeing the two of you stand together on this day, {name}, feels like watching two distinct melodies resolve into a single graceful chord.',
      'A wedding gathers every chapter that brought you here and opens a crisp, sunlit page ahead. Congratulations, {name}, on this extraordinary milestone.',
      'Few sights carry as much grace as two people stepping forward side by side with clarity and joy. Wishing you both the very best, {name}.',
    ],
    middles: [
      'May your home always be a place of unhurried meals, honest conversation, and laughter that lingers long after guests have headed home.',
      'Love in its finest form is practiced in small daily gestures—remembering to pause, listening with patience, and choosing generosity when the day grows long.',
      'As you blend traditions and author new ones of your own, trust the warmth and steady respect that carried you to this threshold.',
      'May every decade ahead reveal fresh reasons to admire one another, deepening the partnership you begin with such poise today.',
    ],
    endings: [
      'Raising a glass to your health, your laughter, and a lifetime of mornings begun with gratitude.',
      'May your union stay resilient, generous, and quietly luminous through every season to come.',
      'Wishing you endless harmony as you step gracefully into this new chapter together.',
      'With warmest blessings for a marriage rich in wonder, shelter, and enduring kindness.',
    ],
    headlines: {
      heartfelt: ['To your forever, {name}', 'A joyful beginning', 'Two lives woven as one'],
      playful: ['Finally official, {name}', 'Cheers to the newlyweds', 'Best day ever'],
      poetic: ['Champagne and promises', 'Two rings, one quiet dawn', 'Blooming into forever'],
      formal: ['Warmest wedding wishes', 'On your marriage, {name}', 'With honor and joy'],
    },
    quotes: [
      'A marriage is a garden kept by two pairs of patient hands across every season.',
      'Two paths meet cleanly when neither forgets the joy of walking beside the other.',
      'May your promises outshine today’s celebration in every quiet year that follows.',
      'The rarest luxury is a home filled with patience, laughter, and unhurried grace.',
    ],
    wishes: [
      [
        { title: 'Gentle harmony', body: 'Patience and kindness leading every conversation home.' },
        { title: 'Shared wonder', body: 'New cities, quiet mornings, and adventures built side by side.' },
        { title: 'Lasting roots', body: 'A household rich with warmth, welcome, and laughter.' },
      ],
      [
        { title: 'Steadfast trust', body: 'A bond that grows stronger with every passing chapter.' },
        { title: 'Abundant joy', body: 'Celebrations big and small scattered generously across your years.' },
        { title: 'Peaceful shelter', body: 'Calm evenings waiting whenever the world grows loud.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With all our love and blessings,', 'Celebrating you both,'],
      playful: ['Now go enjoy the honeymoon,', 'Big cheers from,'],
      poetic: ['In blessing and light,', 'To your lifelong spring,'],
      formal: ['With warmest congratulations,', 'Respectfully and joyfully,'],
    },
  },
  anniversary: {
    openings: [
      'Another graceful turn of the calendar, {name}, and still the finest part of any year is watching how richly your story keeps unfolding.',
      'Milestones deserve to be paused for, held up to the light, and honored. Celebrating this anniversary with you, {name}, feels deeply deserved.',
      'Time has a quiet way of refining what is genuinely good, and this anniversary is shining proof of the care and devotion invested along the way, {name}.',
      'What a gift it is to mark another year of steadfast partnership, shared laughter, and growing roots, {name}.',
    ],
    middles: [
      'Looking back over the chapters already written, it is the ordinary faithfulness—the steady teamwork, the quiet jokes, the unwavering kindness—that shines brightest.',
      'Every season brought its own weather, yet you met each one with patience, humor, and an unshakeable belief in building something enduring.',
      'Like emerald vines woven slowly around an old garden trellis, the beauty of these years comes from every patient choice made along the path.',
      'The best anniversaries honor both where the journey started and how remarkably far it has grown without losing its tenderness.',
    ],
    endings: [
      'Here is to every memory already tucked safely away and the brighter chapters still waiting around the bend.',
      'May the coming year bring deeper rest, richer conversation, and countless reasons to smile across the table.',
      'Wishing you continued health, wonder, and quiet joy in all the years still ahead.',
      'Happy anniversary—may your story keep ripening into something ever more luminous.',
    ],
    headlines: {
      heartfelt: ['Happy anniversary, {name}', 'Another luminous year', 'Still my favorite chapter'],
      playful: ['Still winning together', 'Cheers to another lap', 'Aging like fine vintage'],
      poetic: ['Vines woven in gold', 'Time turned into grace', 'Seasons of steady light'],
      formal: ['In honored celebration', 'Happy anniversary', 'Celebrating your milestone'],
    },
    quotes: [
      'Years do not merely pass; in tender hands they gather into quiet gold.',
      'Every enduring bond is authored one patient morning at a time.',
      'The finest chapters are rarely the first—they are the ones written with deeper trust.',
      'To love across seasons is to admire the roots as warmly as the blooms.',
    ],
    wishes: [
      [
        { title: 'Deeper roots', body: 'Even greater calm and certainty in the life you have built.' },
        { title: 'Fresh wonder', body: 'New places and rituals that keep curiosity alive.' },
        { title: 'Quiet luxury', body: 'Unrushed evenings and joyful health in every season.' },
      ],
      [
        { title: 'Golden memories', body: 'New stories worthy of sitting beside your oldest favorites.' },
        { title: 'Gentle grace', body: 'Lightness and laughter meeting every busy week.' },
        { title: 'Bright horizons', body: 'Many more luminous milestones still waiting ahead.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With enduring love,', 'Always celebrating you,'],
      playful: ['To many more adventures,', 'Cheers from,'],
      poetic: ['Through every turning season,', 'In golden regard,'],
      formal: ['With warmest congratulations,', 'Most sincerely,'],
    },
  },
  birthday: {
    openings: [
      'The calendar finally got around to its best day of the year—happy birthday, {name}. Today belongs completely to celebrating the spark and warmth you bring into the world.',
      'Let the candles glow bright tonight, {name}. You have crossed another full circle around the sun with grace, grit, and unmistakable charm.',
      'If there was ever an excuse to pause the to-do list, gather your favorite people, and savor something sweet, {name}, today is it.',
      'Happy birthday, {name}. Every year adds a richer layer to your story, and watching you step into this new chapter is genuinely inspiring.',
    ],
    middles: [
      'Over the past twelve months you have carried so much with quiet strength and still found ways to make everyone around you feel seen, welcomed, and lighter.',
      'Birthdays are equal parts celebration and gratitude—a toast to every milestone behind you, every lesson earned, and the bright surprises still queued up ahead.',
      'You deserve mornings that start gently, laughter that arrives unexpectedly, and rooms that remind you how deeply appreciated you are.',
      'Whether this year brings bold leaps or peaceful stretches, may you move through all of it knowing you are surrounded by steady affection.',
    ],
    endings: [
      'Take a slow breath, make a fearless wish, and savor every luminous moment of your day. Happy birthday!',
      'Here is to your brightest, boldest, and most fulfilling year yet—may good things keep finding you.',
      'Raise a glass to everything you are and everything waiting around the corner. Celebrate well!',
      'Wishing you sweet surprises tonight and quiet, lasting joy across every month ahead.',
    ],
    headlines: {
      heartfelt: ['Happy birthday, {name}', 'Celebrating your light', 'A luminous new year'],
      playful: ['Make a big wish, {name}', 'Cake, confetti & you', 'Cheers to level up'],
      poetic: ['Candlelight and wonder', 'Another golden orbit', 'A toast to your dawn'],
      formal: ['Warmest birthday wishes', 'Happy birthday, {name}', 'Celebrating your day'],
    },
    quotes: [
      'Every candle lit today is proof of warmth left quietly in someone else’s life.',
      'The finest gift a new year brings is room to become even more yourself.',
      'Celebrate the miles behind you, and trust the horizon waiting ahead.',
      'Joy multiplies the moment it is shared across a glowing table.',
    ],
    wishes: [
      [
        { title: 'Bold beginnings', body: 'Fresh energy for the dreams you have been quietly shaping.' },
        { title: 'Sweet surprises', body: 'Unexpected delights arriving on ordinary weekdays.' },
        { title: 'Radiant health', body: 'Calm rest, bright mornings, and steady strength.' },
      ],
      [
        { title: 'Big laughter', body: 'Evenings with your favorite people and loud, honest joy.' },
        { title: 'Open doors', body: 'Right-timed opportunities rewarding every step you take.' },
        { title: 'Peaceful pride', body: 'Moments to look back and realize how far you have come.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With love and wishes,', 'Celebrating you today,'],
      playful: ['Now blow out the candles,', 'Have the best day,'],
      poetic: ['Beneath bright amber skies,', 'To your golden year,'],
      formal: ['With warmest regards,', 'Very best wishes,'],
    },
  },
  memorial: {
    openings: [
      'We pause in quiet gratitude to honor the life and enduring memory of {name}. Though words feel small beside such a loss, remembrance holds its own gentle light.',
      'In the stillness of today, we hold {name} close in thought—remembering the warmth of a voice, the kindness of steady hands, and the love left behind.',
      'Some lives leave a hush of grace long after they pass. Today we gather in quiet reflection to honor {name} and everything treasured about the time shared.',
      'Grief is the quiet measure of how deeply someone was loved. Holding space today for {name}, with gentleness and steady remembrance.',
    ],
    middles: [
      'The years may keep moving forward, yet the habits of kindness, the stories retold around a table, and the quiet wisdom passed along remain alive in those who loved deeply.',
      'May every memory that surfaces bring less sharpness with time and more quiet comfort—reminding you of laughter shared and shelter freely given.',
      'There is no rush through sorrow and no proper schedule for healing. Simply take each day gently, carrying forward what was bright and lasting.',
      'A life lived with sincerity never truly leaves a room; it lingers in the generosity of those who witnessed it and carry its warmth onward.',
    ],
    endings: [
      'Whenever you wish to remember, pause and light this quiet candle. {name} will always be held in tender memory.',
      'Wishing you peace, gentle rest, and steady comfort in the days and seasons ahead.',
      'May memory remain a soft lantern through the evening, never fading and always warm.',
      'With deepest sympathy, quiet love, and lasting respect for a life fondly remembered.',
    ],
    headlines: {
      heartfelt: ['In loving memory of {name}', 'Always remembered', 'Held in quiet light'],
      playful: ['Fondly remembering {name}', 'A gentle life honored', 'Stories kept close'],
      poetic: ['A candle in the mist', 'Quiet stars, warm memory', 'Stillness holds your light'],
      formal: ['With deepest sympathy', 'Honoring {name}', 'In respectful remembrance'],
    },
    quotes: [
      'What we have carried in kindness stays woven into who we become.',
      'A quiet candle does not erase the night; it simply promises warmth remains.',
      'Those we love remain present in every gentle habit they taught us to keep.',
      'Memory is the softest way a heart continues speaking across time.',
    ],
    wishes: [
      [
        { title: 'Gentle comfort', body: 'Peaceful moments when sorrow softens into warm recall.' },
        { title: 'Steady support', body: 'Quiet presence from those who care without asking for words.' },
        { title: 'Lasting light', body: 'Stories and kindness carried safely into the years ahead.' },
      ],
      [
        { title: 'Quiet rest', body: 'Permission to move slowly and honor what your heart needs.' },
        { title: 'Warm remembrance', body: 'Smiles arriving unexpectedly beside old photographs.' },
        { title: 'Enduring peace', body: 'A soft calm resting over each new morning.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With quiet love,', 'Holding you in thought,'],
      playful: ['With gentle fondness,', 'Remembering warmly,'],
      poetic: ['In stillness and peace,', 'Beside a quiet flame,'],
      formal: ['With deepest condolences,', 'In sincere sympathy,'],
    },
  },
  new_baby: {
    openings: [
      'Welcome to the world, sweetest arrival—and warmest congratulations, {name}. The whole sky seems to soften a little whenever a brand-new life begins.',
      'A tiny pair of hands has just rewritten every plan in the very best way. Celebrating this precious new chapter with you, {name}.',
      'What gentle wonder fills a home when a baby arrives. Wishing you tender first days and quiet awe, {name}.',
      'Heartfelt joy on welcoming your little one, {name}. May this home glow with lullabies, soft light, and endless discovery.',
    ],
    middles: [
      'The coming weeks may feel equal parts sleepless and unforgettable, yet even the quiet 3 a.m. moments hold a magic that passes far too swiftly.',
      'May you be surrounded by generous hands, warm meals dropped at the doorstep, and gentle encouragement as you settle into this new rhythm.',
      'Everything a child needs most—patience, curiosity, humor, and unconditional shelter—is already waiting abundantly inside your home.',
      'Take pride in the smallest victories and allow yourselves plenty of grace while every day becomes a brand-new tradition.',
    ],
    endings: [
      'Wishing your growing family peaceful naps, bright giggles, and a lifetime of soft wonder together.',
      'May this little star grow up curious, brave, kind, and always deeply certain of how fiercely they are loved.',
      'Congratulations on the sweetest beginning imaginable—sending warmest hugs to every member of your home.',
      'Here is to tiny footsteps, bedtime stories, and quiet magic around every corner.',
    ],
    headlines: {
      heartfelt: ['Welcome, little one', 'Sweetest new beginning', 'Joy for {name}'],
      playful: ['Tiny toes, big love', 'Hello, brand-new star', 'Lullabies ahead'],
      poetic: ['Beneath moon & mobile', 'Softest morning light', 'A quiet star arrives'],
      formal: ['Warmest congratulations', 'Welcoming your baby', 'With joy and blessings'],
    },
    quotes: [
      'A new baby teaches a room how softly wonder can arrive.',
      'Tiny hands hold the quietest power to make an entire world glow wider.',
      'Every lullaby sung tonight becomes a memory kept for a lifetime.',
      'Home grows larger the instant the smallest voice joins the chorus.',
    ],
    wishes: [
      [
        { title: 'Restful naps', body: 'Peaceful stretches of sleep for baby and parents alike.' },
        { title: 'Gentle wonder', body: 'Curiosity and bright laughter greeting every small discovery.' },
        { title: 'Steady village', body: 'Warm hands and kindness surrounding your doorstep.' },
      ],
      [
        { title: 'Soft mornings', body: 'Unrushed cuddles in the first light of the day.' },
        { title: 'Radiant health', body: 'Strength and flourishing growth across every milestone.' },
        { title: 'Endless love', body: 'A home that always feels safe, warm, and joyful.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With love to your family,', 'Celebrating with you,'],
      playful: ['Sending tiny sock energy,', 'Big hugs to all of you,'],
      poetic: ['Under gentle starlight,', 'With tender blessings,'],
      formal: ['With warmest congratulations,', 'Joyfully yours,'],
    },
  },
  graduation: {
    openings: [
      'You did it, {name}. Every late evening, quiet sacrifice, and determined step has led straight to this proud milestone.',
      'Take a genuine pause to soak this in, {name}—graduation is proof of what persistence, curiosity, and heart can build together.',
      'Standing on this threshold, {name}, you have earned every bit of applause and pride echoing around you today.',
      'Congratulations, {name}, on completing a demanding chapter with brilliance and unwavering poise.',
    ],
    middles: [
      'Degrees and diplomas mark the finish line on paper, yet the real triumph is the resilience, judgment, and character you strengthened along the way.',
      'You learned how to ask sharper questions, navigate uncertainty calmly, and keep showing up when the path felt uphill.',
      'Now the horizon opens wide before you—full of rooms eager for your perspective and challenges worthy of your ambition.',
      'Trust the foundation you have laid, stay generous to the people who walk beside you, and keep learning with the same courage.',
    ],
    endings: [
      'Wishing you bold adventures, meaningful work, and proud moments far beyond what you can picture today.',
      'Raise your eyes toward the bright horizon—this is only the opening chapter of something remarkable.',
      'Congratulations once more on a hard-won triumph. The very best is still ahead.',
      'Celebrate deeply tonight; you have more than earned every ray of light.',
    ],
    headlines: {
      heartfelt: ['So proud of you, {name}', 'You earned this moment', 'Next horizon awaits'],
      playful: ['Hat’s off to you, {name}', 'Officially unstoppable', 'Cue the applause'],
      poetic: ['Light rays and new roads', 'Stepping into dawn', 'Crowned by quiet effort'],
      formal: ['Congratulations, {name}', 'On your graduation', 'Honoring your triumph'],
    },
    quotes: [
      'Every bright horizon opens first to the person who kept walking when the climb grew steep.',
      'Achievement wears its finest coat when paired with curiosity and grace.',
      'Today closes a chapter of preparation and unlocks a lifetime of authorship.',
      'Let pride anchor you tonight, and wonder guide your steps tomorrow.',
    ],
    wishes: [
      [
        { title: 'Bold purpose', body: 'Work that excites your mind and honors your values.' },
        { title: 'Kind mentors', body: 'Generous voices encouraging every new leap.' },
        { title: 'Proud rest', body: 'Time to savor this victory before the next journey.' },
      ],
      [
        { title: 'Open horizons', body: 'Opportunities that match your talent and curiosity.' },
        { title: 'Steady confidence', body: 'Clarity whenever you stand at a crossroads.' },
        { title: 'Joyful balance', body: 'Success woven together with warmth and laughter.' },
      ],
    ],
    signOffs: {
      heartfelt: ['So endlessly proud of you,', 'With love and applause,'],
      playful: ['Go conquer the world,', 'Huge high five from,'],
      poetic: ['Toward sunlit horizons,', 'In golden pride,'],
      formal: ['With sincere congratulations,', 'Most warmly,'],
    },
  },
  thank_you: {
    openings: [
      'A quick note cannot possibly carry all the gratitude I feel, {name}, yet I could not let another day pass without saying thank you properly.',
      'Your generosity arrived at the exact moment it mattered most, {name}, and I wanted to pause and honor that kindness.',
      'It is rare to meet someone who gives their time and care so effortlessly, {name}. Thank you for making things brighter.',
      'Some gestures stay with you long after the moment ends—thank you sincerely, {name}, for everything you offered.',
    ],
    middles: [
      'What stood out most was not only what you did, but the quiet warmth and thoughtfulness behind every single detail.',
      'You lifted weight off my shoulders without ever asking for recognition, and that kind of grace deserves to be remembered clearly.',
      'Knowing people like you exist makes busy weeks softer and reminds me how much goodness moves quietly through ordinary days.',
      'Please know your effort made a tangible difference—it brought calm, encouragement, and a lasting smile.',
    ],
    endings: [
      'Thank you again from the bottom of my heart. May the warmth you shared return to you many times over.',
      'With genuine appreciation today and always—I am truly grateful for you.',
      'Whenever I can return even a fraction of this kindness, consider my hand raised first.',
      'Wishing you restful days and sunlit mornings ahead. Thank you so much.',
    ],
    headlines: {
      heartfelt: ['Thank you so much, {name}', 'With deep gratitude', 'You made all the difference'],
      playful: ['You’re the absolute best', 'Major thanks, {name}', 'Owe you a big one'],
      poetic: ['Sunlight left behind', 'In botanical gratitude', 'Kindness kept in bloom'],
      formal: ['With sincere thanks', 'In grateful appreciation', 'Thank you, {name}'],
    },
    quotes: [
      'Gratitude is simply kindness given a gentle second voice.',
      'Thoughtful generosity leaves quiet blooms long after the day has turned.',
      'A single steady gesture can reshape an entire season.',
      'Thankfulness is memory recognizing grace while it is still warm.',
    ],
    wishes: [
      [
        { title: 'Warm return', body: 'Every kindness you give finding its way smoothly back.' },
        { title: 'Quiet ease', body: 'Lighter schedules and peaceful, sunlit afternoons.' },
        { title: 'Rich joy', body: 'Good company and laughter greeting your week.' },
      ],
      [
        { title: 'Restful pause', body: 'Moments to breathe and enjoy how valued you are.' },
        { title: 'Bright health', body: 'Steady energy through all you care about.' },
        { title: 'Warm harvest', body: 'Abundance blooming where you planted care.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With deepest gratitude,', 'Warmly and thankfully,'],
      playful: ['A thousand thank-yous,', 'Endlessly appreciative,'],
      poetic: ['In lasting warmth,', 'With quiet gratitude,'],
      formal: ['With sincere appreciation,', 'Most gratefully,'],
    },
  },
  get_well: {
    openings: [
      'Sending you the softest thoughts and quietest warmth today, {name}. Healing asks for patience, and there is no rush at all.',
      'Hoping each morning feels a little gentler than the one before, {name}. You are being thought of warmly across every mile.',
      'May your room feel calm, sunlit, and unhurried while your strength returns, {name}.',
      'Holding space for your recovery today, {name}—sending quiet encouragement and care for restful days ahead.',
    ],
    middles: [
      'Give yourself full permission to slow down, set expectations aside, and let your body do its patient work without watching the clock.',
      'Even on tedious afternoons, small comforts matter—a warm cup of tea, soft light across the floor, a favorite story close at hand.',
      'You are surrounded by people quietly cheering for your comfort and ready to help with whatever lightens the week.',
      'One gentle step at a time is more than enough. Brighter energy and easier days are steadily making their way back to you.',
    ],
    endings: [
      'Wishing you deep rest, soothing mornings, and renewed strength at exactly the right pace.',
      'Take wonderful care of yourself, {name}—sending calm warmth until you are feeling bright again.',
      'May sunrise feel a little kinder each day until full vitality returns.',
      'With caring thoughts and gentle hopes for a smooth, steady recovery.',
    ],
    headlines: {
      heartfelt: ['Thinking of you, {name}', 'Sending gentle warmth', 'Rest easy today'],
      playful: ['Sending cozy vibes', 'Rest up, superstar', 'Take it slow, {name}'],
      poetic: ['Quiet mint and sunrise', 'Gentle days returning', 'Light across the window'],
      formal: ['Wishing you well', 'For a steady recovery', 'Warmest healing wishes'],
    },
    quotes: [
      'Healing moves like morning light—quietly, patiently, and surely across the room.',
      'Rest is not pausing your journey; it is how strength quietly gathers.',
      'Every gentle day is a small kindness offered to tomorrow.',
      'Even small blooms open cleanly when given warmth and time.',
    ],
    wishes: [
      [
        { title: 'Deep rest', body: 'Calm, restorative sleep and unhurried afternoons.' },
        { title: 'Gentle comfort', body: 'Warm tea, soft light, and peace within reach.' },
        { title: 'Steady strength', body: 'Vitality returning smoothly, one bright morning at a time.' },
      ],
      [
        { title: 'Quiet ease', body: 'Zero pressure while you focus simply on feeling better.' },
        { title: 'Soft sunlight', body: 'Warm moments lifting each afternoon.' },
        { title: 'Caring hands', body: 'Thoughtful support close by whenever helpful.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With caring thoughts,', 'Sending warm wishes,'],
      playful: ['Sending extra cozy hugs,', 'Rooting for your rest,'],
      poetic: ['Toward gentler mornings,', 'In quiet warmth,'],
      formal: ['With warmest wishes for recovery,', 'Most sincerely,'],
    },
  },
  festival: {
    openings: [
      'As the season glows with light and tradition, {name}, I wanted to send warm wishes straight to your doorway.',
      'Festivals remind us to pause, gather close, and honor what endures. Wishing you luminous joy this season, {name}.',
      'May this celebration fill every corner of your home with warmth, peace, and shared laughter, {name}.',
      'Across the sparkle of the season, {name}, here is a quiet note celebrating you and wishing your household abundance.',
    ],
    middles: [
      'The true beauty of these days lives in warm tables, old songs, glowing lamps, and the comforting grace of familiar faces.',
      'May every tradition you hold dear feel brighter this year, and may new memories settle effortlessly beside them.',
      'Let the lights remind you of hope that keeps returning, even after busy or demanding months.',
      'Take a quiet moment amidst the celebration to savor how deeply loved and valued you are.',
    ],
    endings: [
      'Wishing you peace, glowing health, and bright abundance throughout the year ahead.',
      'May warmth linger inside your home long after the final lantern or candle dims.',
      'Sending heartfelt seasonal greetings and bright joy to you and everyone gathered around your table.',
      'Here is to luminous nights, grateful hearts, and sunlit beginnings ahead.',
    ],
    headlines: {
      heartfelt: ['Season’s warmth, {name}', 'Luminous wishes', 'Joy across the season'],
      playful: ['Let the magic glow', 'Cheers to bright nights', 'Festive hugs, {name}'],
      poetic: ['Lanterns in the jewel sky', 'Quiet glow, warm table', 'Light returning home'],
      formal: ['Warmest seasonal wishes', 'Joyful festival greetings', 'With peace and light'],
    },
    quotes: [
      'Light multiplies effortlessly the instant one lamp greets another.',
      'A glowing table turns winter dusk or twilight into sanctuary.',
      'Tradition is simply warmth passed carefully from one season to the next.',
      'May joy linger softly in every room well past midnight.',
    ],
    wishes: [
      [
        { title: 'Warm gatherings', body: 'Joyful tables glowing with stories and familiar laughter.' },
        { title: 'Bright peace', body: 'Calm stillness resting gently across your home.' },
        { title: 'Kind abundance', body: 'Good health, hope, and blessings across the year ahead.' },
      ],
      [
        { title: 'Luminous nights', body: 'Wonder sparkling inside every shared tradition.' },
        { title: 'Deep gratitude', body: 'Moments to pause and cherish those held closest.' },
        { title: 'Fresh beginnings', body: 'Bright momentum carrying you into the next season.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With warm seasonal love,', 'Celebrating beside you,'],
      playful: ['Save me a festive treat,', 'Big festive cheers,'],
      poetic: ['Beneath glowing lanterns,', 'In light and peace,'],
      formal: ['With warmest greetings,', 'Respectfully and joyfully,'],
    },
  },
  custom: {
    openings: [
      'This note was crafted quietly just for you, {name}—a small pause in the rush of the week to remind you how deeply you matter.',
      'No grand calendar date is required to celebrate someone wonderful, {name}. Here is a moment held solely in your honor.',
      'Thought of you warmly today, {name}, and wanted to send something luminous and personal your way.',
      'Every so often it feels right to frame a feeling with care and gold light—this one is entirely for you, {name}.',
    ],
    middles: [
      'You bring a quiet grace and unmistakable warmth into the spaces you touch, making conversations richer and days feel lighter.',
      'Life moves quickly, yet pausing to appreciate good company, shared memories, and sincere connection keeps everything grounded.',
      'May you feel encouraged in whatever you are building next and gently supported through every busy hour.',
      'Thank you for being steadily, wonderfully yourself—it leaves a far brighter impression than you probably realize.',
    ],
    endings: [
      'Carry this warmth with you into the coming week, knowing you are appreciated more than words easily say.',
      'Wishing you clarity, calm joy, and unexpected moments of beauty around every corner.',
      'Here is to bright mornings, easy laughter, and every good thing waiting ahead.',
      'Sending my warmest regard and quiet applause today and always.',
    ],
    headlines: {
      heartfelt: ['Just for you, {name}', 'A quiet note of warmth', 'Thinking of you'],
      playful: ['Special delivery, {name}', 'Because you’re great', 'A little sparkle today'],
      poetic: ['Gold light on quiet paper', 'Framed for your evening', 'A pause in gentle grace'],
      formal: ['With sincere regard', 'For {name}', 'A personal note'],
    },
    quotes: [
      'Some notes are written simply to leave a room warmer than before.',
      'Attention offered sincerely is the quietest form of luxury.',
      'May good days meet you softly and linger unhurried.',
      'Wonder hides generously inside small, thoughtful pauses.',
    ],
    wishes: [
      [
        { title: 'Quiet ease', body: 'Lighter days with room to breathe and unwind.' },
        { title: 'Bright inspiration', body: 'Fresh sparks turning ideas into reality.' },
        { title: 'Warm company', body: 'Kind voices and honest laughter close by.' },
      ],
      [
        { title: 'Clear mornings', body: 'Calm energy greeting each new beginning.' },
        { title: 'Small delights', body: 'Unexpected joys tucked into ordinary hours.' },
        { title: 'Steady grace', body: 'Confidence walking softly with you.' },
      ],
    ],
    signOffs: {
      heartfelt: ['With warmth,', 'Always wishing you well,'],
      playful: ['Cheers to you,', 'Sending bright vibes,'],
      poetic: ['In quiet light,', 'With gentle regard,'],
      formal: ['With warmest regards,', 'Most sincerely,'],
    },
  },
};

const FESTIVAL_HEADLINES: Record<FestivalType, string[]> = {
  christmas: ['Merry Christmas, {name}', 'Warmest Christmas wishes', 'Peace & winter glow'],
  new_year: ['Happy New Year, {name}', 'To a luminous year ahead', 'Midnight champagne & grace'],
  diwali: ['Happy Diwali, {name}', 'May every lamp shine bright', 'Golden light & abundance'],
  eid: ['Eid Mubarak, {name}', 'Blessings and serene joy', 'Crescent light & peace'],
};

function pick<T>(arr: T[], seed: number): T {
  const idx = Math.abs(seed) % arr.length;
  return arr[idx];
}

function interpolate(text: string, recipientName: string): string {
  return text.replace(/\{name\}/g, recipientName.trim() || 'friend');
}

export interface ComposeInput {
  occasion: OccasionId;
  festivalType?: FestivalType;
  recipientName: string;
  senderName: string;
  memory?: string;
  relationship?: string;
  tone: ToneId;
  ageOrYears?: number;
  seed?: number;
}

export interface ComposedCopy {
  headline: string;
  letter: string;
  wishes: [WishItem, WishItem, WishItem];
  quote: string;
  signOff: string;
  source: 'library' | 'ai';
}

export function composeFromLibrary(input: ComposeInput): ComposedCopy {
  const lib = LIBRARIES[input.occasion] ?? LIBRARIES.custom;
  const seed = input.seed ?? Math.floor(Math.random() * 10000);
  const name = input.recipientName.trim() || 'dear friend';

  const opening = interpolate(pick(lib.openings, seed), name);
  const middle = interpolate(pick(lib.middles, seed + 3), name);
  const ending = interpolate(pick(lib.endings, seed + 7), name);

  const memoryClean = input.memory?.trim();
  const relClean = input.relationship?.trim();
  const milestone =
    typeof input.ageOrYears === 'number' && Number.isFinite(input.ageOrYears) && input.ageOrYears > 0
      ? Math.floor(input.ageOrYears)
      : undefined;

  const extraLines: string[] = [];
  if (milestone) {
    if (input.occasion === 'birthday') {
      extraLines.push(`Stepping into ${milestone} looks luminous on you—every year so far has built toward something richer.`);
    } else if (input.occasion === 'anniversary' || input.occasion === 'love' || input.occasion === 'friendship') {
      extraLines.push(`Marking ${milestone} wonderful ${milestone === 1 ? 'year' : 'years'} together makes this moment even sweeter to honor.`);
    } else if (input.occasion === 'graduation') {
      extraLines.push(`Class of ${milestone} will always carry the mark of your dedication.`);
    } else if (input.occasion === 'memorial') {
      extraLines.push(`We hold ${milestone} cherished ${milestone === 1 ? 'year' : 'years'} in grateful remembrance.`);
    }
  }

  if (memoryClean) {
    const cleanSentence = /[.!?]$/.test(memoryClean) ? memoryClean : `${memoryClean}.`;
    extraLines.push(
      input.occasion === 'memorial'
        ? `One memory that stays especially close: ${cleanSentence}`
        : `I still smile whenever I think about this: ${cleanSentence}`
    );
  } else if (relClean && input.occasion !== 'memorial') {
    extraLines.push(`Having you in my life as my ${relClean.toLowerCase()} is a gift I never take lightly.`);
  }

  const paragraphs = [opening, middle, ...extraLines, ending];
  const letter = paragraphs.join('\n\n');

  const headlinePool =
    input.occasion === 'festival' && input.festivalType
      ? FESTIVAL_HEADLINES[input.festivalType]
      : lib.headlines[input.tone] ?? lib.headlines.heartfelt;

  const headline = interpolate(pick(headlinePool, seed + 1), name);
  const quote = pick(lib.quotes, seed + 5);
  const wishes = pick(lib.wishes, seed + 2);
  const baseSignOff = pick(lib.signOffs[input.tone] ?? lib.signOffs.heartfelt, seed + 4);
  const signOff = `${baseSignOff} ${input.senderName.trim() || 'Someone who cares'}`;

  return {
    headline,
    letter,
    wishes,
    quote,
    signOff,
    source: 'library',
  };
}
