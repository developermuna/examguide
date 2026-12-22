import type { SpacePYQItem } from '../types/studyorbit';
import type { YearQuestionPaper } from '../lib/questionPaperPdf';
import { buildStructuredPyqAnswer } from './pyqDiagramAnswers';

const YEARS = ['2024', '2023', '2022'] as const;

interface SubjectPaperBlueprint {
  code: string;
  subject: string;
  modules: Array<{
    label: string;
    shortQs: [string, string, string];
    longQs: [string, string, string];
    orQs: [string, string, string];
  }>;
}

const BLUEPRINTS: SubjectPaperBlueprint[] = [
  {
    code: 'CSPC2007',
    subject: 'Computer Networks',
    modules: [
      {
        label: 'Module I',
        shortQs: [
          'Differentiate between OSI and TCP/IP reference models in two key points.',
          'Define attenuation, distortion, and noise in physical signal transmission.',
          'State Nyquist bit-rate formula and Shannon channel capacity formula.',
        ],
        longQs: [
          'Explain all 7 layers of the OSI reference model with the primary functions and PDU of each layer.',
          'Compare guided transmission media (twisted pair, coaxial cable, optical fibre) with diagrams and applications.',
          'Calculate the maximum data rate for a 4 kHz channel (noiseless with 8 levels, and noisy with SNR 20 dB) and explain transmission impairments.',
        ],
        orQs: [
          'Compare analog and digital signals and explain Manchester vs Differential Manchester encoding.',
          'Describe the structure and working of optical fibre using total internal reflection.',
          'Compare Star, Bus, Ring, and Mesh topologies on cost, reliability, and scalability.',
        ],
      },
      {
        label: 'Module II',
        shortQs: [
          'Why is framing required in the Data Link Layer?',
          'Compare the maximum throughput of Pure ALOHA and Slotted ALOHA.',
          'State the maximum sender window size for Go-Back-N and Selective Repeat with m-bit sequence numbers.',
        ],
        longQs: [
          'Explain CRC error detection with a solved numerical example for message 110101 and generator 1011.',
          'Compare Stop-and-Wait, Go-Back-N, and Selective Repeat ARQ protocols with neat sequence diagrams.',
          'Explain CSMA/CD in wired Ethernet and CSMA/CA in IEEE 802.11 Wi-Fi with working steps.',
        ],
        orQs: [
          'Differentiate between Flow Control and Error Control at the Data Link Layer.',
          'Explain Hamming code single-bit error correction with a suitable example.',
          'Compare channel partitioning, random access, and controlled access MAC protocols.',
        ],
      },
      {
        label: 'Module III',
        shortQs: [
          'What is the count-to-infinity problem in Distance Vector Routing?',
          'Differentiate between a Layer-2 Switch and a Layer-3 Router.',
          'Define jitter and throughput in Quality of Service (QoS).',
        ],
        longQs: [
          'Explain Dijkstra’s shortest path (Link State) routing algorithm and compare it with Distance Vector Routing.',
          'Explain Leaky Bucket and Token Bucket congestion control algorithms with neat diagrams.',
          'Describe connecting devices: Repeater, Hub, Bridge, Switch, Router, and Gateway with OSI layer mapping.',
        ],
        orQs: [
          'Explain the Spanning Tree Protocol (STP) and how learning bridges avoid forwarding loops.',
          'Differentiate between FDM, WDM, and Synchronous/Statistical TDM multiplexing.',
          'Explain Hierarchical, Broadcast, and Multicast routing concepts.',
        ],
      },
      {
        label: 'Module IV',
        shortQs: [
          'How many usable host IP addresses are available in a /26 IPv4 subnet?',
          'State the purpose of ARP and ICMP protocols.',
          'Write the 4-step DHCP DORA message exchange.',
        ],
        longQs: [
          'Differentiate IPv4 and IPv6 packet formats and explain why IPv6 uses a fixed 40-byte base header.',
          'Explain the TCP 3-way handshake, connection termination, and TCP Congestion Control (Slow Start, Congestion Avoidance, Fast Recovery).',
          'Solve a CIDR subnetting problem splitting 192.168.10.0/24 into 4 equal subnets (network ID, broadcast ID, usable range).',
        ],
        orQs: [
          'Compare TCP and UDP headers, reliability, speed, and real-world applications.',
          'Explain ARP, RARP, ICMP, IGMP, and DHCP working in internetworking.',
          'Explain the TCP Sliding Window flow control mechanism with an example.',
        ],
      },
      {
        label: 'Module V',
        shortQs: [
          'Why does FTP use two separate TCP connections (ports 20 and 21)?',
          'Differentiate between POP3 and IMAP email retrieval protocols.',
          'What does HTTP status code 404 and 500 indicate?',
        ],
        longQs: [
          'Explain the Domain Name System (DNS) hierarchy and iterative vs recursive name resolution.',
          'Explain Electronic Mail architecture covering SMTP, MIME, POP3, and IMAP with a neat block diagram.',
          'Compare HTTP/HTTPS request-response structure, persistent vs non-persistent connections, and TELNET vs SSH.',
        ],
        orQs: [
          'Explain the client-server model and standard application-layer services.',
          'Describe the complete working of FTP active and passive transfer modes.',
          'Explain HTTP headers, cookies, and web caching basics.',
        ],
      },
    ],
  },
  {
    code: 'CSPC3001',
    subject: 'Theory of Computation',
    modules: [
      {
        label: 'Module I',
        shortQs: [
          'Differentiate between ∅ (empty language) and {ε} (language with empty string).',
          'Give the formal 5-tuple definition of a Deterministic Finite Automaton (DFA).',
          'State the key difference between a Moore machine and a Mealy machine.',
        ],
        longQs: [
          'Design a DFA over {0, 1} accepting all strings divisible by 3 (and show state transition table & diagram).',
          'Convert the given ε-NFA into an equivalent DFA using ε-closure and subset construction.',
          'Minimize the states of a finite automaton using the table-filling / equivalence partitioning method.',
        ],
        orQs: [
          'Convert a Moore machine outputting residue mod 3 into an equivalent Mealy machine.',
          'Compare DFA, NFA, and ε-NFA on transition functions, determinism, and expressive power.',
          'Design a DFA accepting binary strings ending with “010”.',
        ],
      },
      {
        label: 'Module II',
        shortQs: [
          'State Arden’s Theorem with its necessary condition.',
          'Write a regular expression for binary strings with an even number of 0s.',
          'Name any four closure properties of regular languages.',
        ],
        longQs: [
          'State the Pumping Lemma for Regular Languages and prove that L = {a^n b^n | n ≥ 0} is NOT regular.',
          'Find the regular expression equivalent to a given 3-state DFA using Arden’s Theorem.',
          'Convert a regular expression (0+1)*1(0+1) into an ε-NFA using Thompson’s construction and simplify.',
        ],
        orQs: [
          'Prove that L = {a^p | p is prime} is not a regular language.',
          'Compare Right-Linear and Left-Linear grammars with conversion steps to Finite Automata.',
          'Prove that regular languages are closed under union, concatenation, complement, and intersection.',
        ],
      },
      {
        label: 'Module III',
        shortQs: [
          'When is a Context-Free Grammar (CFG) called ambiguous?',
          'Write the exact production rules allowed in Chomsky Normal Form (CNF).',
          'Compare DPDA and NPDA in terms of expressive power.',
        ],
        longQs: [
          'Simplify the given CFG (eliminate ε-productions, unit productions, and useless symbols) and convert to CNF.',
          'Design a Pushdown Automaton (PDA) accepting L = {a^n b^n | n ≥ 1} by empty stack and trace “aabb”.',
          'State the Pumping Lemma for CFLs and prove that L = {a^n b^n c^n | n ≥ 0} is not context-free.',
        ],
        orQs: [
          'Convert a simplified CFG into Greibach Normal Form (GNF) step by step.',
          'Design a PDA for odd/even palindromes {w c w^R} over {a, b}.',
          'Show leftmost derivation, rightmost derivation, and parse tree for an ambiguous arithmetic grammar.',
        ],
      },
      {
        label: 'Module IV',
        shortQs: [
          'State the Church–Turing Thesis in two sentences.',
          'Differentiate between Recursive (decidable) and Recursively Enumerable languages.',
          'What is a Linear Bounded Automaton (LBA)?',
        ],
        longQs: [
          'Design a Turing Machine accepting L = {a^n b^n c^n | n ≥ 1} with state table and tape trace.',
          'Prove that the Halting Problem of Turing Machines is undecidable using diagonalization.',
          'Explain mapping reducibility (A ≤_m B) and Rice’s Theorem with suitable undecidable examples.',
        ],
        orQs: [
          'Explain multi-tape and nondeterministic Turing Machine variants and prove equivalence to single-tape TMs.',
          'Prove that a language L is decidable iff both L and L’ are recursively enumerable.',
          'Design a Turing Machine that computes binary increment (adds 1 to a binary string).',
        ],
      },
      {
        label: 'Module V',
        shortQs: [
          'List all 4 language types in the Chomsky Hierarchy with their corresponding automata.',
          'Differentiate between complexity classes P and NP.',
          'Define NP-Hard vs NP-Complete problems.',
        ],
        longQs: [
          'Explain the complete Chomsky Hierarchy (Types 0, 1, 2, 3) with grammar restrictions, machines, and examples.',
          'Explain P, NP, NP-Complete, NP-Hard, polynomial-time reductions, and the Cook–Levin theorem.',
          'Discuss classical NP-Complete problems (SAT, 3-SAT, Clique, Vertex Cover, TSP) and their relationships.',
        ],
        orQs: [
          'Explain time and space complexity measurement on deterministic vs nondeterministic Turing Machines.',
          'Show how verifying a certificate relates NP to deterministic polynomial-time verifiers.',
          'Draw and explain the inclusion diagram of Regular, CFL, CSL, Recursive, and RE languages.',
        ],
      },
    ],
  },
  {
    code: 'CSPC3002',
    subject: 'Operating Systems',
    modules: [
      {
        label: 'Module I',
        shortQs: [
          'Differentiate between multiprogramming and time-sharing operating systems.',
          'What is a Process Control Block (PCB)? List four fields stored in it.',
          'Define the convoy effect in FCFS CPU scheduling.',
        ],
        longQs: [
          'Compare FCFS, SJF, SRTF, Priority, and Round Robin scheduling. Calculate average WT & TAT for a given 4-process set.',
          'Explain the 5-state process lifecycle, context switching, zombie vs orphan processes, and IPC methods.',
          'Compare Monolithic, Layered, and Microkernel OS architectures with multithreading models (1:1, M:1, M:M).',
        ],
        orQs: [
          'Explain dual-mode operation (user vs kernel mode) and how system calls execute safely.',
          'Solve a Round Robin (q = 2 ms) scheduling problem with Gantt chart and waiting time.',
          'Compare threads vs processes on shared memory, overhead, and isolation.',
        ],
      },
      {
        label: 'Module II',
        shortQs: [
          'List the three mandatory requirements for solving the Critical Section problem.',
          'State the four Coffman conditions necessary for deadlock.',
          'Define Need[i] formula in Banker’s Algorithm.',
        ],
        longQs: [
          'Explain the Banker’s Algorithm for deadlock avoidance and solve a safe-sequence numerical with 5 processes and 3 resources.',
          'Explain Semaphores and solve the Bounded-Buffer (Producer-Consumer) and Dining Philosophers problems.',
          'Explain Peterson’s solution for 2-process synchronization and compare mutex locks, spinlocks, and monitors.',
        ],
        orQs: [
          'Explain deadlock prevention, avoidance, detection, and recovery strategies in detail.',
          'Solve the Readers-Writers classical synchronization problem using semaphores.',
          'Explain Resource Allocation Graph (RAG) cycle rules for single-instance vs multi-instance resources.',
        ],
      },
      {
        label: 'Module III',
        shortQs: [
          'Differentiate between internal and external fragmentation.',
          'What is the purpose of a Translation Lookaside Buffer (TLB)?',
          'Define Belady’s Anomaly and name one algorithm that suffers from it.',
        ],
        longQs: [
          'Given reference string 7,0,1,2,0,3,0,4,2,3,0,3,2 with 3 frames, compare page faults using FIFO, LRU, and Optimal.',
          'Explain Paging with hardware TLB address translation and calculate Effective Access Time (EAT).',
          'Explain Thrashing, its causes, CPU utilization curve, and prevention using the Working-Set Model.',
        ],
        orQs: [
          'Compare Paging and Segmentation with neat address-translation diagrams.',
          'Explain Demand Paging and step-by-step page fault handling in the OS kernel.',
          'Compare First-Fit, Best-Fit, and Worst-Fit contiguous memory allocation strategies.',
        ],
      },
      {
        label: 'Module IV',
        shortQs: [
          'Write the three components of magnetic disk access time.',
          'Differentiate between RAID 0, RAID 1, and RAID 5.',
          'What is DMA (Direct Memory Access)?',
        ],
        longQs: [
          'Given queue 98, 183, 37, 122, 14, 124, 65, 67 starting at head 53 (0–199), compute total head movement for FCFS, SSTF, SCAN, and C-SCAN.',
          'Compare Contiguous, Linked, and Indexed file allocation methods with diagrams and trade-offs.',
          'Explain the kernel I/O subsystem: polling vs interrupts vs DMA, buffering, caching, and spooling.',
        ],
        orQs: [
          'Explain LOOK and C-LOOK disk scheduling algorithms and compare them with SCAN/C-SCAN.',
          'Describe Unix inode structure and free-space management techniques (bit vector, linked list).',
          'Explain swap-space management and disk formatting/bad-block handling.',
        ],
      },
      {
        label: 'Module V',
        shortQs: [
          'Differentiate between Hard and Soft Real-Time Operating Systems.',
          'Define location transparency in a distributed system.',
          'What is priority inversion in RTOS?',
        ],
        longQs: [
          'Explain Distributed Operating Systems architecture, goals, transparency types, and design challenges.',
          'Explain Distributed File Systems (DFS), NFS architecture, client caching, and replica consistency.',
          'Compare Rate-Monotonic Scheduling (RMS) and Earliest Deadline First (EDF) in Real-Time Systems.',
        ],
        orQs: [
          'Explain Remote Procedure Call (RPC) execution flow and failure handling.',
          'Describe fault tolerance, replication, and Lamport logical clocks in distributed systems.',
          'Compare general-purpose OS with Hard/Soft RTOS on determinism and interrupt latency.',
        ],
      },
    ],
  },
  {
    code: 'CSPC3003',
    subject: 'Artificial Intelligence & Machine Learning',
    modules: [
      {
        label: 'Module I',
        shortQs: [
          'Expand PEAS and write the PEAS description for an autonomous taxi.',
          'Define an admissible heuristic in A* search.',
          'Differentiate between uninformed and informed search with one example each.',
        ],
        longQs: [
          'Explain A* Search algorithm with f(n) = g(n) + h(n), admissibility, optimality, and trace a weighted graph example.',
          'Compare BFS, DFS, UCS, and Iterative Deepening DFS (IDDFS) on completeness, optimality, time, and space.',
          'Formulate the N-Queens / Map Coloring problem as a Constraint Satisfaction Problem (CSP) and explain MRV & forward checking.',
        ],
        orQs: [
          'Classify Intelligent Agent types: simple reflex, model-based, goal-based, utility-based, and learning agents.',
          'Compare Greedy Best-First Search with A* Search with an example.',
          'Explain task environment properties (observable, deterministic, episodic, static, discrete).',
        ],
      },
      {
        label: 'Module II',
        shortQs: [
          'When does Alpha-Beta pruning cut off a search branch?',
          'State Modus Ponens and define a Horn Clause.',
          'Differentiate between Forward Chaining and Backward Chaining.',
        ],
        longQs: [
          'Explain the Mini-Max algorithm and demonstrate Alpha-Beta pruning on a 3-level game tree showing pruned nodes.',
          'Explain First-Order Logic (FOL), Unification (MGU), and prove a conclusion using Resolution Refutation.',
          'Compare Forward Chaining vs Backward Chaining in Knowledge-Based Agents with a rule-set trace.',
        ],
        orQs: [
          'Explain the steps to convert any First-Order Logic sentence into Conjunctive Normal Form (CNF).',
          'Compare Propositional Logic and First-Order Logic with examples.',
          'Explain how move ordering affects Alpha-Beta pruning efficiency.',
        ],
      },
      {
        label: 'Module III',
        shortQs: [
          'State Bayes’ Theorem with all four terms labelled.',
          'What is stored in a Conditional Probability Table (CPT)?',
          'Name the two primary components of an Expert System.',
        ],
        longQs: [
          'Explain Bayesian Networks (DAG + CPT) and calculate a joint/conditional probability using a neat medical or alarm example.',
          'Explain Expert System architecture (Knowledge Base, Inference Engine, Explanation Facility, Shells) and MYCIN.',
          'Explain Markov Models, Hidden Markov Models (HMMs), and the Viterbi decoding idea.',
        ],
        orQs: [
          'Solve a numerical problem using Bayes’ Rule for disease diagnosis given false-positive rates.',
          'Compare rule-based certainty factors and probabilistic Bayesian reasoning.',
          'Describe the knowledge acquisition lifecycle in building an expert system.',
        ],
      },
      {
        label: 'Module IV',
        shortQs: [
          'Differentiate between Rote Learning and Inductive Learning.',
          'State Ockham’s Razor in machine learning.',
          'What is the key idea of Explanation-Based Learning (EBL)?',
        ],
        longQs: [
          'Explain Learning from Examples: Inductive Learning, Version Spaces, and the Candidate-Elimination algorithm.',
          'Compare Inductive Learning, Deductive Explanation-Based Learning (EBL), and Learning by Taking Advice.',
          'Explain Statistical Learning concepts: Maximum Likelihood Estimation (MLE), MAP estimation, and EM algorithm.',
        ],
        orQs: [
          'Explain how domain theory reduces sample complexity in Explanation-Based Learning.',
          'Describe learning in problem solving using macro-operators and chunking.',
          'Compare MLE and MAP with respect to prior knowledge and overfitting.',
        ],
      },
      {
        label: 'Module V',
        shortQs: [
          'Differentiate between Overfitting and Underfitting.',
          'Write the formulas for Precision, Recall, and F1-score.',
          'Compare Supervised, Unsupervised, and Reinforcement Learning.',
        ],
        longQs: [
          'Explain Decision Tree learning (Entropy & Information Gain) and compute the root split for a small tabular dataset.',
          'Compare Linear Regression, Logistic Regression (Sigmoid), KNN, SVM (Kernel trick), and Naïve Bayes.',
          'Explain K-Means clustering, PCA dimensionality reduction, Random Forest ensembles, and Neural Network backpropagation.',
        ],
        orQs: [
          'Explain Bias-Variance trade-off and cross-validation techniques to reduce overfitting.',
          'Draw a Confusion Matrix and compute Accuracy, Precision, Recall, and F1-score from given counts.',
          'Compare Bagging (Random Forest) vs Boosting ensemble learning methods.',
        ],
      },
    ],
  },
  {
    code: 'HSHS3002',
    subject: 'Entrepreneurship Development',
    modules: [
      {
        label: 'Module I',
        shortQs: [
          'Differentiate between an Entrepreneur and an Intrapreneur.',
          'Name the four types of entrepreneurs per Clarence Danhof.',
          'State McClelland’s Need for Achievement (n-Ach) theory briefly.',
        ],
        longQs: [
          'Define Entrepreneurship. Explain its nature, characteristics, and vital role in economic development.',
          'Classify Entrepreneurs (Innovative, Imitative, Fabian, Drone, Social, Women) with real-world examples.',
          'Explain entrepreneurial traits, skills, motivation factors (push vs pull), and personality development.',
        ],
        orQs: [
          'Compare Entrepreneurship vs Wage Employment and explain key barriers faced by young founders.',
          'Explain Schumpeter’s innovation theory and how EDPs build entrepreneurial skills.',
          'Discuss major psychological and socio-economic factors shaping entrepreneurial motivation.',
        ],
      },
      {
        label: 'Module II',
        shortQs: [
          'Define a Business Incubator and list two services it offers.',
          'In which year was the Environment (Protection) Act enacted in India?',
          'List four factors affecting industrial location selection.',
        ],
        longQs: [
          'Explain the steps involved in identifying a business opportunity and converting it into a real enterprise.',
          'Describe the complete procedure to set up a Small-Scale Enterprise (MSME), including feasibility study and DPR.',
          'Explain India’s Industrial Policies (1948, 1956, and 1991 LPG reforms) and key provisions of the Environment (Protection) Act, 1986.',
        ],
        orQs: [
          'Explain Startups, seed funding, business incubation, and Startup India initiatives.',
          'Discuss major environmental problems caused by industries and role of CPCB/SPCB regulations.',
          'Explain SWOT analysis in evaluating a new venture idea.',
        ],
      },
      {
        label: 'Module III',
        shortQs: [
          'Write the formula for Net Working Capital and Break-Even Point.',
          'List the 4 Ps of the Marketing Mix.',
          'Expand SIDBI and DIC.',
        ],
        longQs: [
          'Explain Working Capital Management, factors determining working capital needs, and core financial statements (Balance Sheet & P&L).',
          'Explain Marketing Management for small enterprises: segmentation, 4 Ps, pricing, and promotion strategies.',
          'Describe Central and State Government incentives, subsidies, and institutional support (SIDBI, DIC, NSIC, MSME).',
        ],
        orQs: [
          'Explain Human Resource Management functions and key Indian Labour Laws affecting small units.',
          'Describe Break-Even Analysis with a neat diagram and practical decision value.',
          'Explain sources of short-term and long-term finance for MSMEs.',
        ],
      },
      {
        label: 'Module IV',
        shortQs: [
          'Define Industrial Sickness in Small-Scale Industries (SSIs).',
          'Give two early warning symptoms of industrial sickness.',
          'Differentiate between internal and external causes of sickness.',
        ],
        longQs: [
          'Explain the major internal and external causes of sickness in Small-Scale Industries with practical examples.',
          'Describe the early symptoms, diagnostic ratios, and step-by-step cures/turnaround strategies for sick units.',
          'Critically evaluate the role of Commercial Banks, SIDBI, and Government policies in reviving sick industries.',
        ],
        orQs: [
          'Explain the viability study procedure performed before rehabilitating a sick SSI unit.',
          'Discuss how poor working capital planning and obsolete technology trigger industrial sickness.',
          'Explain preventive measures entrepreneurs can adopt to avoid sickness early.',
        ],
      },
    ],
  },
  {
    code: 'MCMC3001',
    subject: 'Environmental Engineering',
    modules: [
      {
        label: 'Module I',
        shortQs: [
          'Write the desirable drinking water pH and fluoride limit per BIS (IS 10500).',
          'Define turbidity and name its measurement unit.',
          'What is the function of a non-return (check) valve in water supply?',
        ],
        longQs: [
          'Draw the flowsheet of a conventional surface water treatment plant and explain aeration, coagulation-flocculation, sedimentation, filtration, and disinfection.',
          'Compare Slow Sand Filters and Rapid Sand Filters on rate, media, cleaning, Schmutzdecke, and efficiency.',
          'Explain water demand estimation, factors affecting per-capita demand, and distribution layouts (Dead-end, Grid-iron, Ring, Radial).',
        ],
        orQs: [
          'Explain advanced water treatment processes: Activated Carbon Adsorption, Ion Exchange, and Reverse Osmosis (RO).',
          'Describe chlorination chemistry, breakpoint chlorination curve, and residual chlorine importance.',
          'Explain water quality standards, indices, and Water Safety Plans.',
        ],
      },
      {
        label: 'Module II',
        shortQs: [
          'Differentiate between sewage and sullage.',
          'Expand BOD₅ and explain why COD is greater than or equal to BOD.',
          'What is self-cleansing velocity in sewers?',
        ],
        longQs: [
          'Explain the Activated Sludge Process (ASP) and Trickling Filter with neat flow diagrams and compare suspended vs attached growth.',
          'Explain domestic sewage vs stormwater quantity, flow variations, sewer design parameters, and sewerage appurtenances (manholes, traps).',
          'Explain anaerobic sludge digestion, biogas recovery, and India’s National River Cleaning Plans (Ganga Action Plan / Namami Gange).',
        ],
        orQs: [
          'Describe primary, secondary, and tertiary wastewater treatment stages and recycling benefits.',
          'Compare separate, combined, and partially separate sewerage systems.',
          'Explain environmental impacts of improper sewage disposal on rivers and dissolved oxygen sag.',
        ],
      },
      {
        label: 'Module III',
        shortQs: [
          'Why is Carbon Monoxide (CO) dangerous to human blood?',
          'Differentiate between PM₁₀ and PM₂.₅.',
          'Name the two primary gases responsible for acid rain.',
        ],
        longQs: [
          'Explain the construction, working principle, efficiency, and limitations of Electrostatic Precipitators (ESP), Cyclone Separators, and Wet Scrubbers.',
          'Classify primary and secondary air pollutants, combustion chemistry, automobile pollution, and health/urban impacts.',
          'Explain ambient air quality monitoring (High Volume Sampler), Air Quality Index (AQI), and national air quality standards.',
        ],
        orQs: [
          'Explain baghouse filters, gravitational settling chambers, and catalytic converters for pollution control.',
          'Discuss the effect of fuel quality, desulphurisation, and operating conditions on emissions.',
          'Explain photochemical smog formation and occupational air hazard controls.',
        ],
      },
      {
        label: 'Module IV',
        shortQs: [
          'Define decibel (dB) and explain A-weighting (dBA).',
          'What is leachate in a sanitary landfill?',
          'State the colour-coded bins used for wet and dry municipal solid waste.',
        ],
        longQs: [
          'Explain Integrated Solid Waste Management (ISWM) hierarchy: source reduction, segregation, collection, transport, recycling, composting, and disposal.',
          'Compare Sanitary Landfilling, Composting, Vermicomposting, Incineration, and Pyrolysis for MSW treatment.',
          'Explain biomedical waste, construction waste, e-waste, and hazardous waste management with regulatory schedules.',
        ],
        orQs: [
          'Explain noise pollution sources, health effects, measurement, and control at source, path, and receiver.',
          'Describe sanitary landfill design features preventing groundwater contamination and capturing methane.',
          'Explain physical and chemical characterization of Municipal Solid Waste.',
        ],
      },
    ],
  },
];

