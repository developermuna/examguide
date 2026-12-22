import type { ChatMessage, Conversation, StudySpace } from '../types/studyorbit';
import { createCnNotes } from './cnNotes';
import { createAimlNotes } from './aimlNotes';
import { createTocNotes } from './tocNotes';
import { createOsNotes } from './osNotes';
import { createEnvNotes } from './envNotes';
import { createEdNotes } from './edNotes';
import { createBput5thSemPyqs } from './bput5thSemPyqs';
import { createBput5thSemQuizzes } from './bput5thSemQuizzes';
import { createBput5thSemVideos } from './bput5thSemVideos';

export const BPUT_5TH_SEM_SPACE_ID = 'com-bput-5th-sem-guide';
export const BPUT_5TH_SEM_CONV_ID = 'conv-com-bput-5th-sem-guide';
export const BPUT_5TH_SEM_SYLLABUS_PDF = '/assets/aistudio/5th_semester_syllabus_b6636d7d.pdf';

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export function createBput5thSemSpace(): StudySpace {
  return {
    id: BPUT_5TH_SEM_SPACE_ID,
    kind: 'community',
    name: 'BPUT 5th semester exam guide',
    examTrack: 'BPUT 5th-Sem CSE',
    description:
      'Complete default exam preparation hub for BPUT 5th Semester covering all 6 subjects extracted from the official syllabus PDF: Computer Networks, Theory of Computation, Operating Systems, AI & Machine Learning, Entrepreneurship Development, and Environmental Engineering.',
    rules: [
      'Cross-check course codes and module weights with the attached 5th semester syllabus PDF.',
      'Label reconstructed or model PYQ answers clearly for peer verification.',
      'Share clean notes, solved numericals, and verified YouTube lecture links.',
      'Keep discussions respectful and focused on BPUT 5th-semester preparation.',
    ],
    accentColor: '#6647f0',
    joined: false,
    memberCount: 248,
    conversationId: BPUT_5TH_SEM_CONV_ID,
    syllabusPdfUrl: BPUT_5TH_SEM_SYLLABUS_PDF,
    members: [
      {
        id: 'mod-bput-1',
        displayName: 'Prof. S. Mohapatra',
        username: 's.mohapatra',
        role: 'moderator',
        avatarColor: '#6647f0',
        course: 'Faculty Mentor · CSE',
      },
      {
        id: 'peer-rohan',
        displayName: 'Rohan Nayak',
        username: 'rohan.n26',
        role: 'moderator',
        avatarColor: '#2563EB',
        course: 'B.Tech CSE · Sem 5',
      },
      {
        id: 'peer-priya',
        displayName: 'Priya Das',
        username: 'priya.das',
        role: 'member',
        avatarColor: '#7C3AED',
        course: 'B.Tech CSE · Sem 5',
      },
    ],

    // ─── Extracted module-wise syllabus from 5th_semester_syllabus_b6636d7d.pdf ───
    syllabusModules: [
      {
        id: 'sub-cn',
        code: 'CSPC2007',
        subject: 'Computer Networks',
        credits: '3-0-0',
        objectives: [
          'Fundamentals of data communication networks.',
          'Software and hardware interfaces.',
          'Application of various physical components and protocols.',
          'Communication challenges and remedies in the networks.',
        ],
        outcomes: [
          'CO1: Learn the basic needs of communication system.',
          'CO2: Interpret the communication challenges and its solution.',
          'CO3: Identify and organize the communication system network components.',
          'CO4: Design communication networks for user requirements.',
        ],
        modules: [
          {
            id: 'cn-m1',
            moduleLabel: 'Module I',
            title: 'Introduction to Networks & Physical Layer',
            hours: '8 Hours',
            topics: [
              'Network hardware & Network software',
              'OSI Reference Model & TCP/IP Reference Model',
              'Example Networks: ARPANET, Internet',
              'Data and signals: analog and digital, periodic analog signals, digital signals',
              'Transmission impairments & data rate limit',
              'Guided transmission media: twisted pairs, coaxial cable, fiber optics',
              'Wireless transmission & unguided transmission media',
            ],
            completed: false,
          },
          {
            id: 'cn-m2',
            moduleLabel: 'Module II',
            title: 'Data Link Layer & Medium Access Sub-layer',
            hours: '8 Hours',
            topics: [
              'Design issues, framing, Error detection and correction, CRC codes',
              'Elementary data link protocols: simplex protocol, simplex stop-and-wait (error-free & noisy channel)',
              'Sliding Window protocols: 1-bit sliding window, Go-Back-N, Selective Repeat',
              'Example data link protocols',
              'Channel allocation problem & Multiple access protocols: ALOHA, CSMA, collision-free protocols',
              'Wireless LANs & Data link layer switching',
            ],
            completed: false,
          },
          {
            id: 'cn-m3',
            moduleLabel: 'Module III',
            title: 'Connecting Devices & Network Layer',
            hours: '8 Hours',
            topics: [
              'Learning bridges, spanning tree bridges, repeaters, hubs, bridges, switches, routers, gateways',
              'Definition of multiplexing and types',
              'Network Layer design issues',
              'Routing algorithms: shortest path, Flooding, Hierarchical, Broadcast, Multicast',
              'Distance vector routing, link state protocols, path vector routing',
              'Congestion Control Algorithms & Quality of Service (QoS)',
            ],
            completed: false,
          },
          {
            id: 'cn-m4',
            moduleLabel: 'Module IV',
            title: 'Internetworking & Transport Protocols',
            hours: '10 Hours',
            topics: [
              'Logical addressing, internet protocols, IP address, CIDR, IPv4 & IPv6 addressing',
              'Address mapping: ICMP, IGMP, ARP, RARP, DHCP',
              'Process-to-process delivery: UDP, TCP, TCP Service Model',
              'TCP Sliding Window, TCP Congestion Control, congestion control & QoS',
            ],
            completed: false,
          },
          {
            id: 'cn-m5',
            moduleLabel: 'Module V',
            title: 'Application Layer',
            hours: '6 Hours',
            topics: [
              'Application Layer introduction & providing services',
              'Client-server model',
              'Standard client-server applications: HTTP, FTP, Electronic Mail (SMTP/POP3/IMAP), TELNET, DNS',
            ],
            completed: false,
          },
        ],
      },
      {
        id: 'sub-toc',
        code: 'CSPC3001',
        subject: 'Theory of Computation',
        credits: '3-0-0',
        objectives: [
          'Introduce the mathematical foundations of computation through formal languages, grammars, automata, and Turing machines.',
          'Design abstract models of computation and analyze their capabilities and limitations.',
          'Understand decidability, reducibility, and computational complexity.',
          'Explore the Chomsky hierarchy and relationships between computational classes.',
        ],
        outcomes: [
          'CO1: Explain the fundamental concepts of automata theory and formal languages.',
          'CO2: Design finite automata, pushdown automata, and Turing machines.',
          'CO3: Apply regular expressions, CFGs, and normal forms in language design.',
          'CO4: Analyze decidability and computability of languages and problems.',
          'CO5: Classify languages using the Chomsky hierarchy and complexity classes.',
          'CO6: Prove formal properties using pumping lemmas and reduction techniques.',
        ],
        modules: [
          {
            id: 'toc-m1',
            moduleLabel: 'Module I',
            title: 'Fundamentals and Finite Automata',
            hours: '8 Hours',
            topics: [
              'Alphabets, strings, languages, and operations on languages',
              'Deterministic Finite Automata (DFA), Nondeterministic Finite Automata (NFA), transition diagrams',
              'Equivalence between DFA and NFA; conversion of NFA to DFA',
              'Epsilon (ε) transitions in NFA and their elimination',
              'Minimization of finite state machines',
              'Moore and Mealy machines, and conversion between them',
            ],
            completed: false,
          },
          {
            id: 'toc-m2',
            moduleLabel: 'Module II',
            title: 'Regular Languages and Expressions',
            hours: '8 Hours',
            topics: [
              'Regular expressions and identity rules',
              'Construction of finite automata from regular expressions and vice versa',
              'Regular grammars: right linear and left linear forms',
              'Conversion between grammar, FA, and regex',
              'Pumping lemma for regular languages and its application',
              'Closure properties of regular languages',
            ],
            completed: false,
          },
          {
            id: 'toc-m3',
            moduleLabel: 'Module III',
            title: 'Context-Free Grammars and Pushdown Automata',
            hours: '8 Hours',
            topics: [
              'CFGs, derivation trees, leftmost and rightmost derivations, ambiguity',
              'Simplification of CFGs; Chomsky (CNF) and Greibach (GNF) Normal Forms',
              'Pumping lemma for context-free languages and applications',
              'Pushdown Automata (PDA): definition, acceptance by final state and empty stack',
              'Equivalence between CFG and PDA',
              'Deterministic vs Nondeterministic PDA comparison',
            ],
            completed: false,
          },
          {
            id: 'toc-m4',
            moduleLabel: 'Module IV',
            title: 'Turing Machines and Computability',
            hours: '8 Hours',
            topics: [
              'Turing Machine (TM): formal definition, configurations, and design',
              'Variants of TMs and their equivalence',
              'Linear Bounded Automata (LBA) and context-sensitive languages',
              'Computable functions, recursively enumerable and recursive languages',
              'Church–Turing thesis',
              'Decidability and undecidability; examples of undecidable problems; reductions & mapping reducibility',
            ],
            completed: false,
          },
          {
            id: 'toc-m5',
            moduleLabel: 'Module V',
            title: 'Complexity Theory and Chomsky Hierarchy',
            hours: '8 Hours',
            topics: [
              'Chomsky hierarchy: classification of languages and corresponding machines',
              'Complexity theory: efficiency of computation, time and space complexity',
              'Complexity classes P, NP, NP-completeness, and the P vs NP problem',
              'Polynomial-time reductions and basic NP-complete problems',
              'Language families and their relationships',
            ],
            completed: false,
          },
        ],
      },
      {
        id: 'sub-os',
        code: 'CSPC3002',
        subject: 'Operating Systems',
        credits: '3-0-0',
        objectives: [
          'Provide knowledge about the services rendered by operating systems.',
          'Detailed discussion of memory management techniques.',
          'Discuss file-system design and implementation issues.',
          'Discuss how protection domains help achieve security in a system.',
        ],
        outcomes: [
          'CO1: Comprehend techniques used to implement the process manager.',
          'CO2: Comprehend virtual memory abstractions in operating systems.',
          'CO3: Design and develop file system interfaces.',
        ],
        modules: [
          {
            id: 'os-m1',
            moduleLabel: 'Module I',
            title: 'Introduction to OS, Structure & Process Management',
            hours: '10 Hours',
            topics: [
              'About an OS: simple batch, multiprogramming, and time-sharing systems',
              'OS structure: services, components, protection system, system calls',
              'Process concepts, scheduling, operations on process, IPC',
              'Multi-threading models & threading issues',
              'Process Scheduling Algorithms (FCFS, SJF, SRTF, Priority, Round Robin)',
            ],
            completed: false,
          },
          {
            id: 'os-m2',
            moduleLabel: 'Module II',
            title: 'Process Synchronization & Deadlocks',
            hours: '10 Hours',
            topics: [
              'Critical Section Problem, Peterson’s solution, Synchronization hardware',
              'Semaphores & Classical problems of synchronization (Producer-Consumer, Readers-Writers, Dining Philosophers)',
              'Deadlocks: system model & characterization (4 Coffman conditions)',
              'Deadlock Prevention, Avoidance (Banker’s Algorithm), Detection, and Recovery',
            ],
            completed: false,
          },
          {
            id: 'os-m3',
            moduleLabel: 'Module III',
            title: 'Memory Management & Virtual Memory',
            hours: '8 Hours',
            topics: [
              'Logical vs Physical Address Space, swapping, contiguous allocation',
              'Paging and Segmentation',
              'Virtual memory background & Demand Paging',
              'Page Replacement Algorithms (FIFO, Optimal, LRU)',
              'Allocation of frames, Thrashing, Demand segmentation',
            ],
            completed: false,
          },
          {
            id: 'os-m4',
            moduleLabel: 'Module IV',
            title: 'Storage Management & I/O Systems',
            hours: '8 Hours',
            topics: [
              'File system concept, access methods, structure, implementation, efficiency & recovery',
              'Storage & disk structure, Disk Scheduling (FCFS, SSTF, SCAN, C-SCAN, LOOK)',
              'Disk management & Swap space management',
              'I/O hardware, application I/O interface, kernel I/O subsystem, transforming I/O request to H/W operation',
            ],
            completed: false,
          },
          {
            id: 'os-m5',
            moduleLabel: 'Module V',
            title: 'Distributed & Real-Time Systems',
            hours: '4 Hours',
            topics: [
              'Distributed file systems',
              'Distributed operating systems',
              'Real-time systems',
            ],
            completed: false,
          },
        ],
      },
      {
        id: 'sub-aiml',
        code: 'CSPC3003',
        subject: 'Artificial Intelligence & Machine Learning',
        credits: '3-0-0',
        objectives: [
          'Learn the concepts of Artificial Intelligence.',
          'Learn the methods of solving problems using Artificial Intelligence.',
          'Introduce the concepts of Expert Systems and Machine Learning.',
        ],
        outcomes: [
          'CO1: Reason about the state-space search algorithm for problem-specific conditions.',
          'CO2: Deep insight into AI problem-solving techniques.',
          'CO3: Implement probabilistic solutions like HMMs and Bayes’ Networks.',
          'CO4: Learn supervised methods: Decision Trees, KNN, Perceptron, Regression, SVM, Ensembles.',
          'CO5: Understand basic unsupervised methods like Clustering.',
        ],
        modules: [
          {
            id: 'ai-m1',
            moduleLabel: 'Module I',
            title: 'Introduction to AI & Problem-Solving Search',
            hours: '10 Hours',
            topics: [
              'Foundations of AI; Agents and Environments, Rationality, Structure of Agents',
              'Iterative search & Uninformed search: BFS, DFS, Uniform Cost Search',
              'Informed (Heuristic) Search: Greedy best-first search, A* Search',
              'Constraint Satisfaction Problem (CSP)',
            ],
            completed: false,
          },
          {
            id: 'ai-m2',
            moduleLabel: 'Module II',
            title: 'Adversarial Search & Knowledge Representation',
            hours: '10 Hours',
            topics: [
              'Games, Mini-Max algorithm, Alpha-Beta Pruning',
              'Logical agents, Knowledge-Based Agents, Propositional & First-Order Logic (FOL)',
              'Resolution using Propositional Logic & First-Order Logic',
              'Unification and Lifting, Forward Chaining, Backward Chaining',
            ],
            completed: false,
          },
          {
            id: 'ai-m3',
            moduleLabel: 'Module III',
            title: 'Uncertainty & Expert Systems',
            hours: '8 Hours',
            topics: [
              'Probabilistic reasoning, Bayes’ rule, Bayesian Network representation',
              'Markov Models, independence and inference',
              'Expert Systems: domain knowledge, shells, explanation, knowledge acquisition',
            ],
            completed: false,
          },
          {
            id: 'ai-m4',
            moduleLabel: 'Module IV',
            title: 'Learning Methods',
            hours: '6 Hours',
            topics: [
              'Statistical Learning & Rote Learning',
              'Learning by Taking Advice & Learning in Problem-solving',
              'Learning from Examples: Induction & Explanation-based Learning',
            ],
            completed: false,
          },
          {
            id: 'ai-m5',
            moduleLabel: 'Module V',
            title: 'Machine Learning Paradigms & Evaluation',
            hours: '8 Hours',
            topics: [
              'Supervised, Unsupervised, and Reinforcement Learning',
              'Regression (Linear, Logistic)',
              'Classification (Decision Trees, KNN, SVM, Naïve Bayes Classifier)',
              'Model Evaluation Metrics: Overfitting & underfitting',
              'Clustering, Dimensionality Reduction, Neural Network basics, Ensemble learning',
            ],
            completed: false,
          },
        ],
      },
      {
        id: 'sub-ed',
        code: 'HSHS3002',
        subject: 'Entrepreneurship Development',
        credits: '3-0-0',
        objectives: [
          'Explain concept of entrepreneurship and business situations in which entrepreneurs act.',
          'Explain classification and types of entrepreneurs and project development process.',
          'Discuss venture development steps and new trends focusing on creativity and innovation.',
        ],
        outcomes: [
          'CO1: Understand foundation of entrepreneurship development and theories.',
          'CO2: Identify types of entrepreneurs and steps in an entrepreneurial venture.',
          'CO3: Understand steps in starting a venture and marketing methods.',
          'CO4: Think creatively and innovatively.',
        ],
        modules: [
          {
            id: 'ed-m1',
            moduleLabel: 'Module I',
            title: 'Entrepreneurship Fundamentals',
            hours: '10 Hours',
            topics: [
              'Concept of entrepreneurship and intrapreneurship',
              'Types of Entrepreneurs, Nature and Importance',
              'Entrepreneurial Traits and Skills',
              'Entrepreneurial Motivation, Achievement & Personality',
            ],
            completed: false,
          },
          {
            id: 'ed-m2',
            moduleLabel: 'Module II',
            title: 'Entrepreneurial Environment & Startups',
            hours: '8 Hours',
            topics: [
              'Identification of opportunities & converting them into reality',
              'Start-ups and business incubation; Setting up a Small Enterprise',
              'Issues relating to location & Environmental Problems',
              'Environmental Pollution Act, Industrial Policies and Regulations',
            ],
            completed: false,
          },
          {
            id: 'ed-m3',
            moduleLabel: 'Module III',
            title: 'Business Management & Support Services',
            hours: '10 Hours',
            topics: [
              'Accounting, Working Capital Management, Marketing Management',
              'Human Resources Management & Labour Laws',
              'Organizational support services: Central & State Government incentives and subsidies',
            ],
            completed: false,
          },
          {
            id: 'ed-m4',
            moduleLabel: 'Module IV',
            title: 'Industrial Sickness & Revival',
            hours: '12 Hours',
            topics: [
              'Sickness of Small-Scale Industries (SSIs)',
              'Causes, symptoms, and cures of industrial sickness',
              'Role of Banks and Governments in reviving sick industries',
            ],
            completed: false,
          },
        ],
      },
      {
        id: 'sub-env',
        code: 'MCMC3001',
        subject: 'Environmental Engineering',
        credits: '3-0-0',
        objectives: [
          'Acquire basic knowledge of sources of water and treatment processes.',
          'Determine sewage quantity and understand treatment & disposal.',
          'Identify and evaluate effects of air pollutants in the atmosphere.',
          'Formulate strategies for solid waste management.',
        ],
        outcomes: [
          'Understand mutual impact of humans and environment.',
          'Evaluate pollutants in atmosphere, water, and soil.',
          'Formulate pollution control, reduction, and monitoring strategies.',
          'Select appropriate treatment for water, wastewater, solid waste, and air.',
        ],
        modules: [
          {
            id: 'env-m1',
            moduleLabel: 'Module I',
            title: 'Water Supply & Treatment',
            hours: '8 Hours',
            topics: [
              'Sources of water, quality issues, standards, indices, and water safety plans',
              'Water demand (domestic, industrial, agricultural) & supply system components',
              'Transmission, distribution, valves, and service reservoirs',
              'Water treatment: aeration, sedimentation, coagulation-flocculation, filtration, disinfection',
              'Advanced treatments: adsorption, ion exchange, membrane processes',
            ],
            completed: false,
          },
          {
            id: 'env-m2',
            moduleLabel: 'Module II',
            title: 'Sewage & Wastewater Treatment',
            hours: '8 Hours',
            topics: [
              'Domestic and storm water; quantity of sewage & flow variations',
              'Conveyance, sewers design parameters, pumping, sewerage appurtenances',
              'Sewage vs sullage; improper disposal impacts; National River Cleaning Plans',
              'Aerobic & anaerobic treatment; suspended & attached growth systems; recycling',
            ],
            completed: false,
          },
          {
            id: 'env-m3',
            moduleLabel: 'Module III',
            title: 'Air Pollution & Control',
            hours: '8 Hours',
            topics: [
              'Composition and properties of air; quantification & monitoring of pollutants',
              'Occupational hazards, urban & automobile pollution, chemistry of combustion',
              'Fuel quality, operating conditions, air quality standards',
              'Air pollution control measures: construction and limitations',
            ],
            completed: false,
          },
          {
            id: 'env-m4',
            moduleLabel: 'Module IV',
            title: 'Noise & Solid Waste Management',
            hours: '8 Hours',
            topics: [
              'Noise: basic concept, measurement, and control methods',
              'MSW: composition, physical/chemical parameters, collection, transport, treatment, disposal',
              'Special MSW: commercial, construction, biomedical waste & health hazards',
              'Segregation, reduction at source, recovery, recycling, Integrated SWM',
              'Hazardous waste types and HW Schedules of regulating authorities',
            ],
            completed: false,
          },
        ],
      },
    ],

    // ─── Module-wise Full Notes, High-Priority Revision Notes & Common PYQ Notes ───
    fullNotes: [
      ...createCnNotes(isoHoursAgo),
      ...createTocNotes(isoHoursAgo),
      ...createOsNotes(isoHoursAgo),
      ...createAimlNotes(isoHoursAgo),
      ...createEdNotes(isoHoursAgo),
      ...createEnvNotes(isoHoursAgo),
    ],

    // ─── Last-Year Common & Solved Exam PYQs Across All 6 Subjects ───
    pyqItems: createBput5thSemPyqs(),

    // ─── Module-wise & Combined Quizzes (164+ module MCQs + Combined Mocks) ───
    quizzes: createBput5thSemQuizzes(),

    // ─── Resources (Syllabus PDF, PYQ PDF, BPUT Official Link) + Embedded YouTube Videos ───
    resources: [
      {
        id: 'res-bput-syllabus-pdf',
        spaceId: BPUT_5TH_SEM_SPACE_ID,
        title: 'Official BPUT 5th Semester Syllabus PDF (All 6 Subjects)',
        kind: 'file',
        subject: 'All Subjects',
        authorId: 'mod-bput-1',
        authorName: 'Prof. S. Mohapatra',
        createdAt: isoHoursAgo(24),
        summary: 'Attached 6-page official syllabus PDF covering CSPC2007, CSPC3001, CSPC3002, CSPC3003, HSHS3002, and MCMC3001.',
        url: BPUT_5TH_SEM_SYLLABUS_PDF,
        fileMeta: '5th_semester_syllabus_b6636d7d.pdf · 6 pages',
      },
      {
        id: 'res-bput-official-link',
        spaceId: BPUT_5TH_SEM_SPACE_ID,
        title: 'BPUT Official Website & Syllabus Portal',
        kind: 'link',
        subject: 'University Portal',
        authorId: 'mod-bput-1',
        authorName: 'Prof. S. Mohapatra',
        createdAt: isoHoursAgo(24),
        summary: 'Official Biju Patnaik University of Technology portal for notices, academic calendar, and verified syllabus updates.',
        url: 'https://www.bput.ac.in/syllabus.html',
      },
      {
        id: 'res-bput-pyq-pdf',
        spaceId: BPUT_5TH_SEM_SPACE_ID,
        title: 'BPUT Previous Year Question Papers (PDF Archive)',
        kind: 'link',
        subject: 'PYQ Papers',
        authorId: 'peer-rohan',
        authorName: 'Rohan Nayak',
        createdAt: isoHoursAgo(20),
        summary: 'Download semester-wise previous year BPUT question paper PDFs. Always cross-check subject codes against the syllabus PDF.',
        url: 'https://www.bputonline.com/',
        fileMeta: 'External PYQ PDF Index',
      },
      {
        id: 'res-nptel-link',
        spaceId: BPUT_5TH_SEM_SPACE_ID,
        title: 'NPTEL Core CSE Video Course Directory',
        kind: 'link',
        subject: 'All Subjects',
        authorId: 'peer-priya',
        authorName: 'Priya Das',
        createdAt: isoHoursAgo(16),
        summary: 'Free IIT lecture series for Computer Networks, TOC, Operating Systems, and AI/ML.',
        url: 'https://nptel.ac.in/courses',
      },
      ...createBput5thSemVideos(BPUT_5TH_SEM_SPACE_ID, isoHoursAgo),
    ],
  };
}

