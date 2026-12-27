import type { EnArticle } from './types';

/** 第一批英文长尾页：十二宫、四化、读盘方法。 */
export const CORE_ARTICLES: EnArticle[] = [
  {
    slug: 'twelve-palaces',
    name: 'The twelve palaces',
    eyebrow: 'Structure',
    title: 'The twelve palaces of a Zi Wei Dou Shu chart',
    metaTitle: 'The twelve palaces of a Zi Wei Dou Shu chart',
    description:
      'The twelve palaces are the rooms of a Zi Wei Dou Shu chart: self, siblings, partnership, children, money, health, travel, friends, career, property, inner life and parents. What each one covers, and how to read a star inside it.',
    readMinutes: 6,
    lead: [
      'A Zi Wei Dou Shu chart is a grid of twelve rooms. Each room — a palace — covers one domain of life, and the stars placed in that room describe how that domain tends to work for you.',
      'The palaces are the part most beginners skip, and it is the part that prevents most misreadings. A star is not a personality; a star in a palace is.',
    ],
    sections: [
      {
        heading: 'Why the palace matters more than the star',
        paragraphs: [
          'Take a decisive, forceful star. In the career palace it describes someone who takes responsibility and pushes projects through. In the health palace the same star describes how energy gets spent — fast, and often past the point of recovery. In the partnership palace it describes a tendency to take the lead in close relationships, which some partners experience as care and others as control.',
          'Nothing about the star changed. The room changed. This is why one-line readings — “this star means you are stubborn” — are almost always wrong, and why a chart has to be read palace by palace.',
        ],
      },
      {
        heading: 'The twelve rooms',
        paragraphs: [
          'The core self palace describes how you decide, what you protect, and where you get stuck. It is the room most readings start from, because it colours everything else.',
          'Siblings and peers cover close equals — friends, colleagues, brothers and sisters. Partnership covers a primary relationship, business or personal. Children and creative work cover output: what you make, and how you relate to it.',
          'Money covers how resources arrive and leave. Health covers energy and habits rather than diagnoses. Travel covers movement, change of scene, and how you function away from home.',
          'Friends and subordinates cover networks and people who work for you. Career covers role, method and reputation. Property and home cover the physical base you operate from. Inner life covers what you carry privately. Parents and authority cover seniors, institutions, and how you relate to being directed.',
        ],
      },
      {
        heading: 'Opposite palaces are read together',
        paragraphs: [
          'Each palace sits opposite another, and a reading usually looks at both at once. The pairing is why two people with the same star can behave differently: the opposite room supplies the counterweight.',
          'In practice this means a statement about one palace should almost always be qualified by its opposite. A strong career palace with an unstable home palace reads very differently from a strong career palace with a settled one.',
        ],
      },
      {
        heading: 'How to use this when reading your own chart',
        paragraphs: [
          'Start with self, then career, then money — in that order. Ask of each: which stars are here, and what do they suggest about how this area tends to go wrong? A useful reading names the failure mode, not just the strength.',
          'Then check the opposite palace for the counterweight, and stop there. Reading all twelve rooms at once produces a wall of statements with no priority, which is exactly the kind of reading this site tries to avoid.',
        ],
      },
    ],
    faq: [
      {
        question: 'Are the twelve palaces fixed or do they move?',
        answer:
          'The layout of the palaces is fixed relative to your birth chart: they are determined at calculation time and do not shift afterwards. What changes each year is the annual layer placed on top, not the rooms themselves.',
      },
      {
        question: 'Which palace is the most important?',
        answer:
          'The core self palace is where most readings start, because it describes how you decide. But importance depends on the question: for a work decision, the career and money palaces matter more than the self palace alone.',
      },
      {
        question: 'Can a palace be empty?',
        answer:
          'Yes. An empty palace is not a missing area of life; it means the reading for that domain borrows from the opposite palace and from the annual layer. Empty rooms are common and are not a bad sign.',
      },
    ],
    related: ['four-transformations', 'how-to-read-a-zi-wei-chart'],
  },
  {
    slug: 'four-transformations',
    name: 'The four transformations',
    eyebrow: 'Timing',
    title: 'Si Hua: the four transformations in Zi Wei Dou Shu',
    metaTitle: 'Si Hua explained: Lu, Quan, Ke and Ji',
    description:
      'Si Hua, the four transformations, is how Zi Wei Dou Shu reads timing. Each year assigns four stars to wealth, authority, reputation and friction. What each transformation actually means, and the common exaggerations to ignore.',
    readMinutes: 6,
    lead: [
      'Your birth chart is fixed. The annual layer is not. Si Hua — the four transformations — is the mechanism that changes year to year, and it is where most popular content overshoots.',
      'A transformation says where attention and pressure concentrate in a given period. It does not announce an event.',
    ],
    sections: [
      {
        heading: 'Four transformations, one per year',
        paragraphs: [
          'Every year carries one of ten heavenly stems. Each stem assigns four transformations to four specific stars: one turns toward Lu (wealth, ease, accumulation), one toward Quan (authority, initiative), one toward Ke (reputation, clarity, method), and one toward Ji (friction, ambiguity, blockage).',
          'The same star can receive different transformations in different years, which is why a domain that felt easy two years ago can suddenly require attention without anything about you changing.',
        ],
      },
      {
        heading: 'What Lu really means',
        paragraphs: [
          'Lu is the transformation most often mistranslated as “money will come”. A more accurate reading: effort placed along that star’s line meets the least resistance, and tends to accumulate rather than disperse.',
          'If the Lu falls on a star associated with steady service, the practical advice is to deepen existing work rather than open a new front. If it falls on a star associated with movement, accumulation may come from changing position rather than staying put.',
        ],
      },
      {
        heading: 'Quan, Ke and Ji',
        paragraphs: [
          'Quan adds initiative and authority to a star: the domain it touches becomes something you can take charge of, provided you actually act. Quan is not automatic; it rewards people who set the order of operations.',
          'Ke adds clarity and reputational weight. It favours writing things down, explaining method, and being recognised for how you work rather than how much you do.',
          'Ji is the one people fear, and the fear is misplaced. Ji concentrates ambiguity: a domain where words get misread, terms stay vague, or small details carry disproportionate weight. It describes where attention is required, not what will go wrong.',
        ],
      },
      {
        heading: 'Reading the annual layer correctly',
        paragraphs: [
          'First separate the layers. The birth chart says what conditions you carry; the annual layer says what this year emphasises. Mixing the two produces the familiar confusion where a difficult year gets mistaken for a difficult life.',
          'Second, locate the transformation in a palace. A Ji in the career palace is a different instruction from a Ji in the partnership palace, even though both are described as friction.',
          'Third, translate into an action. A useful annual reading ends with two or three specific things to do or avoid this month, and nothing to be afraid of.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is Ji (the “bad” transformation) something to worry about?',
        answer:
          'No. Ji marks where ambiguity concentrates — unclear terms, misread messages, small details that carry weight. It is a signal about attention, not a forecast of harm.',
      },
      {
        question: 'Why does the same year feel different for two people?',
        answer:
          'Because the annual transformations land in different palaces. The year supplies the same four emphases, but where they land depends on each person’s chart.',
      },
      {
        question: 'Can I change the effect of a transformation?',
        answer:
          'You cannot change where it lands, but behaviour changes what it costs. Ji in a contract-related palace is expensive for someone who works verbally and cheap for someone who writes everything down.',
      },
    ],
    related: ['twelve-palaces', '2027-zi-wei-forecast'],
  },
  {
    slug: 'how-to-read-a-zi-wei-chart',
    name: 'How to read a chart',
    eyebrow: 'First chart · Worked example',
    title: 'How to read a Zi Wei Dou Shu chart, step by step',
    metaTitle: 'How to Read a Zi Wei Dou Shu Chart',
    description:
      'Follow a fictional twelve-palace chart, find the Life Palace (Ming Gong), confirm Ju Men and read one star in plain English. Free screenshot tool.',
    readMinutes: 4,
    lead: [
      'Already have a Zi Wei Dou Shu (Purple Star Astrology) chart? Start with the Life Palace, not with every star at once. It may be labelled Life, Core Self, Ming Gong, 命宫 or 命宮.',
      'Follow this fictional example from the chart grid to one readable passage. Then try the same steps in our free screenshot reader, without entering birth details again.',
    ],
    sections: [
      {
        heading: '1. Find the Life Palace',
        paragraphs: [
          'The chart has twelve boxes, each representing a different topic. In this simplified example the Life box is highlighted in gold. It shows Ju Men (巨门 / 巨門). On your own chart, the Life box may be in a different position, so find the label rather than copying a corner.',
          'Start with the palace name, then identify a major star in that exact box. Do not use the star from a neighbouring palace, and do not confuse a palace label with a star name.',
        ],
      },
      {
        heading: '2. Try the free screenshot reader',
        paragraphs: [
          'Open the screenshot reader and choose English under “Screenshot text”. For a practice run, click “Load the fictional sample”. If you are using your own full chart, choose the image and click “Select the Life box”, then tap opposite corners of that box. Keep both its label and star names visible.',
          'Click “Read the image”. The on-device reader attempts to recognise a supported star. Check the suggestion against the actual image before proceeding. If the text is unclear, or two stars are present, use “Confirmed major star in Life” to choose one that is visible in that box.',
        ],
      },
      {
        heading: '3. Confirm Ju Men and read one placement',
        paragraphs: [
          'The sample contains Ju Men. Select Ju Men and click “Explain this placement”. You will see Life Palace · Ju Men and a short reflection: imagine being given an unclear task. Asking questions before agreeing may reveal missing assumptions; it may also slow a quick decision.',
          'This is a possible interpretation of one traditional symbol, not a claim about the reader. Ask whether the trade-off fits a real situation; if it does not, leave it there. A single placement cannot establish a personality or a future event.',
        ],
      },
      {
        heading: '4. Decide what to read next',
        paragraphs: [
          'For a work question, look for Career; for a relationship question, look for Partner. Keep each palace and its stars together. The free screenshot reader currently explains one confirmed major star in the Life Palace, not every box or the complete chart.',
          'If you want the twelve palaces placed from your birth details, use the free chart calculator instead. If the birth hour is uncertain, compare candidate hours before generating a personal chart. Do not default to noon.',
        ],
      },
    ],
    faq: [
      {
        question: 'Are Life Palace, Ming Gong and Core Self the same thing?',
        answer:
          'Yes. The English chart grid labels this palace Life; the reading calls it Core Self. Other charts may use Life Palace, Ming Gong, 命宫 or 命宮.',
      },
      {
        question: 'Do I need to make another chart to interpret a screenshot?',
        answer:
          'No. You can choose a PNG, JPG or WebP image up to 10 MB and confirm the major star in the Life box. The tool supports English pinyin, simplified Chinese and traditional Chinese; it does not recalculate the whole chart.',
      },
      {
        question: 'What if my birth time is missing?',
        answer:
          'Use the fictional example to learn the layout or compare twelve candidate clock times in the free calculator. A candidate chart is a possibility, not a verified birth time. We do not generate a personal reading while the hour remains unknown.',
      },
      {
        question: 'What if there is no major star in my Life Palace?',
        answer:
          'An empty box is not a bad sign or a missing life area. Traditional readings may look to the opposite palace. Do not guess a star or choose one from a different box just to obtain an explanation.',
      },
    ],
    related: ['twelve-palaces', 'four-transformations', 'unknown-birth-time'],
  },
];
