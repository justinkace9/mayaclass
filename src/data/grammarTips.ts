export interface GrammarTipSection {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  rules: Array<{
    label: string;
    mayan: string;
    pronunciation: string;
    english: string;
    tip: string;
  }>;
}

export const GRAMMAR_TIPS: GrammarTipSection[] = [
  {
    id: 'apostrophes',
    title: 'Apostrophes & Ejectives',
    subtitle: 'Why that tiny mark changes the entire meaning',
    summary:
      "In Mayan languages, the apostrophe (') is NOT punctuation—it is a real consonant! Between vowels it marks a glottal stop (the tiny catch in the middle of “uh-oh”). After k, t, p, ch, ts, or q it creates a crisp ejective pop.",
    rules: [
      {
        label: 'Glottal stop between vowels',
        mayan: "ba'ax vs. k'iin",
        pronunciation: 'bah-ahsh / k!een',
        english: 'what / sun, day',
        tip: 'Pause briefly in the throat right where the apostrophe sits.',
      },
      {
        label: 'Plain vs. Ejective',
        mayan: "ka' vs. k'a'",
        pronunciation: 'kah vs. k!ah',
        english: 'two / bitter',
        tip: 'Hold breath briefly behind your tongue, then release a crisp “pop” with no puff of air.',
      },
      {
        label: 'Always “sh” for x',
        mayan: 'xíimbal · ixim · bix',
        pronunciation: 'SHEE-mbahl · ee-SHEEM · beesh',
        english: 'walk · corn · how',
        tip: 'In every modern Mayan alphabet, x sounds like English “sh”—never “ks”.',
      },
    ],
  },
  {
    id: 'tense-aspect',
    title: 'Past, Present & Future',
    subtitle: 'Aspect markers sit right before the person prefix',
    summary:
      'Instead of changing the verb ending for tense like English (“walk / walked / will walk”), Yucatec Maya places a short aspect marker before the pronoun + verb.',
    rules: [
      {
        label: 'Present (Ongoing)',
        mayan: 'Táan in janal',
        pronunciation: 'tahn een hah-NAHL',
        english: 'I am eating',
        tip: 'Táan marks something happening right now.',
      },
      {
        label: 'Habitual (Every day)',
        mayan: 'Kin janal',
        pronunciation: 'keen hah-NAHL',
        english: 'I eat (habitually)',
        tip: 'K- (k + in = kin) describes routines and general truths.',
      },
      {
        label: 'Past (Completed)',
        mayan: 'Ts’o’ok in janal / Janen',
        pronunciation: 'ts!oh-ohk een hah-NAHL',
        english: 'I already ate / I ate',
        tip: 'Ts’o’ok signals completion (“finished / already”). Intransitive past takes -en.',
      },
      {
        label: 'Future (Going to)',
        mayan: 'Yaan in janal / Bíin janaken',
        pronunciation: 'yahn een hah-NAHL',
        english: 'I will eat / I am going to eat',
        tip: 'Yaan in… is the everyday future; bíin is literary/formal future.',
      },
    ],
  },
  {
    id: 'questions',
    title: 'Asking Questions',
    subtitle: 'Essential question words and the yes/no particle wa',
    summary:
      'Question words always sit at the very front of the sentence. For yes/no questions, simply place the short word “wa” right after the word you are questioning.',
    rules: [
      {
        label: 'How?',
        mayan: 'Bix a beel?',
        pronunciation: 'beesh ah BAYL',
        english: 'How are you?',
        tip: 'Literally “how your road?”.',
      },
      {
        label: 'What?',
        mayan: "Ba'ax a k'áat?",
        pronunciation: 'bah-ahsh ah k!aht',
        english: 'What do you want?',
        tip: 'Used for things, actions, and ideas.',
      },
      {
        label: 'Where?',
        mayan: "Tu'ux ka bin?",
        pronunciation: 'too-oosh kah been',
        english: 'Where are you going?',
        tip: 'Keep the crisp glottal catch inside tu’ux.',
      },
      {
        label: 'Who?',
        mayan: "Máax lelo'?",
        pronunciation: 'mahsh leh-loh',
        english: 'Who is that?',
        tip: 'High tone on máax.',
      },
      {
        label: 'Why?',
        mayan: "Ba'axten?",
        pronunciation: 'bah-ahsh-TEHN',
        english: 'Why?',
        tip: 'Combines ba’ax (what) + ten (reason/because).',
      },
      {
        label: 'Yes / No Questions',
        mayan: "Ma'alob wa?",
        pronunciation: 'mah-ah-LOHB wah',
        english: 'Is it good?',
        tip: 'Add wa after a word to turn a statement into a question.',
      },
    ],
  },
  {
    id: 'gender-classifiers',
    title: 'Gender, Respect & Classifiers',
    subtitle: 'No grammatical gender on nouns, plus warm markers',
    summary:
      'Mayan languages do NOT force masculine/feminine gender onto tables or books like Spanish does! Instead, prefixes show personal respect, natural sex when needed, and shape classifiers when counting.',
    rules: [
      {
        label: 'Respectful title (Mr. / Ms.)',
        mayan: "J- / X- (J-Pèedro / X-Màaria)",
        pronunciation: 'h-PEH-droh / sh-MAH-ree-ah',
        english: 'familiar male / female marker',
        tip: 'Traditional Yucatec uses j- (soft h) and x- (sh) before first names or certain animals/plants.',
      },
      {
        label: 'Gender-neutral pronouns',
        mayan: 'Leti’ (he / she / they)',
        pronunciation: 'leh-TEE',
        english: 'he, she, or it',
        tip: 'One single pronoun covers all people—no he vs. she split!',
      },
      {
        label: 'Counting classifier (-p’éel)',
        mayan: "junp'éel naj",
        pronunciation: 'hoon-p!ayl nahzh',
        english: 'one house (inanimate)',
        tip: 'Attach -p’éel for things/objects and -túul for people/animals.',
      },
      {
        label: 'Counting living beings (-túul)',
        mayan: "ka'atúul peek'",
        pronunciation: 'kah-ah-TOOL payk!',
        english: 'two dogs (animate)',
        tip: 'Using -túul vs. -p’éel makes your Mayan sound instantly natural.',
      },
    ],
  },
];