export function createBput5thSemConversation(): Conversation {
  return {
    id: BPUT_5TH_SEM_CONV_ID,
    kind: 'community',
    title: 'BPUT 5th semester exam guide',
    subtitle: 'Global Space · 248 students',
    spaceId: BPUT_5TH_SEM_SPACE_ID,
    avatarColor: '#6647f0',
    unreadCount: 0,
    pinned: true,
    archived: false,
    muted: false,
    lastMessagePreview: 'All 6 subject syllabi from the official PDF are uploaded inside!',
    lastMessageAt: isoHoursAgo(2),
  };
}

export function createBput5thSemMessages(): ChatMessage[] {
  return [
    {
      id: 'bput-msg-1',
      conversationId: BPUT_5TH_SEM_CONV_ID,
      senderId: 'mod-bput-1',
      senderName: 'Prof. S. Mohapatra',
      senderColor: '#6647f0',
      content: 'Welcome to the BPUT 5th semester exam guide! All 6 subject syllabi (CN, TOC, OS, AI/ML, ED, Env Engg) from the attached PDF are organized module-wise in the Syllabus tab.',
      createdAt: isoHoursAgo(5),
      reactions: { '🙌': ['peer-rohan', 'peer-priya'] },
      starredBy: [],
      status: 'read',
    },
    {
      id: 'bput-msg-2',
      conversationId: BPUT_5TH_SEM_CONV_ID,
      senderId: 'peer-rohan',
      senderName: 'Rohan Nayak',
      senderColor: '#2563EB',
      content: 'I added high-priority revision notes for CN subnetting, TCP handshake, and Banker’s Algorithm. Check the Quizzes tab for the combined 6-subject mock!',
      createdAt: isoHoursAgo(2),
      reactions: { '🔥': ['peer-priya'] },
      starredBy: [],
      status: 'read',
    },
  ];
}
