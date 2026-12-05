import type { PracticeDifficulty, PracticeQuestion } from '@/features/practice/types/practice';

export const PRACTICE_DIFFICULTIES: readonly PracticeDifficulty[] = [
  'Foundational',
  'Intermediate',
  'Advanced',
];

/**
 * Starter practice question catalogue across Mindora's starter subjects.
 * These are illustrative practice questions, not official examination papers.
 */
export const PRACTICE_QUESTIONS: readonly PracticeQuestion[] = [
  {
    id: 'math-alg-1',
    title: 'Solving a quadratic equation by factoring',
    prompt: 'What are the solutions to the equation x² - 5x + 6 = 0?',
    subjectId: 'mathematics',
    topicId: 'algebra-equations',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'x = 2 and x = 3' },
      { id: 'b', text: 'x = -2 and x = -3' },
      { id: 'c', text: 'x = 1 and x = 6' },
      { id: 'd', text: 'x = -1 and x = 6' },
    ],
    correctOptionId: 'a',
    hint: 'Look for two numbers that multiply to +6 and add up to -5.',
    explanation: 'x² - 5x + 6 factors into (x - 2)(x - 3) = 0, giving x = 2 or x = 3.',
  },
  {
    id: 'math-calc-1',
    title: 'Derivative of a polynomial term',
    prompt: 'What is the derivative of f(x) = 3x² + 4x with respect to x?',
    subjectId: 'mathematics',
    topicId: 'calculus-foundations',
    difficulty: 'Intermediate',
    options: [
      { id: 'a', text: '3x + 4' },
      { id: 'b', text: '6x + 4' },
      { id: 'c', text: '6x² + 4' },
      { id: 'd', text: 'x³ + 2x²' },
    ],
    correctOptionId: 'b',
    hint: 'Apply the power rule d/dx(xⁿ) = n·xⁿ⁻¹ to each term.',
    explanation: 'Using the power rule: d/dx(3x²) = 6x and d/dx(4x) = 4, so f′(x) = 6x + 4.',
  },
  {
    id: 'phys-mech-1',
    title: 'Net force and acceleration',
    prompt:
      'A 4 kg object experiences a net horizontal force of 12 N. Ignoring friction, what is its acceleration?',
    subjectId: 'physics',
    topicId: 'motion-mechanics',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: '0.33 m/s²' },
      { id: 'b', text: '3 m/s²' },
      { id: 'c', text: '8 m/s²' },
      { id: 'd', text: '48 m/s²' },
    ],
    correctOptionId: 'b',
    hint: 'Use Newton’s second law: F = m · a.',
    explanation: 'From F = m·a, a = F / m = 12 N / 4 kg = 3 m/s².',
  },
  {
    id: 'phys-energy-1',
    title: 'Kinetic energy scaling with speed',
    prompt:
      'If the speed of a moving object doubles while its mass stays constant, its kinetic energy:',
    subjectId: 'physics',
    topicId: 'energy-work',
    difficulty: 'Intermediate',
    options: [
      { id: 'a', text: 'Halves' },
      { id: 'b', text: 'Doubles' },
      { id: 'c', text: 'Quadruples' },
      { id: 'd', text: 'Stays the same' },
    ],
    correctOptionId: 'c',
    hint: 'Recall KE = ½ m v².',
    explanation:
      'Kinetic energy depends on the square of speed (v²). Replacing v with 2v multiplies kinetic energy by 2² = 4.',
  },
  {
    id: 'chem-atom-1',
    title: 'Atomic number and protons',
    prompt: 'What determines the atomic number of a neutral chemical element?',
    subjectId: 'chemistry',
    topicId: 'atomic-structure',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'The number of neutrons in the nucleus' },
      { id: 'b', text: 'The number of protons in the nucleus' },
      { id: 'c', text: 'The total mass of protons and neutrons' },
      { id: 'd', text: 'The number of valence shells' },
    ],
    correctOptionId: 'b',
    hint: 'Think about what uniquely identifies an element on the periodic table.',
    explanation:
      'The atomic number (Z) is defined as the number of protons in the nucleus of an atom.',
  },
  {
    id: 'chem-acid-1',
    title: 'Interpreting the pH scale',
    prompt: 'Compared to a solution with pH 6, a solution with pH 4 is:',
    subjectId: 'chemistry',
    topicId: 'acids-bases',
    difficulty: 'Intermediate',
    options: [
      { id: 'a', text: '2 times more acidic' },
      { id: 'b', text: '10 times more acidic' },
      { id: 'c', text: '100 times more acidic' },
      { id: 'd', text: '100 times more basic' },
    ],
    correctOptionId: 'c',
    hint: 'The pH scale is logarithmic (base 10).',
    explanation:
      'Each unit decrease on the pH scale represents a 10-fold increase in H⁺ concentration. A drop of 2 units (6 to 4) is 10² = 100 times more acidic.',
  },
  {
    id: 'bio-cell-1',
    title: 'Primary role of mitochondria',
    prompt:
      'Which organelle is primarily responsible for producing ATP via aerobic respiration in eukaryotic cells?',
    subjectId: 'biology',
    topicId: 'cell-biology',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'Ribosome' },
      { id: 'b', text: 'Golgi apparatus' },
      { id: 'c', text: 'Mitochondrion' },
      { id: 'd', text: 'Lysosome' },
    ],
    correctOptionId: 'c',
    hint: 'This double-membrane organelle houses the citric acid cycle and oxidative phosphorylation.',
    explanation:
      'Mitochondria carry out aerobic cellular respiration to generate ATP for cellular work.',
  },
  {
    id: 'bio-gen-1',
    title: 'DNA base pairing',
    prompt: 'In double-stranded DNA, adenine (A) pairs specifically with:',
    subjectId: 'biology',
    topicId: 'genetics-inheritance',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'Cytosine (C)' },
      { id: 'b', text: 'Guanine (G)' },
      { id: 'c', text: 'Thymine (T)' },
      { id: 'd', text: 'Uracil (U)' },
    ],
    correctOptionId: 'c',
    hint: 'Uracil is found in RNA, not DNA.',
    explanation:
      'In DNA, adenine (A) forms hydrogen bonds with thymine (T), while cytosine (C) pairs with guanine (G).',
  },
  {
    id: 'cs-ds-1',
    title: 'Stack ordering principle',
    prompt: 'Which ordering principle does a stack data structure follow?',
    subjectId: 'computer-science',
    topicId: 'data-structures',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'First-In, First-Out (FIFO)' },
      { id: 'b', text: 'Last-In, First-Out (LIFO)' },
      { id: 'c', text: 'Random access by index' },
      { id: 'd', text: 'Sorted priority order' },
    ],
    correctOptionId: 'b',
    hint: 'Think of a stack of plates: you remove the one placed most recently.',
    explanation:
      'A stack is a Last-In, First-Out (LIFO) structure where push and pop occur at the top.',
  },
  {
    id: 'cs-algo-1',
    title: 'Binary search time complexity',
    prompt:
      'What is the worst-case time complexity of binary search on a sorted array of n elements?',
    subjectId: 'computer-science',
    topicId: 'algorithms',
    difficulty: 'Intermediate',
    options: [
      { id: 'a', text: 'O(1)' },
      { id: 'b', text: 'O(log n)' },
      { id: 'c', text: 'O(n)' },
      { id: 'd', text: 'O(n log n)' },
    ],
    correctOptionId: 'b',
    hint: 'Each comparison halves the remaining search interval.',
    explanation:
      'Because binary search halves the search range at every step, it takes at most O(log n) comparisons.',
  },
  {
    id: 'eng-read-1',
    title: 'Distinguishing evidence from claim',
    prompt: 'In an analytical paragraph, what is the primary purpose of textual evidence?',
    subjectId: 'english',
    topicId: 'critical-reading',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'To replace the writer’s thesis statement' },
      { id: 'b', text: 'To support and ground a claim with verifiable detail' },
      { id: 'c', text: 'To summarise the entire book at the end' },
      { id: 'd', text: 'To add decorative vocabulary' },
    ],
    correctOptionId: 'b',
    explanation:
      'Evidence provides concrete, verifiable support for a writer’s claim before analysis explains how it supports the thesis.',
  },
  {
    id: 'eng-essay-1',
    title: 'Effective thesis statements',
    prompt: 'Which quality makes a thesis statement strong in an academic essay?',
    subjectId: 'english',
    topicId: 'essay-argument',
    difficulty: 'Intermediate',
    options: [
      { id: 'a', text: 'Stating a widely accepted, undisputed fact' },
      { id: 'b', text: 'Making a specific, arguable claim supported by reasoning' },
      { id: 'c', text: 'Listing every detail from the introduction' },
      { id: 'd', text: 'Using vague language so any interpretation fits' },
    ],
    correctOptionId: 'b',
    explanation:
      'A strong thesis makes a clear, specific, and arguable claim that guides the essay’s evidence and reasoning.',
  },
  {
    id: 'econ-sd-1',
    title: 'Movement along vs. shift of demand',
    prompt: 'A change in the price of a good itself (holding other factors constant) causes:',
    subjectId: 'economics',
    topicId: 'supply-demand',
    difficulty: 'Foundational',
    options: [
      { id: 'a', text: 'A shift of the entire demand curve' },
      { id: 'b', text: 'A movement along the existing demand curve' },
      { id: 'c', text: 'A shift of the supply curve to the left' },
      { id: 'd', text: 'No change in quantity demanded' },
    ],
    correctOptionId: 'b',
    hint: 'Distinguish between a change in quantity demanded and a change in demand.',
    explanation:
      'A change in the good’s own price changes quantity demanded, which is a movement along the demand curve rather than a shift.',
  },
  {
    id: 'econ-macro-1',
    title: 'Understanding real vs. nominal GDP',
    prompt:
      'Why do economists use real GDP instead of nominal GDP when comparing output across years?',
    subjectId: 'economics',
    topicId: 'macroeconomic-indicators',
    difficulty: 'Advanced',
    options: [
      { id: 'a', text: 'Real GDP excludes all services from measurement' },
      { id: 'b', text: 'Real GDP adjusts for price-level changes (inflation)' },
      { id: 'c', text: 'Real GDP only counts government spending' },
      { id: 'd', text: 'Nominal GDP cannot be calculated in current prices' },
    ],
    correctOptionId: 'b',
    explanation:
      'Real GDP uses constant base-year prices to isolate changes in physical output from changes in the general price level.',
  },
];