const SESSION_BY_YEAR: Record<(typeof YEARS)[number], string> = {
  '2024': 'Odd Semester 2024–25',
  '2023': 'Odd Semester 2023–24',
  '2022': 'Odd Semester 2022–23',
};

/**
 * Generates 18 complete BPUT 5th-semester year-based Question Papers
 * (2024, 2023, 2022 × all 6 subjects) for live PDF viewing & download.
 */
export function createBput5thSemYearPapers(): YearQuestionPaper[] {
  const papers: YearQuestionPaper[] = [];

  for (const bp of BLUEPRINTS) {
    YEARS.forEach((year, yIdx) => {
      const partA = bp.modules.flatMap((mod, mIdx) => {
        const q1 = mod.shortQs[(yIdx + mIdx) % mod.shortQs.length];
        const q2 = mod.shortQs[(yIdx + mIdx + 1) % mod.shortQs.length];
        return [
          { no: '', text: q1, marks: 2, module: mod.label },
          { no: '', text: q2, marks: 2, module: mod.label },
        ];
      }).slice(0, 10);

      // Pad to 10 short questions if subject has 4 modules (ED / ENV)
      if (partA.length < 10) {
        const extraMods = bp.modules.slice(0, 10 - partA.length);
        for (const em of extraMods) {
          partA.push({
            no: '',
            text: em.shortQs[(yIdx + 2) % em.shortQs.length],
            marks: 2,
            module: em.label,
          });
        }
      }
      partA.forEach((item, idx) => {
        item.no = `Q1(${String.fromCharCode(97 + idx)})`;
      });

      const partB = bp.modules.map((mod, mIdx) => ({
        no: `Q${mIdx + 2}`,
        module: mod.label,
        a: mod.longQs[(yIdx + mIdx) % mod.longQs.length],
        aMarks: 10,
        orText: mod.orQs[(yIdx + mIdx) % mod.orQs.length],
      }));

      // If 4 modules, add a 5th combined synthesis question for full 5×10 = 50 marks layout
      if (partB.length < 5) {
        partB.push({
          no: `Q${partB.length + 2}`,
          module: 'Modules I–IV Combined',
          a: `Write short exam notes on any two core topics from ${bp.subject} (${bp.modules[0].label} & ${bp.modules[bp.modules.length - 1].label}).`,
          aMarks: 10,
          orText: `Discuss a real-world engineering case study applying principles from ${bp.modules[1].label} and ${bp.modules[2].label}.`,
        });
      }

      papers.push({
        id: `paper-${bp.code.toLowerCase()}-${year}`,
        year,
        session: SESSION_BY_YEAR[year],
        subject: bp.subject,
        courseCode: bp.code,
        semester: '5th Semester',
        branch: 'B.Tech (CSE)',
        duration: '3 Hours',
        fullMarks: 70,
        instructions: [
          'Answer all questions from Part – A (each carries 2 marks).',
          'Answer any FIVE questions from Part – B (each carries 10 marks).',
          'Figures in the right-hand margin indicate full marks. Draw neat labelled diagrams wherever required.',
          'This is a syllabus-aligned reconstructed practice paper prepared from BPUT 5th-semester exam patterns.',
        ],
        partA,
        partB,
      });
    });
  }

  return papers;
}

