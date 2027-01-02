// The `language` field of each card's front matter, as the public Hub API
// returned it on 2 January 2027. Only a stand-in: the sync now records this
// field itself (`languages` in hubSnapshot.js) and the synced value always
// wins. Delete this file once a snapshot carrying `languages` is on main.
//
// Repos missing here stated no language on that date. They are shown as "not
// stated", never guessed from the repo name.
const each = (names, languages) => Object.fromEntries(names.map((name) => [name, languages]))

export const modelLanguageSeed = {
  ...each(['llama31-8b-balitanlp-cpt', 'llama31-8b-balitanlp-IT', 'speecht5_tts-fsc', 'whisper-small-fsc'], ['tl']),
  'whisper-small-fsc-pld-fil': ['fil'],
  'gpt-oss-20b-balitanlp-cpt-bf16': ['tl', 'en'],
  'speecht5_vc-pld': ['multilingual'],
  ...Object.fromEntries(['bcl', 'ceb', 'eng', 'fil', 'hil', 'ilo', 'pag', 'pam', 'tsg', 'war'].map((c) => [`whisper-small-pld-${c}`, [c]])),
  ...Object.fromEntries(['bcl', 'ceb', 'eng', 'fil', 'hil', 'ilo', 'pam', 'tsg', 'war'].map((c) => [`orpheus-3b-0.1-pretrained-char-pld-${c}`, [c]])),
  ...Object.fromEntries(['bcl', 'ceb', 'fil', 'hil', 'ilo', 'pag', 'pam', 'tsg', 'war'].map((c) => [`whisper-large-v3-pld-${c}-norm`, [c]])),
  ...Object.fromEntries(['ceb', 'ilo', 'pam'].map((c) => [`whisper-large-v3-pld-${c}-norm-draft`, [c]])),
  ...each(['whisper-large-v3-pld-ceb', 'omniASR_W2V_1B_SSL-ctc-char-pld_ceb', 'omniASR_W2V_1B_SSL-ctc-char-pld_ceb-norm', 'omniASR_W2V_7B_SSL-ctc-char-pld_ceb'], ['ceb']),
  ...each(['whisper-large-v3-pld-pam', 'omniASR_W2V_1B_SSL-ctc-char-pld_pam', 'omniASR_W2V_1B_SSL-ctc-char-pld_pam-norm'], ['pam']),
  'halo-lid': ['tl', 'ceb', 'hil', 'ilo', 'bcl', 'war', 'pam', 'pag', 'tsg', 'en'],
  wikalid: ['tl', 'ceb', 'hil', 'war', 'ilo', 'bcl', 'pam', 'pag', 'cbk', 'krj', 'tsg', 'en', 'es', 'id', 'ms', 'multilingual'],
  'kuya-j-gemma4-e2b': ['en', 'tl', 'ceb', 'ilo', 'hil', 'war', 'pam', 'bcl'],
  'spn-ja-whisper-large-v3': ['ja'],
}

export const datasetLanguageSeed = {
  'halo-tgl': ['tl'],
  'halo-hil': ['hil'],
  BantayWika: ['fil', 'ceb', 'ilo'],
  filipinospeechcorpus: ['fil', 'tl'],
  'kumu-livestream-segmented': ['tl', 'fil', 'en'],
  'kumu-livestream-raw': ['tl', 'fil', 'en'],
  pld: ['bcl', 'ceb', 'eng', 'fil', 'hil', 'ilo', 'pag', 'pam', 'tsg', 'war'],
  chika: ['fil', 'tgl', 'hil', 'eng', 'ceb', 'bik', 'ilo'],
  'kuya-j-distill': ['ceb', 'hil', 'war', 'ilo', 'pam', 'bcl', 'fil', 'en'],
}
