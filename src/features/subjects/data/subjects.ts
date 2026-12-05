import type { Subject, SubjectCategory } from '@/features/subjects/types/subject';

export const SUBJECT_CATEGORIES: readonly SubjectCategory[] = [
  'STEM',
  'Humanities',
  'Social Sciences',
];

/**
 * Illustrative initial subject and topic catalogue for flexible discovery.
 * These entries are starter examples, not claims of official curriculum coverage.
 */
export const SUBJECT_CATALOGUE: readonly Subject[] = [
  {
    id: 'mathematics',
    name: 'Mathematics',
    description:
      'Build quantitative reasoning across algebra, functions, calculus, and probability.',
    category: 'STEM',
    icon: 'calculator',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'algebra-equations',
        name: 'Algebra & Equations',
        summary: 'Linear and quadratic equations, inequalities, and symbolic manipulation.',
      },
      {
        id: 'functions-graphs',
        name: 'Functions & Graphs',
        summary: 'Domain, range, transformations, and interpreting function behaviour.',
      },
      {
        id: 'calculus-foundations',
        name: 'Calculus Foundations',
        summary: 'Limits, rates of change, derivatives, and introductory integration.',
      },
      {
        id: 'probability-statistics',
        name: 'Probability & Statistics',
        summary: 'Distributions, conditional probability, and interpreting data.',
      },
    ],
  },
  {
    id: 'physics',
    name: 'Physics',
    description:
      'Understand how matter and energy behave through mechanics, waves, and electromagnetism.',
    category: 'STEM',
    icon: 'atom',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'motion-mechanics',
        name: 'Motion & Mechanics',
        summary: 'Kinematics, Newton’s laws, momentum, and rotational motion.',
      },
      {
        id: 'energy-work',
        name: 'Energy & Work',
        summary: 'Conservation of energy, work-energy theorem, and power.',
      },
      {
        id: 'waves-optics',
        name: 'Waves & Optics',
        summary: 'Wave properties, sound, reflection, refraction, and interference.',
      },
      {
        id: 'electricity-magnetism',
        name: 'Electricity & Magnetism',
        summary: 'Electric fields, circuits, magnetic forces, and induction.',
      },
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    description: 'Explore atomic structure, chemical bonding, reactions, and molecular behaviour.',
    category: 'STEM',
    icon: 'flask',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'atomic-structure',
        name: 'Atomic Structure',
        summary: 'Subatomic particles, electron configurations, and periodic trends.',
      },
      {
        id: 'chemical-bonding',
        name: 'Chemical Bonding',
        summary: 'Ionic, covalent, and metallic bonds, plus molecular geometry.',
      },
      {
        id: 'stoichiometry-reactions',
        name: 'Stoichiometry & Reactions',
        summary: 'Balancing equations, mole ratios, and limiting reactants.',
      },
      {
        id: 'acids-bases',
        name: 'Acids & Bases',
        summary: 'pH scale, proton transfer, buffers, and titration concepts.',
      },
    ],
  },
  {
    id: 'biology',
    name: 'Biology',
    description:
      'Study living systems from cellular processes and genetics to ecology and physiology.',
    category: 'STEM',
    icon: 'dna',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'cell-biology',
        name: 'Cell Biology',
        summary: 'Cell structure, membranes, respiration, and photosynthesis.',
      },
      {
        id: 'genetics-inheritance',
        name: 'Genetics & Inheritance',
        summary: 'DNA replication, gene expression, and Mendelian inheritance.',
      },
      {
        id: 'human-physiology',
        name: 'Human Physiology',
        summary: 'Organ systems, homeostasis, and neural and hormonal signalling.',
      },
      {
        id: 'ecology-systems',
        name: 'Ecology & Systems',
        summary: 'Population dynamics, food webs, and nutrient cycles.',
      },
    ],
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    description:
      'Learn computational thinking, programming, data structures, algorithms, and databases.',
    category: 'STEM',
    icon: 'code',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'programming-fundamentals',
        name: 'Programming fundamentals',
        summary: 'Variables, control flow, functions, and modular problem solving.',
      },
      {
        id: 'data-structures',
        name: 'Data structures',
        summary: 'Arrays, linked lists, stacks, queues, trees, and hash tables.',
      },
      {
        id: 'algorithms',
        name: 'Algorithms',
        summary: 'Searching, sorting, recursion, and reasoning about time complexity.',
      },
      {
        id: 'databases',
        name: 'Databases',
        summary: 'Relational modelling, SQL queries, indexing, and data integrity.',
      },
    ],
  },
  {
    id: 'english',
    name: 'English',
    description:
      'Strengthen reading comprehension, analytical writing, argumentation, and clarity.',
    category: 'Humanities',
    icon: 'book-open',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'critical-reading',
        name: 'Critical Reading',
        summary: 'Identifying claims, evidence, tone, and implicit assumptions in texts.',
      },
      {
        id: 'essay-argument',
        name: 'Essay Structure & Argument',
        summary: 'Thesis development, coherent paragraphs, and persuasive reasoning.',
      },
      {
        id: 'literary-analysis',
        name: 'Literary Analysis',
        summary: 'Theme, character, imagery, and historical context in literature.',
      },
      {
        id: 'grammar-clarity',
        name: 'Grammar & Clarity',
        summary: 'Sentence structure, punctuation, and concise academic style.',
      },
    ],
  },
  {
    id: 'economics',
    name: 'Economics',
    description:
      'Analyse how individuals, markets, and economies allocate resources and respond to incentives.',
    category: 'Social Sciences',
    icon: 'line-chart',
    availableLearningStructures: ['curriculum', 'topic-exploration'],
    topics: [
      {
        id: 'supply-demand',
        name: 'Supply & Demand',
        summary: 'Market equilibrium, elasticity, and price signals.',
      },
      {
        id: 'market-structures',
        name: 'Market Structures',
        summary: 'Competition, monopoly, oligopoly, and market failures.',
      },
      {
        id: 'macroeconomic-indicators',
        name: 'Macroeconomic Indicators',
        summary: 'GDP, inflation, unemployment, and monetary and fiscal policy.',
      },
      {
        id: 'trade-policy',
        name: 'Trade & Policy',
        summary: 'Comparative advantage, tariffs, and global economic flows.',
      },
    ],
  },
];
