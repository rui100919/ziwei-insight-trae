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
    eyebrow: 'Method',
    title: 'How to read a Zi Wei Dou Shu chart, step by step',
    metaTitle: 'How to read a Zi Wei Dou Shu chart, step by step',
    description:
      'A practical order for reading a Zi Wei Dou Shu chart: start with the self palace, check the opposite palace, locate the annual transformations, and translate each finding into something you can act on this month.',
    readMinutes: 5,
    lead: [
      'A chart contains more statements than anyone can use at once. The skill is not reading everything; it is choosing an order.',
      'This is the order this site uses, and it is deliberately short: three passes, then stop.',
    ],
    sections: [
      {
        heading: 'Pass one: the self palace',
        paragraphs: [
          'Read the core self palace and its opposite together. Ask two questions: how does this person decide, and where do they get stuck?',
          'Write the answers as behaviour, not adjectives. “Prefers to open new routes and loses interest once a route is established” is usable. “Creative” is not.',
        ],
      },
      {
        heading: 'Pass two: work, money, partnership',
        paragraphs: [
          'Read three palaces in this order: career, money, partnership. For each, name the strength and the cost that comes with it. Every pattern that is an advantage somewhere is a liability somewhere else, and a reading that only lists advantages is advertising.',
          'Check the opposite palace for each. If career reads strong and home reads unstable, that pairing is the actual finding, not two separate statements.',
        ],
      },
      {
        heading: 'Pass three: the annual layer',
        paragraphs: [
          'Only now look at the current year’s four transformations. Locate each in a palace and ask what it would mean in practice this month.',
          'Keep this pass short. Two or three observations are enough. The annual layer is a lens on timing, not a second chart.',
        ],
      },
      {
        heading: 'What to ignore',
        paragraphs: [
          'Ignore any claim that cannot be traced to a star in a palace. Ignore dates for events. Ignore statements about other people’s behaviour, which the chart does not contain.',
          'And ignore the impulse to read all twelve palaces. A reading that covers everything says nothing, because nothing has priority.',
        ],
      },
    ],
    faq: [
      {
        question: 'How long does it take to read a chart properly?',
        answer:
          'A focused reading of the self, career, money and partnership palaces, plus the current year, takes about ten minutes once the chart is calculated. The long part is learning what each star does in each room.',
      },
      {
        question: 'Do I need to memorise all fourteen main stars?',
        answer:
          'Not at first. Start with four or five that appear in your own chart, learn how they behave in two or three palaces, and expand from there.',
      },
      {
        question: 'Where should a beginner start?',
        answer:
          'With the chart calculation itself. If the input is wrong — especially the birth time — every later reading is built on a shifted grid, and no amount of interpretation fixes that.',
      },
    ],
    related: ['twelve-palaces', 'four-transformations'],
  },
];