/**
 * Generates year-based PYQ items (2024, 2023, 2022) mapped to exact modules
 * across all 6 subjects so PYQ -> Subject -> Module and Year filtering work cleanly.
 */
export function createYearBasedPyqItems(): SpacePYQItem[] {
  const items: SpacePYQItem[] = [];
  for (const bp of BLUEPRINTS) {
    YEARS.forEach((year, yIdx) => {
      bp.modules.forEach((mod, mIdx) => {
        const paperId = `paper-${bp.code.toLowerCase()}-${year}`;
        const qLong = mod.longQs[(yIdx + mIdx) % mod.longQs.length];
        const qShort = mod.shortQs[(yIdx + mIdx) % mod.shortQs.length];
        items.push({
          id: `pyq-${bp.code.toLowerCase()}-${year}-m${mIdx + 1}`,
          year,
          subject: bp.subject,
          module: mod.label,
          marks: 10,
          question: qLong,
          answer: buildStructuredPyqAnswer({
            courseCode: bp.code,
            subject: bp.subject,
            moduleIndex: mIdx,
            moduleLabel: mod.label,
            year,
            session: SESSION_BY_YEAR[year],
            question: qLong,
            shortQuestion: qShort,
          }),
          paperPdfUrl: `#paper:${paperId}`,
          addedBy: `${year} Practice Paper`,
        });
      });
    });
  }
  return items;
}
