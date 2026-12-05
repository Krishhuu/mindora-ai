import type {
  PathwayCategory,
  PathwayDifficulty,
  ReadinessPathway,
} from '@/features/pathways/types/pathway';

export const PATHWAY_CATEGORIES: readonly PathwayCategory[] = [
  'Exam Readiness',
  'Academic Foundations',
  'Career & Technical',
  'Deep Mastery',
];

export const PATHWAY_DIFFICULTIES: readonly PathwayDifficulty[] = [
  'Foundational',
  'Intermediate',
  'Advanced',
];

/**
 * Starter Readiness Pathways catalogue.
 * Durations are estimates only; no official institutional affiliation or guaranteed outcome is claimed.
 */
export const PATHWAY_CATALOGUE: readonly ReadinessPathway[] = [
  {
    id: 'jee-preparation',
    title: 'JEE Preparation',
    description:
      'Build conceptual depth and multi-step problem-solving fluency across physics, chemistry, and mathematics.',
    category: 'Exam Readiness',
    targetAudience: 'High school students preparing for competitive engineering entrance exams',
    learningGoal:
      'Strengthen core analytical reasoning and timed problem solving across mechanics, calculus, and chemical principles.',
    difficulty: 'Advanced',
    estimatedDuration: '16–24 weeks (estimate)',
    prerequisites: [
      'Secondary-school algebra and trigonometry',
      'Foundational physics (kinematics and basic forces)',
      'Introductory atomic structure and stoichiometry',
    ],
    milestones: [
      {
        id: 'jee-m1',
        order: 1,
        title: 'Quantitative & Mechanics Foundations',
        description: 'Establish reliable algebraic, calculus, and classical mechanics reasoning.',
        topics: [
          {
            id: 'jee-calculus',
            title: 'Functions, Limits & Derivatives',
            summary: 'Rates of change, optimisation, and curve sketching.',
            subjectId: 'mathematics',
            topicId: 'calculus-foundations',
          },
          {
            id: 'jee-mechanics',
            title: 'Kinematics & Newton’s Laws',
            summary: 'Free-body diagrams, constraints, and work-energy conservation.',
            subjectId: 'physics',
            topicId: 'motion-mechanics',
          },
        ],
        practiceActivities: [
          'Solve multi-step mechanics derivations without formula memorisation',
          'Complete mixed-concept calculus problem sets',
        ],
      },
      {
        id: 'jee-m2',
        order: 2,
        title: 'Chemical Bonding & Electromagnetism',
        description: 'Connect molecular structure and field concepts to quantitative problems.',
        topics: [
          {
            id: 'jee-bonding',
            title: 'Chemical Bonding & Thermodynamics',
            summary: 'Molecular geometry, enthalpy, and chemical equilibrium.',
            subjectId: 'chemistry',
            topicId: 'chemical-bonding',
          },
          {
            id: 'jee-em',
            title: 'Electrostatics & Circuits',
            summary: 'Gauss’s law intuition, potential, and DC circuit analysis.',
            subjectId: 'physics',
            topicId: 'electricity-magnetism',
          },
        ],
        practiceActivities: [
          'Explain reasoning steps for equilibrium shifts',
          'Analyse circuit problems using conservation laws',
        ],
      },
    ],
    readinessCriteria: [
      'Demonstrated accuracy on multi-concept problem sets with written reasoning',
      'Consistent performance across timed practice checkpoints without hint reliance',
    ],
  },
  {
    id: 'university-foundations',
    title: 'University Foundations',
    description:
      'Bridge the transition from school to university-level quantitative, scientific, and academic writing expectations.',
    category: 'Academic Foundations',
    targetAudience: 'Incoming or first-year college and university students',
    learningGoal:
      'Develop independent study habits, university-level mathematical fluency, and structured analytical writing.',
    difficulty: 'Foundational',
    estimatedDuration: '8–12 weeks (estimate)',
    prerequisites: ['High school mathematics and reading comprehension'],
    milestones: [
      {
        id: 'uni-m1',
        order: 1,
        title: 'Academic Reasoning & Quantitative Bridge',
        description: 'Strengthen core mathematical and critical reading habits.',
        topics: [
          {
            id: 'uni-functions',
            title: 'Functions, Proofs & Modelling',
            summary: 'Translating real-world problems into mathematical models.',
            subjectId: 'mathematics',
            topicId: 'functions-graphs',
          },
          {
            id: 'uni-writing',
            title: 'Structured Academic Arguments',
            summary: 'Evaluating evidence, structuring claims, and avoiding logical gaps.',
            subjectId: 'english',
            topicId: 'essay-argument',
          },
        ],
        practiceActivities: [
          'Critique a short argument and identify unsupported claims',
          'Work through applied modelling exercises',
        ],
      },
      {
        id: 'uni-m2',
        order: 2,
        title: 'Data Literacy & Independent Synthesis',
        description: 'Interpret data responsibly and synthesise ideas across sources.',
        topics: [
          {
            id: 'uni-stats',
            title: 'Probability & Data Interpretation',
            summary: 'Distributions, variability, and reading statistical claims critically.',
            subjectId: 'mathematics',
            topicId: 'probability-statistics',
          },
        ],
        practiceActivities: [
          'Interpret summary statistics from sample datasets',
          'Write concise concept syntheses in your own words',
        ],
      },
    ],
    readinessCriteria: [
      'Demonstrated ability to explain core concepts clearly without copying source text',
      'Accurate completion of foundational quantitative and reasoning checks',
    ],
  },
  {
    id: 'software-development',
    title: 'Software Development',
    description:
      'Learn how to design, build, test, and debug maintainable software systems from first principles.',
    category: 'Career & Technical',
    targetAudience: 'Students building practical programming and engineering skills',
    learningGoal:
      'Write clean, modular code, reason about data flow and state, and verify behaviour with automated tests.',
    difficulty: 'Intermediate',
    estimatedDuration: '12–16 weeks (estimate)',
    prerequisites: ['Basic familiarity with variables, loops, and functions in any language'],
    milestones: [
      {
        id: 'sd-m1',
        order: 1,
        title: 'Modular Design & Clean Code',
        description: 'Break problems into cohesive functions, types, and interfaces.',
        topics: [
          {
            id: 'sd-modularity',
            title: 'Decomposition & Abstraction',
            summary: 'Separating data, business logic, and presentation cleanly.',
          },
          {
            id: 'sd-testing',
            title: 'Unit & Integration Testing',
            summary: 'Writing deterministic tests for edge cases and contracts.',
          },
        ],
        practiceActivities: [
          'Refactor a monolithic script into tested, single-purpose modules',
          'Write edge-case tests for input validation',
        ],
      },
      {
        id: 'sd-m2',
        order: 2,
        title: 'APIs, Persistence & Reliability',
        description: 'Design safe client-server boundaries and handle failure states.',
        topics: [
          {
            id: 'sd-apis',
            title: 'REST APIs & Data Validation',
            summary: 'Request contracts, error envelopes, and server-side validation.',
          },
          {
            id: 'sd-db',
            title: 'Relational Modelling Basics',
            summary: 'Schemas, keys, and safe parameterised queries.',
            subjectId: 'computer-science',
            topicId: 'databases',
          },
        ],
        practiceActivities: [
          'Design a typed API contract with explicit error states',
          'Model entities and relationships for a small study app',
        ],
      },
    ],
    readinessCriteria: [
      'Demonstrated ability to decompose a feature, handle edge cases, and explain trade-offs',
      'Passing verification checks on modular code and validation exercises',
    ],
  },
  {
    id: 'data-structures-algorithms',
    title: 'Data Structures & Algorithms',
    description:
      'Master core data structures, algorithmic patterns, and complexity analysis for efficient problem solving.',
    category: 'Career & Technical',
    targetAudience: 'Computer science students and learners preparing for technical interviews',
    learningGoal:
      'Select appropriate data structures, analyse time and space complexity, and construct correct algorithms.',
    difficulty: 'Intermediate',
    estimatedDuration: '10–14 weeks (estimate)',
    prerequisites: ['Programming fundamentals (arrays, functions, recursion basics)'],
    milestones: [
      {
        id: 'dsa-m1',
        order: 1,
        title: 'Linear Structures & Complexity',
        description: 'Reason about Big-O complexity and linear data structures.',
        topics: [
          {
            id: 'dsa-complexity',
            title: 'Asymptotic Analysis (Big-O)',
            summary: 'Evaluating time and space growth across input sizes.',
            subjectId: 'computer-science',
            topicId: 'algorithms',
          },
          {
            id: 'dsa-linear',
            title: 'Arrays, Hash Maps, Stacks & Queues',
            summary: 'Trade-offs between lookup speed, ordering, and memory.',
            subjectId: 'computer-science',
            topicId: 'data-structures',
          },
        ],
        practiceActivities: [
          'Compare brute-force vs hash-map approaches on frequency problems',
          'Trace stack and queue operations step by step',
        ],
      },
      {
        id: 'dsa-m2',
        order: 2,
        title: 'Trees, Graphs & Algorithmic Patterns',
        description: 'Apply traversal, recursion, and dynamic programming patterns.',
        topics: [
          {
            id: 'dsa-trees',
            title: 'Trees & Graph Traversals (BFS / DFS)',
            summary: 'Hierarchical and networked problem modelling.',
          },
          {
            id: 'dsa-dp',
            title: 'Recursion & Dynamic Programming',
            summary: 'Identifying overlapping subproblems and optimal substructure.',
          },
        ],
        practiceActivities: [
          'Implement BFS and DFS and explain when each is preferred',
          'Convert a recursive solution to memoised or tabulated form',
        ],
      },
    ],
    readinessCriteria: [
      'Correctness and complexity justification across unseen algorithmic problems',
      'Ability to identify edge cases (empty inputs, cycles, duplicates) independently',
    ],
  },
  {
    id: 'placement-preparation',
    title: 'Placement Preparation',
    description:
      'Structured preparation combining core CS fundamentals, problem solving, and clear technical communication.',
    category: 'Career & Technical',
    targetAudience:
      'College and university students preparing for campus placements or internships',
    learningGoal:
      'Articulate technical reasoning clearly, solve coding and aptitude problems reliably, and review core CS concepts.',
    difficulty: 'Intermediate',
    estimatedDuration: '8–12 weeks (estimate)',
    prerequisites: ['Introductory programming and basic discrete mathematics'],
    milestones: [
      {
        id: 'pp-m1',
        order: 1,
        title: 'Core CS & Quantitative Aptitude',
        description: 'Review databases, operating systems basics, and quantitative reasoning.',
        topics: [
          {
            id: 'pp-dbms',
            title: 'Databases & SQL Essentials',
            summary: 'Joins, normalisation, transactions, and indexing concepts.',
            subjectId: 'computer-science',
            topicId: 'databases',
          },
          {
            id: 'pp-aptitude',
            title: 'Logical & Quantitative Reasoning',
            summary: 'Probability, combinatorics, and structured problem breakdown.',
          },
        ],
        practiceActivities: [
          'Write and trace SQL queries with aggregations and joins',
          'Explain core database concepts in plain language',
        ],
      },
      {
        id: 'pp-m2',
        order: 2,
        title: 'Technical Communication & Problem Walkthroughs',
        description: 'Practise explaining approaches, trade-offs, and debugging steps.',
        topics: [
          {
            id: 'pp-walkthroughs',
            title: 'Structured Problem Walkthroughs',
            summary: 'Clarifying constraints, proposing approaches, and testing examples.',
          },
        ],
        practiceActivities: [
          'Walk through a problem out loud before writing code',
          'Review past project architecture and trade-offs',
        ],
      },
    ],
    readinessCriteria: [
      'Consistent accuracy across core CS and problem-solving practice checks',
      'Clear, structured explanation of solution trade-offs and edge cases',
    ],
  },
  {
    id: 'subject-mastery',
    title: 'Subject Mastery',
    description:
      'A flexible deep-study pathway for mastering any chosen subject through first-principles understanding and self-testing.',
    category: 'Deep Mastery',
    targetAudience: 'School, college, or independent learners focusing deeply on a single subject',
    learningGoal:
      'Move from surface familiarity to explaining concepts clearly, spotting misconceptions, and applying ideas to new problems.',
    difficulty: 'Foundational',
    estimatedDuration: '6–10 weeks (estimate)',
    prerequisites: ['No fixed prerequisites; choose any subject in Subjects & Topics'],
    milestones: [
      {
        id: 'sm-m1',
        order: 1,
        title: 'Concept Mapping & Core Principles',
        description: 'Identify foundational ideas and how they connect.',
        topics: [
          {
            id: 'sm-mapping',
            title: 'First-Principles Concept Mapping',
            summary: 'Separating core principles from derived details.',
          },
        ],
        practiceActivities: [
          'Summarise a topic in plain language without looking at notes',
          'Identify two common misconceptions in the topic',
        ],
      },
      {
        id: 'sm-m2',
        order: 2,
        title: 'Applied Practice & Spaced Revision',
        description: 'Test understanding on unfamiliar questions and revisit weak areas.',
        topics: [
          {
            id: 'sm-transfer',
            title: 'Transfer & Misconception Repair',
            summary: 'Applying concepts to new contexts and diagnosing errors.',
          },
        ],
        practiceActivities: [
          'Complete mixed practice exercises without immediate hints',
          'Review items marked for revision after 3–5 days',
        ],
      },
    ],
    readinessCriteria: [
      'Demonstrated ability to explain and apply core subject concepts accurately',
      'Evidence-backed completion of practice checks with resolved misconceptions',
    ],
  },
];
