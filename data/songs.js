// Public-domain songs with recorder fingerings (DRAFT: Tali picks and approves the songs).
//
// Only melodies that are in the public domain. Every note here is a natural note in the
// low octave (C to A), fingerings come from data/fingerings.js (the reviewed chart).
// `phrases` are written as note names on a soprano/tenor recorder, one array per phrase.
// Rhythm is deliberately not written out: the page tells players to learn it by ear or
// from sheet music, because a wrong rhythm would be worse than none.

export const songs = [
  {
    slug: 'ode-to-joy',
    title: 'Ode to Joy',
    composer: 'Ludwig van Beethoven',
    composerNote: 'from the finale of his Symphony No. 9 (1824)',
    level: 'Beginner',
    blurb:
      'One of the best-known melodies in classical music, and a classic first recorder tune: it moves mostly by step and uses only five notes.',
    phrases: [
      ['E', 'E', 'F', 'G', 'G', 'F', 'E', 'D', 'C', 'C', 'D', 'E', 'E', 'D', 'D'],
      ['E', 'E', 'F', 'G', 'G', 'F', 'E', 'D', 'C', 'C', 'D', 'E', 'D', 'C', 'C'],
      ['D', 'D', 'E', 'C', 'D', 'E', 'F', 'E', 'C', 'D', 'E', 'F', 'E', 'D', 'C', 'D', 'G'],
      ['E', 'E', 'F', 'G', 'G', 'F', 'E', 'D', 'C', 'C', 'D', 'E', 'D', 'C', 'C'],
    ],
    tips: [
      'Lines 1, 2 and 4 are almost the same. Only the last three notes of line 2 and line 4 differ from line 1 (D C C instead of E D D).',
      'The last note of line 3 is the one adaptation. In the original melody it lies below the lowest note of a soprano recorder, so recorder versions play it an octave higher. The leap up from D to that G is the trickiest moment: practise just those two notes slowly.',
    ],
  },
  {
    slug: 'twinkle-twinkle-little-star',
    title: 'Twinkle, Twinkle, Little Star',
    composer: null,
    composerNote: 'a French folk melody from the 1700s',
    level: 'Beginner',
    blurb:
      'A familiar tune built from repeated notes and a leap up to the fifth and back down by step. It is a good way to practise changing between neighbouring notes cleanly.',
    phrases: [
      ['C', 'C', 'G', 'G', 'A', 'A', 'G'],
      ['F', 'F', 'E', 'E', 'D', 'D', 'C'],
      ['G', 'G', 'F', 'F', 'E', 'E', 'D'],
      ['G', 'G', 'F', 'F', 'E', 'E', 'D'],
      ['C', 'C', 'G', 'G', 'A', 'A', 'G'],
      ['F', 'F', 'E', 'E', 'D', 'D', 'C'],
    ],
    tips: [
      'Lines 1 and 5 are identical, as are lines 2 and 6, and lines 3 and 4, so there are only three different lines to learn.',
      'Most notes come in pairs, and each line ends on a single note. Listen for a clean separation between the repeats rather than one long note.',
    ],
  },
  {
    slug: 'mary-had-a-little-lamb',
    title: 'Mary Had a Little Lamb',
    composer: null,
    composerNote: 'a traditional American tune from the 1830s',
    level: 'Beginner',
    blurb:
      'Often the very first song a recorder player learns: it uses just four notes (C, D, E and G) and repeats a lot.',
    phrases: [
      ['E', 'D', 'C', 'D', 'E', 'E', 'E'],
      ['D', 'D', 'D'],
      ['E', 'G', 'G'],
      ['E', 'D', 'C', 'D', 'E', 'E', 'E', 'E'],
      ['D', 'D', 'E', 'D', 'C'],
    ],
    tips: [
      'The only jumps in the tune are from E up to G in line 3 (E G G) and from that G back down to E at the start of line 4. Everything else repeats a note or moves by step, so that is the part to practise.',
    ],
  },
];

export const getSong = (slug) => songs.find((s) => s.slug === slug) || null;

export const distinctNotes = (song) => {
  const order = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  return order.filter((n) => song.phrases.some((p) => p.includes(n)));
};
