// Models and datasets published OUTSIDE the sapinsapin org that the directory
// tracks. Editorial: add an entry here by hand, after reading the repo's card.
//
// `id` is the full Hub id. scripts/sync-catalog.mjs looks each one up on every
// run and writes downloads, dates, licence and languages to hubSnapshot.js, so
// those fields never need editing here. `seen` is what the public API said on
// the day the entry was added; it is shown until the first sync replaces it.
//
// Listing is not endorsement, and `note` is for facts the card itself states.
export const externalEntries = [
  {
    kind: 'model',
    id: 'jaemark/pinoy-whisper-turbo',
    title: 'Pinoy Whisper Turbo',
    note: 'One Whisper Turbo model for nine Philippine languages and English, fine-tuned on the Philippine Languages Database. Built independently of SapinSapin AI.',
    seen: {
      on: '2026-12-31', task: 'Speech recognition', downloads: 22, likes: 2,
      created: '2026-12-28', updated: '2026-12-28', license: null, gated: false,
      base: 'openai/whisper-large-v3-turbo', data: null,
      languages: ['bik', 'ceb', 'hil', 'ilo', 'pam', 'pag', 'tsg', 'war', 'fil', 'en'],
    },
  },
]
