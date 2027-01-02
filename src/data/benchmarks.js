// Word and character error rates, copied from each model's own card. Editorial,
// like catalog.js: the Hub API does not carry these in a usable form.
//
// Two rules. Never compute or estimate a figure that a card does not state, and
// never present rows from different test sets as a ranking: every set below says
// what it was measured on, and the page prints that next to the numbers.
export const benchmarkSets = [
  {
    id: 'sapinsapin-large-v3',
    label: 'SapinSapin Whisper large-v3',
    detail: 'One model per language',
    checked: '2027-01-02',
    test: 'the Philippine Languages Database, our own held-out split. No test speaker or sentence appears in training.',
    scoring: 'Lowercased, with punctuation and stress accents removed.',
    results: [
      { lang: 'bcl', model: 'sapinsapin/whisper-large-v3-pld-bcl-norm', wer: 15.24, cer: 4.56 },
      { lang: 'ceb', model: 'sapinsapin/whisper-large-v3-pld-ceb-norm', wer: 19.48, cer: 8.76 },
      { lang: 'hil', model: 'sapinsapin/whisper-large-v3-pld-hil-norm', wer: 18.68, cer: 9.28 },
      { lang: 'ilo', model: 'sapinsapin/whisper-large-v3-pld-ilo-norm', wer: 20.57, cer: 5.75 },
      { lang: 'pam', model: 'sapinsapin/whisper-large-v3-pld-pam-norm', wer: 19.80, cer: 5.08 },
      { lang: 'pag', model: 'sapinsapin/whisper-large-v3-pld-pag-norm', wer: 30.70, cer: 16.03 },
      { lang: 'tsg', model: 'sapinsapin/whisper-large-v3-pld-tsg-norm', wer: 20.99, cer: 6.60 },
      { lang: 'war', model: 'sapinsapin/whisper-large-v3-pld-war-norm', wer: 20.96, cer: 7.83 },
      { lang: 'fil', model: 'sapinsapin/whisper-large-v3-pld-fil-norm', wer: 12.24, cer: 4.95 },
    ],
  },
  {
    id: 'pinoy-whisper-turbo',
    label: 'Pinoy Whisper Turbo',
    detail: 'One model for all ten languages',
    checked: '2027-01-02',
    test: 'the Philippine Languages Database, the author’s own held-out split: 1,457 recordings, 100 speakers. Pangasinan, Tausug and English have three test speakers each.',
    scoring: 'Lowercased, with most punctuation removed. Accents and hyphens are kept, which is stricter.',
    results: [
      { lang: 'bcl', model: 'jaemark/pinoy-whisper-turbo', wer: 19.04, cer: 4.52 },
      { lang: 'ceb', model: 'jaemark/pinoy-whisper-turbo', wer: 33.63, cer: 9.25 },
      { lang: 'hil', model: 'jaemark/pinoy-whisper-turbo', wer: 14.01, cer: 3.06 },
      { lang: 'ilo', model: 'jaemark/pinoy-whisper-turbo', wer: 23.33, cer: 4.98 },
      { lang: 'pam', model: 'jaemark/pinoy-whisper-turbo', wer: 27.51, cer: 6.96 },
      { lang: 'pag', model: 'jaemark/pinoy-whisper-turbo', wer: 32.12, cer: 9.51 },
      { lang: 'tsg', model: 'jaemark/pinoy-whisper-turbo', wer: 31.80, cer: 6.26 },
      { lang: 'war', model: 'jaemark/pinoy-whisper-turbo', wer: 19.70, cer: 5.28 },
      { lang: 'fil', model: 'jaemark/pinoy-whisper-turbo', wer: 8.63, cer: 2.50 },
      { lang: 'eng', model: 'jaemark/pinoy-whisper-turbo', wer: 4.91, cer: 2.16 },
    ],
  },
]
