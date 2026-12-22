import type { SpaceQuizSet } from '../types/studyorbit';
import { createCoreCseExtraQuizzes } from './quizzes/coreCseQuizzes';
import { createAimlEdEnvExtraQuizzes } from './quizzes/aimlEdEnvQuizzes';

/**
 * 118 quiz sets containing 590+ module-wise MCQs
 * covering every single module across all 6 BPUT 5th-semester subjects,
 * plus combined mock exams.
 */
export function createBput5thSemQuizzes(): SpaceQuizSet[] {
  return [
    ...createCoreCseExtraQuizzes(),
    ...createAimlEdEnvExtraQuizzes(),
  {
    "id": "sq-cn-m1",
    "title": "CN — Module I: Networks & Physical Layer",
    "subject": "Computer Networks",
    "moduleLabel": "Module I",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "CSPC2007 · Mod I",
        "question": "How many layers are present in the OSI model?",
        "options": [
          "4",
          "5",
          "7",
          "8"
        ],
        "correctIndex": 2,
        "explanation": "OSI has seven layers."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which layer performs routing?",
        "options": [
          "Physical",
          "Network",
          "Transport",
          "Session"
        ],
        "correctIndex": 1,
        "explanation": "The Network Layer handles logical addressing and routing."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which theorem is used for a noiseless channel?",
        "options": [
          "Shannon",
          "Nyquist",
          "Fourier",
          "Newton"
        ],
        "correctIndex": 1,
        "explanation": "Nyquist theorem calculates the maximum bit rate of a noiseless channel."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which transmission medium uses light signals?",
        "options": [
          "Twisted pair",
          "Coaxial",
          "Optical fiber",
          "Radio"
        ],
        "correctIndex": 2,
        "explanation": "Optical fiber carries data using light."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which is a transmission impairment?",
        "options": [
          "Routing",
          "Attenuation",
          "Addressing",
          "Framing"
        ],
        "correctIndex": 1,
        "explanation": "Attenuation is the loss of signal strength."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which protocol suite is used by the Internet?",
        "options": [
          "OSI",
          "TCP/IP",
          "FTP only",
          "SMTP only"
        ],
        "correctIndex": 1,
        "explanation": "The Internet uses the TCP/IP protocol suite."
      }
    ]
  },
  {
    "id": "sq-cn-m2",
    "title": "CN — Module II: Data Link, CRC & MAC",
    "subject": "Computer Networks",
    "moduleLabel": "Module II",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "CSPC2007 · Mod II",
        "question": "Which layer is responsible for framing?",
        "options": [
          "Physical",
          "Data Link",
          "Network",
          "Transport"
        ],
        "correctIndex": 1,
        "explanation": "The Data Link Layer divides the bit stream into frames."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "In bit stuffing, when is a 0 inserted in the HDLC example?",
        "options": [
          "After three consecutive 1s",
          "After four consecutive 1s",
          "After five consecutive 1s",
          "After six consecutive 1s"
        ],
        "correctIndex": 2,
        "explanation": "A zero is inserted after five consecutive 1s."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "Which technique uses binary XOR division?",
        "options": [
          "Parity",
          "Checksum",
          "CRC",
          "Hamming distance"
        ],
        "correctIndex": 2,
        "explanation": "CRC uses modulo-2 binary division."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "Which protocol retransmits only lost frames?",
        "options": [
          "Go-Back-N",
          "Selective Repeat",
          "Pure ALOHA",
          "Simplex"
        ],
        "correctIndex": 1,
        "explanation": "Selective Repeat retransmits only missing or damaged frames."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "What is the maximum efficiency of Pure ALOHA?",
        "options": [
          "18.4%",
          "36.8%",
          "50%",
          "100%"
        ],
        "correctIndex": 0,
        "explanation": "Pure ALOHA maximum throughput is 1/(2e), approximately 18.4%."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "Which access method is commonly used in Wi-Fi?",
        "options": [
          "CSMA/CD",
          "CSMA/CA",
          "Token passing only",
          "Pure ALOHA"
        ],
        "correctIndex": 1,
        "explanation": "Wi-Fi uses CSMA/CA mechanisms."
      }
    ]
  },
  {
    "id": "sq-cn-m3",
    "title": "CN — Module III: Devices & Network Layer",
    "subject": "Computer Networks",
    "moduleLabel": "Module III",
    "scope": "module",
    "durationMinutes": 9,
    "questions": [
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which device works at the Network Layer?",
        "options": [
          "Hub",
          "Repeater",
          "Router",
          "Bridge"
        ],
        "correctIndex": 2,
        "explanation": "Router forwards packets using IP addresses."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which protocol prevents switching loops?",
        "options": [
          "HTTP",
          "STP",
          "FTP",
          "SMTP"
        ],
        "correctIndex": 1,
        "explanation": "Spanning Tree Protocol prevents Layer 2 switching loops."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which multiplexing technique uses different wavelengths?",
        "options": [
          "FDM",
          "TDM",
          "CDM",
          "WDM"
        ],
        "correctIndex": 3,
        "explanation": "WDM uses different light wavelengths in optical fiber."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which algorithm is used by Link State Routing?",
        "options": [
          "Dijkstra",
          "Bubble Sort",
          "Binary Search",
          "Round Robin"
        ],
        "correctIndex": 0,
        "explanation": "Link State protocols such as OSPF use Dijkstra's shortest path algorithm."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which routing protocol is an example of Distance Vector?",
        "options": [
          "BGP",
          "OSPF",
          "RIP",
          "HTTP"
        ],
        "correctIndex": 2,
        "explanation": "RIP is a Distance Vector routing protocol."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which algorithm allows controlled bursts using tokens?",
        "options": [
          "Leaky Bucket",
          "Token Bucket",
          "Flooding",
          "Dijkstra"
        ],
        "correctIndex": 1,
        "explanation": "Token Bucket permits bursts when sufficient tokens are available."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "What does jitter mean?",
        "options": [
          "Signal strength",
          "Variation in packet delay",
          "Bandwidth",
          "Packet size"
        ],
        "correctIndex": 1,
        "explanation": "Jitter is the variation in packet arrival delay."
      }
    ]
  },
  {
    "id": "sq-cn-m4",
    "title": "CN — Module IV: IPv4/IPv6, CIDR & TCP",
    "subject": "Computer Networks",
    "moduleLabel": "Module IV",
    "scope": "module",
    "durationMinutes": 10,
    "questions": [
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "How many bits are present in an IPv4 address?",
        "options": [
          "16 bits",
          "32 bits",
          "64 bits",
          "128 bits"
        ],
        "correctIndex": 1,
        "explanation": "IPv4 contains 32 bits."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "Which protocol converts IP address into MAC address?",
        "options": [
          "RARP",
          "DHCP",
          "ARP",
          "ICMP"
        ],
        "correctIndex": 2,
        "explanation": "ARP resolves an IPv4 address to a MAC address."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "What is the correct DHCP process?",
        "options": [
          "Offer, Discover, Request, Acknowledge",
          "Discover, Offer, Request, Acknowledge",
          "Request, Offer, Discover, Acknowledge",
          "Discover, Request, Acknowledge, Offer"
        ],
        "correctIndex": 1,
        "explanation": "DORA stands for Discover, Offer, Request and Acknowledge."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "What is the UDP header size?",
        "options": [
          "8 bytes",
          "20 bytes",
          "32 bytes",
          "40 bytes"
        ],
        "correctIndex": 0,
        "explanation": "UDP has four 16-bit fields, giving 8 bytes."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "Which protocol provides reliable and ordered delivery?",
        "options": [
          "UDP",
          "IP",
          "ARP",
          "TCP"
        ],
        "correctIndex": 3,
        "explanation": "TCP provides reliable, ordered byte-stream delivery."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "What is the correct TCP handshake?",
        "options": [
          "ACK, SYN, FIN",
          "SYN, SYN-ACK, ACK",
          "FIN, ACK, SYN",
          "SYN, ACK, FIN"
        ],
        "correctIndex": 1,
        "explanation": "TCP connection establishment uses SYN, SYN-ACK and ACK."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "Which TCP mechanism protects the receiver from overload?",
        "options": [
          "Routing",
          "Flow Control",
          "ARP",
          "CIDR"
        ],
        "correctIndex": 1,
        "explanation": "Flow control uses the receiver-advertised window."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "What does jitter mean?",
        "options": [
          "Packet size",
          "Bandwidth",
          "Variation in packet delay",
          "IP address"
        ],
        "correctIndex": 2,
        "explanation": "Jitter is variation in packet delay."
      }
    ]
  },
  {
    "id": "sq-cn-m5",
    "title": "CN — Module V: Application Layer",
    "subject": "Computer Networks",
    "moduleLabel": "Module V",
    "scope": "module",
    "durationMinutes": 10,
    "questions": [
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which is the topmost layer of the OSI model?",
        "options": [
          "Network",
          "Transport",
          "Application",
          "Data Link"
        ],
        "correctIndex": 2,
        "explanation": "Application Layer is the seventh and topmost OSI layer."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which protocol is used for web browsing?",
        "options": [
          "FTP",
          "HTTP",
          "TELNET",
          "SMTP"
        ],
        "correctIndex": 1,
        "explanation": "HTTP transfers web resources between clients and servers."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which protocol is used to send emails?",
        "options": [
          "POP3",
          "IMAP",
          "SMTP",
          "DNS"
        ],
        "correctIndex": 2,
        "explanation": "SMTP is used to send email."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which protocol translates domain names into IP addresses?",
        "options": [
          "FTP",
          "DNS",
          "HTTP",
          "TELNET"
        ],
        "correctIndex": 1,
        "explanation": "DNS resolves domain names to IP addresses."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "What is the default TELNET port?",
        "options": [
          "21",
          "23",
          "25",
          "53"
        ],
        "correctIndex": 1,
        "explanation": "TELNET commonly uses TCP port 23."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which protocol is used for file transfer?",
        "options": [
          "FTP",
          "SMTP",
          "DNS",
          "IMAP"
        ],
        "correctIndex": 0,
        "explanation": "FTP stands for File Transfer Protocol."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which email protocol synchronizes emails across devices?",
        "options": [
          "POP3",
          "SMTP",
          "IMAP",
          "FTP"
        ],
        "correctIndex": 2,
        "explanation": "IMAP synchronizes mailbox data with the server."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "What is the standard HTTP port?",
        "options": [
          "21",
          "23",
          "53",
          "80"
        ],
        "correctIndex": 3,
        "explanation": "HTTP commonly uses TCP port 80."
      }
    ]
  },
  {
    "id": "sq-ai-m1",
    "title": "AI/ML — Module I: Agents & Search",
    "subject": "Artificial Intelligence & Machine Learning",
    "moduleLabel": "Module I",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which data structure is used in BFS?",
        "options": [
          "Stack",
          "Queue",
          "Priority Queue",
          "Array"
        ],
        "correctIndex": 1,
        "explanation": "BFS uses Queue (FIFO) to explore nodes level by level."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which search algorithm uses f(n) = g(n) + h(n)?",
        "options": [
          "DFS",
          "BFS",
          "A*",
          "Greedy"
        ],
        "correctIndex": 2,
        "explanation": "A* combines actual path cost and estimated remaining cost."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "What are the three components of CSP?",
        "options": [
          "Agent, State, Goal",
          "Variables, Domains, Constraints",
          "Queue, Stack, Tree",
          "Input, Output, Process"
        ],
        "correctIndex": 1,
        "explanation": "CSP consists of variables, their possible domains and constraints."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which agent maintains an internal state?",
        "options": [
          "Simple Reflex",
          "Model-Based Reflex",
          "Goal-Based",
          "Utility-Based"
        ],
        "correctIndex": 1,
        "explanation": "A model-based reflex agent maintains an internal representation of the environment."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which algorithm always selects the lowest path cost node?",
        "options": [
          "DFS",
          "BFS",
          "Greedy",
          "UCS"
        ],
        "correctIndex": 3,
        "explanation": "Uniform Cost Search expands the node with the smallest accumulated path cost."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "What does a heuristic function estimate?",
        "options": [
          "Cost from start to current node",
          "Cost from current node to goal",
          "Total number of nodes",
          "Memory used"
        ],
        "correctIndex": 1,
        "explanation": "h(n) estimates the remaining cost from the current node to the goal."
      }
    ]
  },
  {
    "id": "sq-ai-m2",
    "title": "AI/ML — Module II: Game Playing & Logic",
    "subject": "Artificial Intelligence & Machine Learning",
    "moduleLabel": "Module II",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "CSPC3003 · Mod II",
        "question": "Which algorithm is used in two-player competitive games?",
        "options": [
          "BFS",
          "Mini-Max",
          "DFS",
          "UCS"
        ],
        "correctIndex": 1,
        "explanation": "Mini-Max selects the best move assuming both players play optimally."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "What is the pruning condition in Alpha-Beta?",
        "options": [
          "α = 0",
          "β = 0",
          "α ≥ β",
          "α < β"
        ],
        "correctIndex": 2,
        "explanation": "When alpha is greater than or equal to beta, further exploration can be stopped."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "Which quantifier means 'for all'?",
        "options": [
          "∃",
          "∀",
          "¬",
          "∧"
        ],
        "correctIndex": 1,
        "explanation": "Universal quantifier ∀ means for all."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "What is the purpose of unification?",
        "options": [
          "Find shortest path",
          "Match logical expressions",
          "Remove game branches",
          "Store images"
        ],
        "correctIndex": 1,
        "explanation": "Unification finds substitutions that make two expressions identical."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "Which chaining method is goal-driven?",
        "options": [
          "Forward",
          "Backward",
          "Both are data-driven",
          "Neither"
        ],
        "correctIndex": 1,
        "explanation": "Backward chaining starts with a goal and searches for supporting facts."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "What does CNF stand for?",
        "options": [
          "Common Number Form",
          "Conjunctive Normal Form",
          "Conditional Network Formula",
          "Computer Normal Function"
        ],
        "correctIndex": 1,
        "explanation": "CNF is an AND of clauses, where each clause is an OR of literals."
      }
    ]
  },
  {
    "id": "sq-ai-m3",
    "title": "AI/ML — Module III: Uncertainty & Expert Systems",
    "subject": "Artificial Intelligence & Machine Learning",
    "moduleLabel": "Module III",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "CSPC3003 · Mod III",
        "question": "Which formula is used to update probability using new evidence?",
        "options": [
          "Bayes' Rule",
          "Markov Rule",
          "Mini-Max",
          "Resolution"
        ],
        "correctIndex": 0,
        "explanation": "Bayes' Rule calculates posterior probability using prior probability and new evidence."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "What does a Bayesian Network use to represent relationships?",
        "options": [
          "Stacks",
          "Nodes and directed edges",
          "Queues",
          "Only tables"
        ],
        "correctIndex": 1,
        "explanation": "A Bayesian Network uses a directed acyclic graph and conditional probability tables."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "What is the Markov Property?",
        "options": [
          "Future depends on complete past",
          "Future depends only on current state",
          "Past depends on future",
          "All events are independent"
        ],
        "correctIndex": 1,
        "explanation": "The next state depends on the current state rather than the complete past history."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "What is the function of an inference engine?",
        "options": [
          "Collect data only",
          "Store images",
          "Apply rules to derive conclusions",
          "Create user accounts"
        ],
        "correctIndex": 2,
        "explanation": "The inference engine uses stored knowledge and rules to produce conclusions."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "What does an Expert System Shell normally lack?",
        "options": [
          "Inference engine",
          "User interface",
          "Domain-specific knowledge",
          "Software framework"
        ],
        "correctIndex": 2,
        "explanation": "A shell supplies the basic framework, but domain-specific knowledge must be added."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "Which explanation answers how a conclusion was reached?",
        "options": [
          "Why explanation",
          "How explanation",
          "Knowledge acquisition",
          "Markov explanation"
        ],
        "correctIndex": 1,
        "explanation": "How explanation describes the reasoning steps behind a conclusion."
      }
    ]
  },
  {
    "id": "sq-ai-m4",
    "title": "AI/ML — Module IV: Learning Methods",
    "subject": "Artificial Intelligence & Machine Learning",
    "moduleLabel": "Module IV",
    "scope": "module",
    "durationMinutes": 6,
    "questions": [
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which learning method stores previously solved problems?",
        "options": [
          "Induction",
          "Rote Learning",
          "Statistical Learning",
          "EBL"
        ],
        "correctIndex": 1,
        "explanation": "Rote learning stores and retrieves previously learned solutions."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which method learns from expert instructions?",
        "options": [
          "Learning by Taking Advice",
          "Induction",
          "Rote Learning",
          "Statistical Learning"
        ],
        "correctIndex": 0,
        "explanation": "It uses instructions or suggestions from an expert."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Specific examples to general rules is called?",
        "options": [
          "Deduction",
          "Rote Learning",
          "Induction",
          "Alpha-Beta"
        ],
        "correctIndex": 2,
        "explanation": "Induction generalizes from specific observations."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which method uses existing domain knowledge to explain an example?",
        "options": [
          "Statistical Learning",
          "EBL",
          "Rote Learning",
          "BFS"
        ],
        "correctIndex": 1,
        "explanation": "Explanation-Based Learning uses prior knowledge to explain and generalize."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which method improves through previous problem-solving attempts?",
        "options": [
          "Learning in Problem-Solving",
          "Rote Learning",
          "Taking Advice",
          "Induction"
        ],
        "correctIndex": 0,
        "explanation": "It learns from the results of previous attempts."
      }
    ]
  },
  {
    "id": "sq-ai-common",
    "title": "AI/ML — High-Priority Revision Quiz",
    "subject": "Artificial Intelligence & Machine Learning",
    "moduleLabel": "All Modules",
    "scope": "module",
    "durationMinutes": 12,
    "questions": [
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which data structure is used in BFS?",
        "options": [
          "Stack",
          "Queue",
          "Tree",
          "Graph"
        ],
        "correctIndex": 1,
        "explanation": "BFS uses FIFO Queue and explores nodes level by level."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "What is the formula for A* search?",
        "options": [
          "f(n)=h(n)",
          "f(n)=g(n)",
          "f(n)=g(n)+h(n)",
          "f(n)=g(n)-h(n)"
        ],
        "correctIndex": 2,
        "explanation": "A* combines actual path cost and estimated remaining cost."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which algorithm is used in two-player games?",
        "options": [
          "BFS",
          "KNN",
          "Minimax",
          "K-Means"
        ],
        "correctIndex": 2,
        "explanation": "Minimax chooses moves assuming an optimal opponent."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "What is the pruning condition in Alpha-Beta?",
        "options": [
          "α = 0",
          "α ≥ β",
          "β = 0",
          "α < β"
        ],
        "correctIndex": 1,
        "explanation": "When alpha is at least beta, the remaining branch can be pruned."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which theorem calculates conditional probability?",
        "options": [
          "Bayes' theorem",
          "Pythagoras theorem",
          "Euclid's theorem",
          "None"
        ],
        "correctIndex": 0,
        "explanation": "Bayes' theorem updates probability using new evidence."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which learning uses labelled data?",
        "options": [
          "Unsupervised",
          "Supervised",
          "Rote",
          "Reinforcement"
        ],
        "correctIndex": 1,
        "explanation": "Supervised learning learns from labelled examples."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which algorithm uses nearest neighbours?",
        "options": [
          "SVM",
          "KNN",
          "PCA",
          "BFS"
        ],
        "correctIndex": 1,
        "explanation": "KNN classifies a point based on its nearest training points."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which technique groups unlabelled data?",
        "options": [
          "Regression",
          "Classification",
          "Clustering",
          "Minimax"
        ],
        "correctIndex": 2,
        "explanation": "Clustering discovers groups without predefined labels."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "What does overfitting mean?",
        "options": [
          "Model is too simple",
          "Model memorizes training data",
          "Model has no training",
          "Model has no features"
        ],
        "correctIndex": 1,
        "explanation": "Overfitting means the model learns training data too closely and generalizes poorly."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which method combines multiple models?",
        "options": [
          "Ensemble learning",
          "Rote learning",
          "BFS",
          "Resolution"
        ],
        "correctIndex": 0,
        "explanation": "Ensemble learning combines multiple models to improve predictions."
      }
    ]
  },
  {
    "id": "sq-toc-m2",
    "title": "TOC — Module II: Regex & Pumping Lemma",
    "subject": "Theory of Computation",
    "moduleLabel": "Module II",
    "scope": "module",
    "durationMinutes": 9,
    "questions": [
      {
        "topic": "CSPC3001 · Mod II",
        "question": "What does a* represent?",
        "options": [
          "One or more repetitions",
          "Zero or more repetitions",
          "Exactly one a",
          "Empty language"
        ],
        "correctIndex": 1,
        "explanation": "Kleene Star allows zero or more repetitions, including ε."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Which identity is correct?",
        "options": [
          "R∅ = R",
          "Rε = ε",
          "R + ∅ = R",
          "RS = SR"
        ],
        "correctIndex": 2,
        "explanation": "Union with the empty language leaves R unchanged."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Which method converts RE into an NFA?",
        "options": [
          "Pumping Lemma",
          "Thompson's Construction",
          "State Minimization",
          "Subset Construction"
        ],
        "correctIndex": 1,
        "explanation": "Thompson's construction builds an ε-NFA from a regular expression."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Where does the non-terminal appear in a right-linear grammar?",
        "options": [
          "Left end",
          "Middle only",
          "Right end",
          "Nowhere"
        ],
        "correctIndex": 2,
        "explanation": "A right-linear rule can have the form A → aB."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "What is the main use of the Pumping Lemma?",
        "options": [
          "Prove every language regular",
          "Minimize DFA",
          "Prove a language is not regular",
          "Convert grammar to PDA"
        ],
        "correctIndex": 2,
        "explanation": "It is commonly used to prove that a language is not regular."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Which condition is required by the Pumping Lemma?",
        "options": [
          "|y| = 0",
          "|xy| ≤ p",
          "i < 0",
          "|w| < p"
        ],
        "correctIndex": 1,
        "explanation": "The first p symbols contain x and y, so |xy| ≤ p."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Regular languages are closed under which operation?",
        "options": [
          "Union",
          "Intersection",
          "Complement",
          "All of these"
        ],
        "correctIndex": 3,
        "explanation": "Regular languages are closed under all three operations."
      }
    ]
  },
  {
    "id": "sq-toc-m3",
    "title": "TOC — Module III: CFG, CNF/GNF & PDA",
    "subject": "Theory of Computation",
    "moduleLabel": "Module III",
    "scope": "module",
    "durationMinutes": 10,
    "questions": [
      {
        "topic": "CSPC3001 · Mod III",
        "question": "What is the general production form of a CFG?",
        "options": [
          "AB → a",
          "A → α",
          "a → A",
          "AB → CD"
        ],
        "correctIndex": 1,
        "explanation": "A CFG has exactly one non-terminal on the left side."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "Which derivation replaces the leftmost non-terminal first?",
        "options": [
          "Rightmost derivation",
          "Leftmost derivation",
          "Reverse derivation",
          "Tree derivation"
        ],
        "correctIndex": 1,
        "explanation": "Leftmost derivation always expands the leftmost non-terminal."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "When is a grammar ambiguous?",
        "options": [
          "When it has no productions",
          "When one string has two distinct parse trees",
          "When it generates ε",
          "When it has one terminal"
        ],
        "correctIndex": 1,
        "explanation": "Two distinct parse trees for the same string prove ambiguity."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "Which is a valid general CNF production?",
        "options": [
          "A → aB",
          "A → BC",
          "A → B",
          "A → abc"
        ],
        "correctIndex": 1,
        "explanation": "CNF allows A → BC or A → a, with the usual start-symbol ε exception."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "Which is the general form of GNF?",
        "options": [
          "A → BC",
          "A → aα",
          "A → B",
          "A → ε"
        ],
        "correctIndex": 1,
        "explanation": "Every GNF production begins with a terminal."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "How many parts are used in CFL pumping lemma?",
        "options": [
          "Two",
          "Three",
          "Four",
          "Five"
        ],
        "correctIndex": 3,
        "explanation": "The decomposition is w = uvxyz."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "What does LIFO mean in PDA?",
        "options": [
          "Last In First Out",
          "Last Input Final Output",
          "Left In First Out",
          "Last In Final Order"
        ],
        "correctIndex": 0,
        "explanation": "The last symbol pushed onto the stack is the first one popped."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "Which machine recognizes all context-free languages?",
        "options": [
          "DFA",
          "DPDA only",
          "NPDA",
          "Moore machine"
        ],
        "correctIndex": 2,
        "explanation": "Nondeterministic PDA recognizes all context-free languages."
      }
    ]
  },
  {
    "id": "sq-toc-m4",
    "title": "TOC — Module IV: Turing Machines & Decidability",
    "subject": "Theory of Computation",
    "moduleLabel": "Module IV",
    "scope": "module",
    "durationMinutes": 9,
    "questions": [
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "Which component of a Turing Machine reads and writes symbols?",
        "options": [
          "Finite control",
          "Tape head",
          "Input alphabet",
          "Final state"
        ],
        "correctIndex": 1,
        "explanation": "The tape head reads and writes symbols and moves along the tape."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "What does a configuration represent?",
        "options": [
          "Only the input",
          "Only the final state",
          "The complete current situation of a TM",
          "Only the tape alphabet"
        ],
        "correctIndex": 2,
        "explanation": "A configuration describes the tape, head position and current state."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "Which machine recognizes context-sensitive languages?",
        "options": [
          "DFA",
          "PDA",
          "LBA",
          "Mealy machine"
        ],
        "correctIndex": 2,
        "explanation": "A Linear Bounded Automaton recognizes context-sensitive languages."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "Which language class always has a TM that halts on every input?",
        "options": [
          "Recursive",
          "Only RE",
          "Undecidable",
          "None"
        ],
        "correctIndex": 0,
        "explanation": "A recursive language has a decider that always halts."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "What can happen for a non-member input in an RE language?",
        "options": [
          "It must always accept",
          "It may run forever",
          "It must always halt",
          "It must enter the initial state"
        ],
        "correctIndex": 1,
        "explanation": "An RE recognizer may loop forever on an input not in the language."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "The Halting Problem is:",
        "options": [
          "Decidable",
          "Regular",
          "Undecidable",
          "Context-free"
        ],
        "correctIndex": 2,
        "explanation": "There is no algorithm that decides halting correctly for all program-input pairs."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "What does A ≤m B represent?",
        "options": [
          "A is always equal to B",
          "A is mapping reducible to B",
          "B is a subset of A",
          "A is a finite language"
        ],
        "correctIndex": 1,
        "explanation": "It means a computable transformation maps instances of A to instances of B while preserving membership."
      }
    ]
  },
  {
    "id": "sq-toc-m5",
    "title": "TOC — Module V: Complexity & Chomsky Hierarchy",
    "subject": "Theory of Computation",
    "moduleLabel": "Module V",
    "scope": "module",
    "durationMinutes": 14,
    "questions": [
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which machine recognizes regular languages?",
        "options": [
          "PDA",
          "LBA",
          "Finite Automaton",
          "Turing Machine"
        ],
        "correctIndex": 2,
        "explanation": "Regular languages are recognized by finite automata."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which grammar generates context-free languages?",
        "options": [
          "Type 0",
          "Type 1",
          "Type 2",
          "Type 3"
        ],
        "correctIndex": 2,
        "explanation": "Type 2 is Context-Free Grammar."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which machine recognizes context-sensitive languages?",
        "options": [
          "DFA",
          "PDA",
          "LBA",
          "Mealy Machine"
        ],
        "correctIndex": 2,
        "explanation": "LBA recognizes context-sensitive languages."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Time complexity measures:",
        "options": [
          "Memory used",
          "Running time",
          "Input alphabet",
          "Number of states only"
        ],
        "correctIndex": 1,
        "explanation": "Time complexity measures computational steps or running-time growth."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which notation describes asymptotic upper-bound growth?",
        "options": [
          "Big-O",
          "Big-X",
          "Big-P",
          "Big-N"
        ],
        "correctIndex": 0,
        "explanation": "Big-O is used to express an asymptotic upper bound."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "P represents problems:",
        "options": [
          "Verifiable in exponential time only",
          "Solvable in deterministic polynomial time",
          "That are all undecidable",
          "That cannot be solved"
        ],
        "correctIndex": 1,
        "explanation": "P contains decision problems solvable in deterministic polynomial time."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "NP means:",
        "options": [
          "Non-Polynomial",
          "Nondeterministic Polynomial Time",
          "No Processing",
          "Non-Computable Problems"
        ],
        "correctIndex": 1,
        "explanation": "NP stands for Nondeterministic Polynomial Time."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which statement is known to be true?",
        "options": [
          "P = NP",
          "P is a subset of NP",
          "NP is a subset of P",
          "P and NP are unrelated"
        ],
        "correctIndex": 1,
        "explanation": "Every polynomial-time solvable problem can also have its proposed YES solution verified in polynomial time."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "A problem is NP-complete if it is:",
        "options": [
          "Only in P",
          "In NP and NP-hard",
          "Only undecidable",
          "Only exponential"
        ],
        "correctIndex": 1,
        "explanation": "NP-complete means both in NP and NP-hard."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which is an NP-complete problem?",
        "options": [
          "Binary search",
          "3-SAT",
          "Even number checking",
          "Array indexing"
        ],
        "correctIndex": 1,
        "explanation": "3-SAT is a standard NP-complete decision problem."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "To prove B is NP-hard, the usual reduction direction is:",
        "options": [
          "B ≤p A",
          "A ≤p B, where A is known NP-hard",
          "A = B",
          "B must be in P"
        ],
        "correctIndex": 1,
        "explanation": "Reduce a known NP-hard problem A to the new problem B."
      }
    ]
  },
  {
    "id": "sq-os-all1",
    "title": "OS — Processes, Synchronization & Deadlocks",
    "subject": "Operating Systems",
    "moduleLabel": "Module I–II",
    "scope": "module",
    "durationMinutes": 14,
    "questions": [
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which CPU scheduling algorithm uses a fixed time quantum?",
        "options": [
          "FCFS",
          "SJF",
          "Round Robin",
          "Priority"
        ],
        "correctIndex": 2,
        "explanation": "Round Robin gives each process a fixed time quantum."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "What are the four necessary conditions for deadlock?",
        "options": [
          "FIFO, LRU, SJF, RR",
          "Mutual exclusion, hold and wait, no preemption, circular wait",
          "Paging, segmentation, swapping, demand paging",
          "Read, write, execute, delete"
        ],
        "correctIndex": 1,
        "explanation": "All four conditions must exist simultaneously for deadlock in the standard model."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "What is the formula for Need in Banker's Algorithm?",
        "options": [
          "Allocation − Max",
          "Max + Allocation",
          "Max − Allocation",
          "Available − Max"
        ],
        "correctIndex": 2,
        "explanation": "Need = Maximum requirement minus current allocation."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which memory technique uses fixed-size pages and frames?",
        "options": [
          "Segmentation",
          "Paging",
          "Linked allocation",
          "Compaction"
        ],
        "correctIndex": 1,
        "explanation": "Paging divides logical memory into pages and physical memory into frames."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "What is a page fault?",
        "options": [
          "CPU overheating",
          "Required page is not present in RAM",
          "Disk is full",
          "Process has terminated"
        ],
        "correctIndex": 1,
        "explanation": "The OS must handle a page fault when the requested page is absent from physical memory."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which algorithm replaces the least recently used page?",
        "options": [
          "FIFO",
          "LRU",
          "Optimal",
          "FCFS"
        ],
        "correctIndex": 1,
        "explanation": "LRU uses past access history to choose the page not used for the longest time."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "What is the smallest unit of execution within a process?",
        "options": [
          "File",
          "Thread",
          "Directory",
          "Page"
        ],
        "correctIndex": 1,
        "explanation": "A thread is the smallest unit of execution within a process."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which file allocation method uses an index block?",
        "options": [
          "Contiguous",
          "Linked",
          "Indexed",
          "Sequential"
        ],
        "correctIndex": 2,
        "explanation": "Indexed allocation stores the addresses of file blocks in an index block."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which mechanism allows a user program to request kernel services?",
        "options": [
          "Page fault",
          "System call",
          "Deadlock",
          "Context switch"
        ],
        "correctIndex": 1,
        "explanation": "System calls provide the interface for requesting OS kernel services."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which disk scheduling algorithm moves like an elevator?",
        "options": [
          "FCFS",
          "SSTF",
          "SCAN",
          "FIFO"
        ],
        "correctIndex": 2,
        "explanation": "SCAN moves in one direction, services requests, and then reverses direction."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Authentication means:",
        "options": [
          "Checking what a user can do",
          "Verifying a user's identity",
          "Allocating RAM",
          "Scheduling CPU"
        ],
        "correctIndex": 1,
        "explanation": "Authentication verifies identity; authorization determines permissions."
      }
    ]
  },
  {
    "id": "sq-os-all2",
    "title": "OS — Memory, Virtual Memory & Storage",
    "subject": "Operating Systems",
    "moduleLabel": "Module III–V",
    "scope": "module",
    "durationMinutes": 12,
    "questions": [
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Which algorithm uses a time quantum?",
        "options": [
          "SJF",
          "FCFS",
          "Round Robin",
          "SSTF"
        ],
        "correctIndex": 2,
        "explanation": "Correct option: Round Robin"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "How many necessary conditions are required for deadlock?",
        "options": [
          "2",
          "3",
          "4",
          "5"
        ],
        "correctIndex": 2,
        "explanation": "Correct option: 4"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Need in Banker's Algorithm equals:",
        "options": [
          "Max − Allocation",
          "Max + Allocation",
          "Allocation − Max",
          "Available − Allocation"
        ],
        "correctIndex": 0,
        "explanation": "Correct option: Max − Allocation"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Which technique divides memory into fixed-size pages?",
        "options": [
          "Segmentation",
          "Paging",
          "Linked allocation",
          "Compaction"
        ],
        "correctIndex": 1,
        "explanation": "Correct option: Paging"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Which algorithm replaces the least recently used page?",
        "options": [
          "FIFO",
          "LRU",
          "Optimal",
          "SCAN"
        ],
        "correctIndex": 1,
        "explanation": "Correct option: LRU"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "What is the smallest unit of execution?",
        "options": [
          "Process",
          "Thread",
          "File",
          "Page"
        ],
        "correctIndex": 1,
        "explanation": "Correct option: Thread"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Which file allocation method uses an index block?",
        "options": [
          "Contiguous",
          "Linked",
          "Indexed",
          "Sequential"
        ],
        "correctIndex": 2,
        "explanation": "Correct option: Indexed"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Which disk algorithm is called the Elevator Algorithm?",
        "options": [
          "FCFS",
          "SSTF",
          "SCAN",
          "C-LOOK"
        ],
        "correctIndex": 2,
        "explanation": "Correct option: SCAN"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Which system call creates a process in Unix-like systems?",
        "options": [
          "read()",
          "fork()",
          "write()",
          "close()"
        ],
        "correctIndex": 1,
        "explanation": "Correct option: fork()"
      },
      {
        "topic": "CSPC3002 · Mod III–V",
        "question": "Authentication means:",
        "options": [
          "Permission checking",
          "Identity verification",
          "Memory allocation",
          "CPU scheduling"
        ],
        "correctIndex": 1,
        "explanation": "Correct option: Identity verification"
      }
    ]
  },
  {
    "id": "sq-env-m2",
    "title": "ENV — Module II: Sewage & Wastewater",
    "subject": "Environmental Engineering",
    "moduleLabel": "Module II",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "MCMC3001 · Mod II",
        "question": "What is sullage?",
        "options": [
          "Toilet wastewater",
          "Bathroom and kitchen wastewater without toilet waste",
          "Industrial chemical waste",
          "Rainwater"
        ],
        "correctIndex": 1,
        "explanation": "Sullage is domestic wastewater excluding toilet waste."
      },
      {
        "topic": "MCMC3001 · Mod II",
        "question": "Which sewer shape is most commonly used?",
        "options": [
          "Rectangular",
          "Horseshoe",
          "Circular",
          "Egg-shaped"
        ],
        "correctIndex": 2,
        "explanation": "Circular sewers are commonly used because they are economical and structurally efficient."
      },
      {
        "topic": "MCMC3001 · Mod II",
        "question": "Which method is used to calculate stormwater runoff?",
        "options": [
          "Rational method",
          "Ion exchange",
          "Sedimentation",
          "Chlorination"
        ],
        "correctIndex": 0,
        "explanation": "The Rational Method uses Q = 0.00278 CIA."
      },
      {
        "topic": "MCMC3001 · Mod II",
        "question": "Which treatment requires oxygen?",
        "options": [
          "Anaerobic",
          "Aerobic",
          "Both without oxygen",
          "None"
        ],
        "correctIndex": 1,
        "explanation": "Aerobic microorganisms require oxygen."
      },
      {
        "topic": "MCMC3001 · Mod II",
        "question": "Which is an example of attached growth?",
        "options": [
          "Activated sludge",
          "Trickling filter",
          "Sedimentation",
          "Screening"
        ],
        "correctIndex": 1,
        "explanation": "Trickling filters use microorganisms attached to filter media."
      },
      {
        "topic": "MCMC3001 · Mod II",
        "question": "When was the Ganga Action Plan launched?",
        "options": [
          "1980",
          "1985",
          "1990",
          "2014"
        ],
        "correctIndex": 1,
        "explanation": "The Ganga Action Plan was launched in 1985."
      }
    ]
  },
  {
    "id": "sq-env-m3",
    "title": "ENV — Module III: Air Pollution & Control",
    "subject": "Environmental Engineering",
    "moduleLabel": "Module III",
    "scope": "module",
    "durationMinutes": 8,
    "questions": [
      {
        "topic": "MCMC3001 · Mod III",
        "question": "Which gas is present in the highest percentage in air?",
        "options": [
          "Oxygen",
          "Nitrogen",
          "Carbon dioxide",
          "Argon"
        ],
        "correctIndex": 1,
        "explanation": "Nitrogen makes up approximately 78.08% of dry air."
      },
      {
        "topic": "MCMC3001 · Mod III",
        "question": "Which pollutant is mainly produced by incomplete combustion?",
        "options": [
          "CO",
          "O₂",
          "N₂",
          "Argon"
        ],
        "correctIndex": 0,
        "explanation": "Incomplete combustion can produce poisonous carbon monoxide."
      },
      {
        "topic": "MCMC3001 · Mod III",
        "question": "What does the octane number indicate?",
        "options": [
          "Diesel ignition quality",
          "Petrol resistance to knocking",
          "Fuel colour",
          "Sulphur content"
        ],
        "correctIndex": 1,
        "explanation": "Octane number measures petrol's resistance to knocking."
      },
      {
        "topic": "MCMC3001 · Mod III",
        "question": "Which engine uses a spark plug?",
        "options": [
          "Diesel engine",
          "Spark ignition petrol engine",
          "Steam engine",
          "None"
        ],
        "correctIndex": 1,
        "explanation": "Petrol engines use spark plugs to ignite the air-fuel mixture."
      },
      {
        "topic": "MCMC3001 · Mod III",
        "question": "Which device uses electrical charges to remove dust?",
        "options": [
          "Cyclone separator",
          "Wet scrubber",
          "ESP",
          "Absorption tower"
        ],
        "correctIndex": 2,
        "explanation": "Electrostatic precipitators use electrical forces to collect particles."
      },
      {
        "topic": "MCMC3001 · Mod III",
        "question": "What does PM2.5 represent?",
        "options": [
          "Particles of 2.5 micrometres or smaller",
          "Particles of 25 micrometres",
          "Gas concentration",
          "Water pollution"
        ],
        "correctIndex": 0,
        "explanation": "PM2.5 refers to particulate matter with an aerodynamic diameter of 2.5 micrometres or less."
      }
    ]
  },
  {
    "id": "sq-ed-m1",
    "title": "ED — Module I: Entrepreneurship Basics",
    "subject": "Entrepreneurship Development",
    "moduleLabel": "Module I",
    "scope": "module",
    "durationMinutes": 6,
    "questions": [
      {
        "topic": "HSHS3002 · Mod I",
        "question": "Who explained the Need for Achievement theory?",
        "options": [
          "Peter Drucker",
          "David McClelland",
          "Adam Smith",
          "Henry Fayol"
        ],
        "correctIndex": 1,
        "explanation": "David McClelland explained the Need for Achievement concept."
      },
      {
        "topic": "HSHS3002 · Mod I",
        "question": "An employee who develops new ideas within an existing company is called:",
        "options": [
          "Entrepreneur",
          "Intrapreneur",
          "Investor",
          "Consumer"
        ],
        "correctIndex": 1,
        "explanation": "An intrapreneur develops innovations within an existing organisation."
      },
      {
        "topic": "HSHS3002 · Mod I",
        "question": "Which entrepreneur does not easily accept changes?",
        "options": [
          "Innovative",
          "Imitative",
          "Fabian",
          "Social"
        ],
        "correctIndex": 2,
        "explanation": "A Fabian entrepreneur is cautious and adopts changes slowly."
      },
      {
        "topic": "HSHS3002 · Mod I",
        "question": "Which of the following is an entrepreneurial trait?",
        "options": [
          "Self-confidence",
          "Balance sheet",
          "Advertising",
          "Production cost"
        ],
        "correctIndex": 0,
        "explanation": "Self-confidence is a personal quality or trait."
      },
      {
        "topic": "HSHS3002 · Mod I",
        "question": "How many needs are included in McClelland's Three Needs Theory?",
        "options": [
          "Two",
          "Three",
          "Four",
          "Five"
        ],
        "correctIndex": 1,
        "explanation": "The three needs are Achievement, Affiliation and Power."
      }
    ]
  },
  {
    "id": "sq-ed-m2",
    "title": "ED — Module II: Environment & Start-ups",
    "subject": "Entrepreneurship Development",
    "moduleLabel": "Module II",
    "scope": "module",
    "durationMinutes": 6,
    "questions": [
      {
        "topic": "HSHS3002 · Mod II",
        "question": "Which of the following is a component of the entrepreneurial environment?",
        "options": [
          "Economic environment",
          "Only personal income",
          "Only business profit",
          "Only production"
        ],
        "correctIndex": 0,
        "explanation": "Economic, social, political, technological, legal and natural factors form the entrepreneurial environment."
      },
      {
        "topic": "HSHS3002 · Mod II",
        "question": "What is the first step in identifying a business opportunity?",
        "options": [
          "Recruiting employees",
          "Identifying a problem",
          "Purchasing machinery",
          "Starting production"
        ],
        "correctIndex": 1,
        "explanation": "A business opportunity often begins by identifying a problem or unmet customer need."
      },
      {
        "topic": "HSHS3002 · Mod II",
        "question": "What is the main purpose of a business incubator?",
        "options": [
          "Collecting taxes",
          "Supporting new businesses",
          "Closing industries",
          "Controlling customers"
        ],
        "correctIndex": 1,
        "explanation": "Business incubators provide mentoring, resources, facilities and other support to start-ups."
      },
      {
        "topic": "HSHS3002 · Mod II",
        "question": "The Environment (Protection) Act was enacted in:",
        "options": [
          "1974",
          "1980",
          "1981",
          "1986"
        ],
        "correctIndex": 3,
        "explanation": "The Environment (Protection) Act was enacted in 1986."
      },
      {
        "topic": "HSHS3002 · Mod II",
        "question": "Which industrial policy introduced major liberalisation reforms in India?",
        "options": [
          "1948",
          "1956",
          "1991",
          "2001"
        ],
        "correctIndex": 2,
        "explanation": "The New Industrial Policy of 1991 introduced major liberalisation reforms."
      }
    ]
  },
  {
    "id": "sq-ed-m3",
    "title": "ED — Module III: Management & Govt. Support",
    "subject": "Entrepreneurship Development",
    "moduleLabel": "Module III",
    "scope": "module",
    "durationMinutes": 6,
    "questions": [
      {
        "topic": "HSHS3002 · Mod III",
        "question": "What is the formula for Net Working Capital?",
        "options": [
          "Current Assets − Current Liabilities",
          "Current Liabilities − Current Assets",
          "Revenue − Expenses",
          "Assets + Expenses"
        ],
        "correctIndex": 0,
        "explanation": "Net Working Capital = Current Assets − Current Liabilities."
      },
      {
        "topic": "HSHS3002 · Mod III",
        "question": "Which of the following is NOT a part of the 4Ps of marketing?",
        "options": [
          "Product",
          "Price",
          "People",
          "Promotion"
        ],
        "correctIndex": 2,
        "explanation": "The traditional 4Ps are Product, Price, Place and Promotion."
      },
      {
        "topic": "HSHS3002 · Mod III",
        "question": "What is the main function of HRM?",
        "options": [
          "Managing employees",
          "Managing machines only",
          "Controlling customers",
          "Calculating taxes only"
        ],
        "correctIndex": 0,
        "explanation": "HRM deals with recruitment, selection, training, compensation and employee welfare."
      },
      {
        "topic": "HSHS3002 · Mod III",
        "question": "Which organisation mainly supports MSME development through financial assistance?",
        "options": [
          "SIDBI",
          "ISRO",
          "Election Commission",
          "NITI Aayog"
        ],
        "correctIndex": 0,
        "explanation": "SIDBI supports the development and financing of micro, small and medium enterprises."
      },
      {
        "topic": "HSHS3002 · Mod III",
        "question": "Which of the following is a type of subsidy?",
        "options": [
          "Capital subsidy",
          "Customer complaint",
          "Market research",
          "Recruitment"
        ],
        "correctIndex": 0,
        "explanation": "Capital subsidy provides eligible financial support towards fixed assets such as machinery."
      }
    ]
  },
  {
    "id": "sq-ed-m4",
    "title": "ED — Module IV: Industrial Sickness & Revival",
    "subject": "Entrepreneurship Development",
    "moduleLabel": "Module IV",
    "scope": "module",
    "durationMinutes": 6,
    "questions": [
      {
        "topic": "HSHS3002 · Mod IV",
        "question": "What does industrial sickness mean?",
        "options": [
          "Continuous financial and operational problems",
          "Rapid business growth",
          "High customer satisfaction",
          "Increase in production"
        ],
        "correctIndex": 0,
        "explanation": "Industrial sickness refers to persistent financial and operational difficulties in an industrial unit."
      },
      {
        "topic": "HSHS3002 · Mod IV",
        "question": "Which of the following is an internal cause of industrial sickness?",
        "options": [
          "Natural disasters",
          "Poor management",
          "Economic recession",
          "Government policy changes"
        ],
        "correctIndex": 1,
        "explanation": "Poor management is an internal cause because it arises within the business."
      },
      {
        "topic": "HSHS3002 · Mod IV",
        "question": "Which of the following is a symptom of industrial sickness?",
        "options": [
          "Increasing sales",
          "Continuous profit",
          "Declining production",
          "Increasing customer demand"
        ],
        "correctIndex": 2,
        "explanation": "Declining production is a warning sign of industrial sickness."
      },
      {
        "topic": "HSHS3002 · Mod IV",
        "question": "What is the main purpose of loan restructuring?",
        "options": [
          "To close a business",
          "To modify loan repayment terms",
          "To increase employee salaries",
          "To stop production"
        ],
        "correctIndex": 1,
        "explanation": "Loan restructuring modifies eligible loan terms to make repayment more manageable."
      },
      {
        "topic": "HSHS3002 · Mod IV",
        "question": "Which institution mainly supports MSME development and financing?",
        "options": [
          "SIDBI",
          "ISRO",
          "UGC",
          "Election Commission"
        ],
        "correctIndex": 0,
        "explanation": "SIDBI supports the development and financing of MSMEs."
      }
    ]
  },
  {
    "id": "sq-ed-rev",
    "title": "ED — Final Exam Prep Quiz",
    "subject": "Entrepreneurship Development",
    "moduleLabel": "All Modules",
    "scope": "module",
    "durationMinutes": 12,
    "questions": [
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "Who is known as an entrepreneur who resists change?",
        "options": [
          "Innovative",
          "Fabian",
          "Drone",
          "Imitative"
        ],
        "correctIndex": 2,
        "explanation": "A Drone entrepreneur resists changes even when necessary."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "Which Act was introduced in 1986 for environmental protection?",
        "options": [
          "Factories Act",
          "Environment (Protection) Act",
          "Companies Act",
          "MSME Act"
        ],
        "correctIndex": 1,
        "explanation": "The Environment (Protection) Act was enacted in 1986."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "What is the formula for working capital?",
        "options": [
          "Assets + Liabilities",
          "Current Assets − Current Liabilities",
          "Profit − Loss",
          "Sales − Expenses"
        ],
        "correctIndex": 1,
        "explanation": "Working capital = Current assets − Current liabilities."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "Which theory is associated with the need for achievement?",
        "options": [
          "Maslow",
          "McClelland",
          "Taylor",
          "Herzberg"
        ],
        "correctIndex": 1,
        "explanation": "David McClelland developed the Need for Achievement theory."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "What does DIC stand for?",
        "options": [
          "District Industries Centre",
          "Development Investment Council",
          "Department of Industrial Commerce",
          "District Investment Corporation"
        ],
        "correctIndex": 0,
        "explanation": "DIC stands for District Industries Centre."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "Which of these is a symptom of industrial sickness?",
        "options": [
          "Increasing sales",
          "Continuous losses",
          "Higher productivity",
          "Increasing profits"
        ],
        "correctIndex": 1,
        "explanation": "Continuous financial losses are an important symptom."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "What are the 4Ps of marketing?",
        "options": [
          "People, Planning, Profit, Process",
          "Product, Price, Place, Promotion",
          "Production, Purchase, Profit, Planning",
          "Product, People, Process, Profit"
        ],
        "correctIndex": 1,
        "explanation": "The four Ps are Product, Price, Place and Promotion."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "What is business incubation?",
        "options": [
          "Closing a business",
          "Supporting new businesses",
          "Increasing taxation",
          "Stopping competition"
        ],
        "correctIndex": 1,
        "explanation": "Incubation provides support such as mentoring, infrastructure and guidance."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "Which organization supports small industries through finance and development?",
        "options": [
          "SIDBI",
          "ISRO",
          "UGC",
          "AICTE"
        ],
        "correctIndex": 0,
        "explanation": "SIDBI supports MSME development and financing."
      },
      {
        "topic": "HSHS3002 · Exam Prep",
        "question": "What is the first step in industrial rehabilitation?",
        "options": [
          "Expansion",
          "Identification of sickness",
          "Recruitment",
          "Advertising"
        ],
        "correctIndex": 1,
        "explanation": "First identify the sickness and then investigate its causes."
      }
    ]
  },
  {
    "id": "sq-combined-grand",
    "title": "Combined Grand Mock — All 6 Subjects (30 MCQs)",
    "subject": "All Subjects",
    "moduleLabel": "Combined",
    "scope": "combined",
    "durationMinutes": 30,
    "questions": [
      {
        "topic": "CSPC2007 · Mod I",
        "question": "How many layers are present in the OSI model?",
        "options": [
          "4",
          "5",
          "7",
          "8"
        ],
        "correctIndex": 2,
        "explanation": "OSI has seven layers."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which layer performs routing?",
        "options": [
          "Physical",
          "Network",
          "Transport",
          "Session"
        ],
        "correctIndex": 1,
        "explanation": "The Network Layer handles logical addressing and routing."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "Which layer is responsible for framing?",
        "options": [
          "Physical",
          "Data Link",
          "Network",
          "Transport"
        ],
        "correctIndex": 1,
        "explanation": "The Data Link Layer divides the bit stream into frames."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "In bit stuffing, when is a 0 inserted in the HDLC example?",
        "options": [
          "After three consecutive 1s",
          "After four consecutive 1s",
          "After five consecutive 1s",
          "After six consecutive 1s"
        ],
        "correctIndex": 2,
        "explanation": "A zero is inserted after five consecutive 1s."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which device works at the Network Layer?",
        "options": [
          "Hub",
          "Repeater",
          "Router",
          "Bridge"
        ],
        "correctIndex": 2,
        "explanation": "Router forwards packets using IP addresses."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which protocol prevents switching loops?",
        "options": [
          "HTTP",
          "STP",
          "FTP",
          "SMTP"
        ],
        "correctIndex": 1,
        "explanation": "Spanning Tree Protocol prevents Layer 2 switching loops."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "How many bits are present in an IPv4 address?",
        "options": [
          "16 bits",
          "32 bits",
          "64 bits",
          "128 bits"
        ],
        "correctIndex": 1,
        "explanation": "IPv4 contains 32 bits."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "Which protocol converts IP address into MAC address?",
        "options": [
          "RARP",
          "DHCP",
          "ARP",
          "ICMP"
        ],
        "correctIndex": 2,
        "explanation": "ARP resolves an IPv4 address to a MAC address."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which is the topmost layer of the OSI model?",
        "options": [
          "Network",
          "Transport",
          "Application",
          "Data Link"
        ],
        "correctIndex": 2,
        "explanation": "Application Layer is the seventh and topmost OSI layer."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which protocol is used for web browsing?",
        "options": [
          "FTP",
          "HTTP",
          "TELNET",
          "SMTP"
        ],
        "correctIndex": 1,
        "explanation": "HTTP transfers web resources between clients and servers."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which data structure is used in BFS?",
        "options": [
          "Stack",
          "Queue",
          "Priority Queue",
          "Array"
        ],
        "correctIndex": 1,
        "explanation": "BFS uses Queue (FIFO) to explore nodes level by level."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which search algorithm uses f(n) = g(n) + h(n)?",
        "options": [
          "DFS",
          "BFS",
          "A*",
          "Greedy"
        ],
        "correctIndex": 2,
        "explanation": "A* combines actual path cost and estimated remaining cost."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "Which algorithm is used in two-player competitive games?",
        "options": [
          "BFS",
          "Mini-Max",
          "DFS",
          "UCS"
        ],
        "correctIndex": 1,
        "explanation": "Mini-Max selects the best move assuming both players play optimally."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "What is the pruning condition in Alpha-Beta?",
        "options": [
          "α = 0",
          "β = 0",
          "α ≥ β",
          "α < β"
        ],
        "correctIndex": 2,
        "explanation": "When alpha is greater than or equal to beta, further exploration can be stopped."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "Which formula is used to update probability using new evidence?",
        "options": [
          "Bayes' Rule",
          "Markov Rule",
          "Mini-Max",
          "Resolution"
        ],
        "correctIndex": 0,
        "explanation": "Bayes' Rule calculates posterior probability using prior probability and new evidence."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "What does a Bayesian Network use to represent relationships?",
        "options": [
          "Stacks",
          "Nodes and directed edges",
          "Queues",
          "Only tables"
        ],
        "correctIndex": 1,
        "explanation": "A Bayesian Network uses a directed acyclic graph and conditional probability tables."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which learning method stores previously solved problems?",
        "options": [
          "Induction",
          "Rote Learning",
          "Statistical Learning",
          "EBL"
        ],
        "correctIndex": 1,
        "explanation": "Rote learning stores and retrieves previously learned solutions."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which method learns from expert instructions?",
        "options": [
          "Learning by Taking Advice",
          "Induction",
          "Rote Learning",
          "Statistical Learning"
        ],
        "correctIndex": 0,
        "explanation": "It uses instructions or suggestions from an expert."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which data structure is used in BFS?",
        "options": [
          "Stack",
          "Queue",
          "Tree",
          "Graph"
        ],
        "correctIndex": 1,
        "explanation": "BFS uses FIFO Queue and explores nodes level by level."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "What is the formula for A* search?",
        "options": [
          "f(n)=h(n)",
          "f(n)=g(n)",
          "f(n)=g(n)+h(n)",
          "f(n)=g(n)-h(n)"
        ],
        "correctIndex": 2,
        "explanation": "A* combines actual path cost and estimated remaining cost."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "What does a* represent?",
        "options": [
          "One or more repetitions",
          "Zero or more repetitions",
          "Exactly one a",
          "Empty language"
        ],
        "correctIndex": 1,
        "explanation": "Kleene Star allows zero or more repetitions, including ε."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Which identity is correct?",
        "options": [
          "R∅ = R",
          "Rε = ε",
          "R + ∅ = R",
          "RS = SR"
        ],
        "correctIndex": 2,
        "explanation": "Union with the empty language leaves R unchanged."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "What is the general production form of a CFG?",
        "options": [
          "AB → a",
          "A → α",
          "a → A",
          "AB → CD"
        ],
        "correctIndex": 1,
        "explanation": "A CFG has exactly one non-terminal on the left side."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "Which derivation replaces the leftmost non-terminal first?",
        "options": [
          "Rightmost derivation",
          "Leftmost derivation",
          "Reverse derivation",
          "Tree derivation"
        ],
        "correctIndex": 1,
        "explanation": "Leftmost derivation always expands the leftmost non-terminal."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "Which component of a Turing Machine reads and writes symbols?",
        "options": [
          "Finite control",
          "Tape head",
          "Input alphabet",
          "Final state"
        ],
        "correctIndex": 1,
        "explanation": "The tape head reads and writes symbols and moves along the tape."
      },
      {
        "topic": "CSPC3001 · Mod IV",
        "question": "What does a configuration represent?",
        "options": [
          "Only the input",
          "Only the final state",
          "The complete current situation of a TM",
          "Only the tape alphabet"
        ],
        "correctIndex": 2,
        "explanation": "A configuration describes the tape, head position and current state."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which machine recognizes regular languages?",
        "options": [
          "PDA",
          "LBA",
          "Finite Automaton",
          "Turing Machine"
        ],
        "correctIndex": 2,
        "explanation": "Regular languages are recognized by finite automata."
      },
      {
        "topic": "CSPC3001 · Mod V",
        "question": "Which grammar generates context-free languages?",
        "options": [
          "Type 0",
          "Type 1",
          "Type 2",
          "Type 3"
        ],
        "correctIndex": 2,
        "explanation": "Type 2 is Context-Free Grammar."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "Which CPU scheduling algorithm uses a fixed time quantum?",
        "options": [
          "FCFS",
          "SJF",
          "Round Robin",
          "Priority"
        ],
        "correctIndex": 2,
        "explanation": "Round Robin gives each process a fixed time quantum."
      },
      {
        "topic": "CSPC3002 · Mod I–II",
        "question": "What are the four necessary conditions for deadlock?",
        "options": [
          "FIFO, LRU, SJF, RR",
          "Mutual exclusion, hold and wait, no preemption, circular wait",
          "Paging, segmentation, swapping, demand paging",
          "Read, write, execute, delete"
        ],
        "correctIndex": 1,
        "explanation": "All four conditions must exist simultaneously for deadlock in the standard model."
      }
    ]
  },
  {
    "id": "sq-combined-core",
    "title": "Core CSE Rapid Mock — CN, TOC, OS & AI/ML (24 MCQs)",
    "subject": "All Subjects",
    "moduleLabel": "Combined",
    "scope": "combined",
    "durationMinutes": 25,
    "questions": [
      {
        "topic": "CSPC2007 · Mod I",
        "question": "How many layers are present in the OSI model?",
        "options": [
          "4",
          "5",
          "7",
          "8"
        ],
        "correctIndex": 2,
        "explanation": "OSI has seven layers."
      },
      {
        "topic": "CSPC2007 · Mod I",
        "question": "Which layer performs routing?",
        "options": [
          "Physical",
          "Network",
          "Transport",
          "Session"
        ],
        "correctIndex": 1,
        "explanation": "The Network Layer handles logical addressing and routing."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "Which layer is responsible for framing?",
        "options": [
          "Physical",
          "Data Link",
          "Network",
          "Transport"
        ],
        "correctIndex": 1,
        "explanation": "The Data Link Layer divides the bit stream into frames."
      },
      {
        "topic": "CSPC2007 · Mod II",
        "question": "In bit stuffing, when is a 0 inserted in the HDLC example?",
        "options": [
          "After three consecutive 1s",
          "After four consecutive 1s",
          "After five consecutive 1s",
          "After six consecutive 1s"
        ],
        "correctIndex": 2,
        "explanation": "A zero is inserted after five consecutive 1s."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which device works at the Network Layer?",
        "options": [
          "Hub",
          "Repeater",
          "Router",
          "Bridge"
        ],
        "correctIndex": 2,
        "explanation": "Router forwards packets using IP addresses."
      },
      {
        "topic": "CSPC2007 · Mod III",
        "question": "Which protocol prevents switching loops?",
        "options": [
          "HTTP",
          "STP",
          "FTP",
          "SMTP"
        ],
        "correctIndex": 1,
        "explanation": "Spanning Tree Protocol prevents Layer 2 switching loops."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "How many bits are present in an IPv4 address?",
        "options": [
          "16 bits",
          "32 bits",
          "64 bits",
          "128 bits"
        ],
        "correctIndex": 1,
        "explanation": "IPv4 contains 32 bits."
      },
      {
        "topic": "CSPC2007 · Mod IV",
        "question": "Which protocol converts IP address into MAC address?",
        "options": [
          "RARP",
          "DHCP",
          "ARP",
          "ICMP"
        ],
        "correctIndex": 2,
        "explanation": "ARP resolves an IPv4 address to a MAC address."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which is the topmost layer of the OSI model?",
        "options": [
          "Network",
          "Transport",
          "Application",
          "Data Link"
        ],
        "correctIndex": 2,
        "explanation": "Application Layer is the seventh and topmost OSI layer."
      },
      {
        "topic": "CSPC2007 · Mod V",
        "question": "Which protocol is used for web browsing?",
        "options": [
          "FTP",
          "HTTP",
          "TELNET",
          "SMTP"
        ],
        "correctIndex": 1,
        "explanation": "HTTP transfers web resources between clients and servers."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which data structure is used in BFS?",
        "options": [
          "Stack",
          "Queue",
          "Priority Queue",
          "Array"
        ],
        "correctIndex": 1,
        "explanation": "BFS uses Queue (FIFO) to explore nodes level by level."
      },
      {
        "topic": "CSPC3003 · Mod I",
        "question": "Which search algorithm uses f(n) = g(n) + h(n)?",
        "options": [
          "DFS",
          "BFS",
          "A*",
          "Greedy"
        ],
        "correctIndex": 2,
        "explanation": "A* combines actual path cost and estimated remaining cost."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "Which algorithm is used in two-player competitive games?",
        "options": [
          "BFS",
          "Mini-Max",
          "DFS",
          "UCS"
        ],
        "correctIndex": 1,
        "explanation": "Mini-Max selects the best move assuming both players play optimally."
      },
      {
        "topic": "CSPC3003 · Mod II",
        "question": "What is the pruning condition in Alpha-Beta?",
        "options": [
          "α = 0",
          "β = 0",
          "α ≥ β",
          "α < β"
        ],
        "correctIndex": 2,
        "explanation": "When alpha is greater than or equal to beta, further exploration can be stopped."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "Which formula is used to update probability using new evidence?",
        "options": [
          "Bayes' Rule",
          "Markov Rule",
          "Mini-Max",
          "Resolution"
        ],
        "correctIndex": 0,
        "explanation": "Bayes' Rule calculates posterior probability using prior probability and new evidence."
      },
      {
        "topic": "CSPC3003 · Mod III",
        "question": "What does a Bayesian Network use to represent relationships?",
        "options": [
          "Stacks",
          "Nodes and directed edges",
          "Queues",
          "Only tables"
        ],
        "correctIndex": 1,
        "explanation": "A Bayesian Network uses a directed acyclic graph and conditional probability tables."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which learning method stores previously solved problems?",
        "options": [
          "Induction",
          "Rote Learning",
          "Statistical Learning",
          "EBL"
        ],
        "correctIndex": 1,
        "explanation": "Rote learning stores and retrieves previously learned solutions."
      },
      {
        "topic": "CSPC3003 · Mod IV",
        "question": "Which method learns from expert instructions?",
        "options": [
          "Learning by Taking Advice",
          "Induction",
          "Rote Learning",
          "Statistical Learning"
        ],
        "correctIndex": 0,
        "explanation": "It uses instructions or suggestions from an expert."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "Which data structure is used in BFS?",
        "options": [
          "Stack",
          "Queue",
          "Tree",
          "Graph"
        ],
        "correctIndex": 1,
        "explanation": "BFS uses FIFO Queue and explores nodes level by level."
      },
      {
        "topic": "CSPC3003 · High-Priority",
        "question": "What is the formula for A* search?",
        "options": [
          "f(n)=h(n)",
          "f(n)=g(n)",
          "f(n)=g(n)+h(n)",
          "f(n)=g(n)-h(n)"
        ],
        "correctIndex": 2,
        "explanation": "A* combines actual path cost and estimated remaining cost."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "What does a* represent?",
        "options": [
          "One or more repetitions",
          "Zero or more repetitions",
          "Exactly one a",
          "Empty language"
        ],
        "correctIndex": 1,
        "explanation": "Kleene Star allows zero or more repetitions, including ε."
      },
      {
        "topic": "CSPC3001 · Mod II",
        "question": "Which identity is correct?",
        "options": [
          "R∅ = R",
          "Rε = ε",
          "R + ∅ = R",
          "RS = SR"
        ],
        "correctIndex": 2,
        "explanation": "Union with the empty language leaves R unchanged."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "What is the general production form of a CFG?",
        "options": [
          "AB → a",
          "A → α",
          "a → A",
          "AB → CD"
        ],
        "correctIndex": 1,
        "explanation": "A CFG has exactly one non-terminal on the left side."
      },
      {
        "topic": "CSPC3001 · Mod III",
        "question": "Which derivation replaces the leftmost non-terminal first?",
        "options": [
          "Rightmost derivation",
          "Leftmost derivation",
          "Reverse derivation",
          "Tree derivation"
        ],
        "correctIndex": 1,
        "explanation": "Leftmost derivation always expands the leftmost non-terminal."
      }
    ]
  }
];
}
