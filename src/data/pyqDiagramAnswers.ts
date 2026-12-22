/**
 * Structured, mark-wise exam answers (10-Mark breakdown + Diagram + 2-Mark companion answer)
 * for every single one of the 28 modules across all 6 BPUT 5th-semester subjects.
 * Uses crisp Unicode math notation so MarkdownContent renders cleanly without LaTeX plugins.
 */

export interface ModuleAnswerBlueprint {
  coreConcept: string;
  diagramTitle: string;
  diagramAscii: string;
  detailedPoints: string[];
  exampleOrFormula: string;
}

const SHORT_ANSWERS: Record<string, string> = {
  // CN
  'Differentiate between OSI and TCP/IP reference models in two key points.':
    '1. **Layers:** OSI has **7 layers** (separating Session, Presentation, and Application), whereas TCP/IP has **4 layers** (merging them into Application).\n2. **Origin:** OSI is a conceptual **reference model** defined before protocols; TCP/IP was built from working **Internet protocols** first.',
  'Define attenuation, distortion, and noise in physical signal transmission.':
    '- **Attenuation:** Loss of signal strength/energy over distance (measured in dB).\n- **Distortion:** Change in signal shape because different frequency components travel at different speeds.\n- **Noise:** Unwanted random electrical/thermal interference added to the original signal.',
  'State Nyquist bit-rate formula and Shannon channel capacity formula.':
    '- **Nyquist (Noiseless):** **C = 2B · log₂(L)** bps (where B = bandwidth in Hz, L = signal levels).\n- **Shannon (Noisy):** **C = B · log₂(1 + SNR)** bps (where SNR is linear, 10^(dB/10)).',
  'Why is framing required in the Data Link Layer?':
    'Framing wraps network-layer packets with explicit **header/trailer delimiters** so the receiver can accurately detect where each frame **starts and ends** inside a continuous stream of raw bits, enabling error checking and retransmission.',
  'Compare the maximum throughput of Pure ALOHA and Slotted ALOHA.':
    '- **Pure ALOHA:** Vulnerable time = 2·Tfr, max efficiency ≈ **18.4%** (at G = 0.5).\n- **Slotted ALOHA:** Vulnerable time = Tfr (synchronized slots), max efficiency ≈ **36.8%** (at G = 1).',
  'State the maximum sender window size for Go-Back-N and Selective Repeat with m-bit sequence numbers.':
    '- **Go-Back-N ARQ:** Max sender window = **2^m − 1** (receiver window = 1).\n- **Selective Repeat ARQ:** Max sender window = **2^(m−1)** (equal to receiver window = 2^(m−1)).',
  'What is the count-to-infinity problem in Distance Vector Routing?':
    'When a link breaks, neighboring routers slowly exchange **stale distance estimates**, incrementing hop counts by +1 back and forth toward infinity instead of quickly recognizing the destination is unreachable. Mitigated by **Split Horizon** and **Poison Reverse**.',
  'Differentiate between a Layer-2 Switch and a Layer-3 Router.':
    '- **Layer-2 Switch:** Forwards **frames** within a single LAN using **MAC addresses** (no broadcast boundary).\n- **Layer-3 Router:** Forwards **packets** between different networks using **IP addresses** and routing tables (breaks broadcast domains).',
  'Define jitter and throughput in Quality of Service (QoS).':
    '- **Throughput:** Actual rate of successfully delivered bits per second across a network link.\n- **Jitter:** Variation in packet arrival delay (critical for real-time audio/video calls).',
  'How many usable host IP addresses are available in a /26 IPv4 subnet?':
    'Host bits = 32 − 26 = 6. Total addresses = 2⁶ = 64. Subtracting 1 Network ID and 1 Broadcast ID gives **64 − 2 = 62 usable host IPs**.',
  'State the purpose of ARP and ICMP protocols.':
    '- **ARP (Address Resolution Protocol):** Maps a known **IPv4 address** to its physical **MAC address** on a LAN.\n- **ICMP (Internet Control Message Protocol):** Reports network errors and diagnostics (e.g., `ping` echo request/reply, destination unreachable).',
  'Write the 4-step DHCP DORA message exchange.':
    '**D**iscover (client broadcast) → **O**ffer (server IP lease offer) → **R**equest (client selects lease) → **A**cknowledge (server confirms IP, mask, gateway, DNS).',
  'Why does FTP use two separate TCP connections (ports 20 and 21)?':
    'FTP separates **out-of-band control** from data: **Port 21** stays open for commands/replies (`USER`, `GET`, `QUIT`), while **Port 20** opens temporarily only to transfer actual files or directory listings.',
  'Differentiate between POP3 and IMAP email retrieval protocols.':
    '- **POP3 (Port 110):** Downloads mail to a single device and usually deletes it from the server (minimal sync).\n- **IMAP (Port 143):** Keeps mail on the server and **synchronizes folders/read status** across multiple devices.',
  'What does HTTP status code 404 and 500 indicate?':
    '- **404 Not Found:** Client-side error — requested URL/resource does not exist on the server.\n- **500 Internal Server Error:** Server-side error — unexpected failure inside the web server/application.',

  // TOC
  'Differentiate between ∅ (empty language) and {ε} (language with empty string).':
    '- **∅ (Empty Language):** Contains **0 strings** (|∅| = 0).\n- **{ε}:** Contains **1 string**, which is the empty string ε of length 0 (|{ε}| = 1).',
  'Give the formal 5-tuple definition of a Deterministic Finite Automaton (DFA).':
    '**M = (Q, Σ, δ, q₀, F)** where **Q** = finite states, **Σ** = input alphabet, **δ: Q × Σ → Q** = transition function, **q₀ ∈ Q** = start state, and **F ⊆ Q** = accepting states.',
  'State the key difference between a Moore machine and a Mealy machine.':
    '- **Moore Machine:** Output depends **only on the current state** (λ: Q → Δ).\n- **Mealy Machine:** Output depends on **current state AND input symbol** (λ: Q × Σ → Δ).',
  'State Arden’s Theorem with its necessary condition.':
    'If P and Q are regular expressions over Σ and **P does not contain ε**, then the equation **R = Q + RP** has the unique solution **R = QP*** .',
  'Write a regular expression for binary strings with an even number of 0s.':
    'Regular expression: **1*(01*01*)* ** (equivalently `(1 + 01*0)*`). Every `0` must be paired with another `0`, with any number of `1`s between them.',
  'Name any four closure properties of regular languages.':
    'Regular languages are closed under **Union**, **Concatenation**, **Kleene Star**, **Intersection**, **Complement**, and **Set Difference**.',
  'When is a Context-Free Grammar (CFG) called ambiguous?':
    'A CFG is **ambiguous** if at least one string w ∈ L(G) has **two or more distinct parse trees** (equivalently, two or more leftmost or rightmost derivations).',
  'Write the exact production rules allowed in Chomsky Normal Form (CNF).':
    'Every rule in CNF must take one of the forms: **A → BC** (two non-terminals) or **A → a** (single terminal), plus **S → ε** only if ε ∈ L(G).',
  'Compare DPDA and NPDA in terms of expressive power.':
    '**NPDA is strictly more powerful than DPDA.** NPDA recognizes all Context-Free Languages (e.g., even palindromes w·wᴿ), whereas DPDA recognizes only Deterministic CFLs (DCFLs).',
  'State the Church–Turing Thesis in two sentences.':
    'Every effectively computable algorithmic function can be computed by a standard **Turing Machine**. Thus, the Turing Machine formally captures the intuitive notion of an “algorithm.”',
  'Differentiate between Recursive (decidable) and Recursively Enumerable languages.':
    '- **Recursive (Decidable):** TM **halts on every input** — accepts if w ∈ L, rejects if w ∉ L.\n- **Recursively Enumerable (RE):** TM halts and accepts if w ∈ L, but may **loop forever** if w ∉ L.',
  'What is a Linear Bounded Automaton (LBA)?':
    'An LBA is a **nondeterministic Turing Machine** whose read/write head is restricted to the tape cells occupied by the input string (bounded linearly by input length); it recognizes **Context-Sensitive Languages (Type 1)**.',
  'List all 4 language types in the Chomsky Hierarchy with their corresponding automata.':
    '- **Type 3 (Regular):** Finite Automaton (DFA/NFA)\n- **Type 2 (Context-Free):** Pushdown Automaton (PDA)\n- **Type 1 (Context-Sensitive):** Linear Bounded Automaton (LBA)\n- **Type 0 (Recursively Enumerable):** Turing Machine (TM)',
  'Differentiate between complexity classes P and NP.':
    '- **P:** Decision problems **solvable** in polynomial time by a deterministic TM.\n- **NP:** Decision problems whose solutions can be **verified** in polynomial time (or solved on an NDTM in polynomial time).',
  'Define NP-Hard vs NP-Complete problems.':
    '- **NP-Hard:** At least as hard as every problem in NP (may not be in NP itself, e.g., Halting Problem).\n- **NP-Complete:** Both **in NP** AND **NP-Hard** (e.g., SAT, 3-SAT, Clique).',

  // OS
  'Differentiate between multiprogramming and time-sharing operating systems.':
    '- **Multiprogramming:** Keeps multiple jobs in memory to maximize **CPU utilization** (switches when a job waits for I/O).\n- **Time-Sharing:** Rapidly switches CPU using short **time quanta** to provide interactive **response time** to users.',
  'What is a Process Control Block (PCB)? List four fields stored in it.':
    'A **PCB** is the kernel data structure representing a single process. Four key fields: **Process ID (PID)**, **Process State**, **Program Counter & CPU Registers**, and **Memory/Scheduling Info**.',
  'Define the convoy effect in FCFS CPU scheduling.':
    'In FCFS, when a long **CPU-bound process** arrives first, all shorter processes must wait behind it, inflating average waiting time and leaving I/O devices idle.',
  'List the three mandatory requirements for solving the Critical Section problem.':
    '1. **Mutual Exclusion** (at most one process in CS)\n2. **Progress** (selection cannot be postponed indefinitely)\n3. **Bounded Waiting** (limit on how many times others enter before a waiting process).',
  'State the four Coffman conditions necessary for deadlock.':
    '1. **Mutual Exclusion**\n2. **Hold and Wait**\n3. **No Preemption**\n4. **Circular Wait** (all 4 must hold simultaneously).',
  'Define Need[i] formula in Banker’s Algorithm.':
    '**Need[i][j] = Max[i][j] − Allocation[i][j]** — represents the remaining resources process Pᵢ may still request to finish execution.',
  'Differentiate between internal and external fragmentation.':
    '- **Internal Fragmentation:** Wasted space **inside** an allocated block (e.g., fixed partition/last page).\n- **External Fragmentation:** Total free memory is enough, but scattered in **non-contiguous small holes**.',
  'What is the purpose of a Translation Lookaside Buffer (TLB)?':
    'A **TLB** is a fast associative hardware cache storing recent **Page-to-Frame mappings**, drastically reducing memory access latency by avoiding extra page-table lookups in RAM.',
  'Define Belady’s Anomaly and name one algorithm that suffers from it.':
    '**Belady’s Anomaly** occurs when increasing the number of page frames unexpectedly causes **more page faults**. **FIFO** page replacement suffers from this anomaly (LRU and Optimal do not).',
  'Write the three components of magnetic disk access time.':
    '**Access Time = Seek Time + Rotational Latency + Transfer Time**',
  'Differentiate between RAID 0, RAID 1, and RAID 5.':
    '- **RAID 0:** Striping only (fastest, zero fault tolerance).\n- **RAID 1:** Mirroring (high reliability, 50% storage overhead).\n- **RAID 5:** Striping + distributed parity (tolerates 1 disk failure efficiently).',
  'What is DMA (Direct Memory Access)?':
    '**DMA** allows high-speed I/O controllers to transfer data blocks **directly between disk/device and RAM** without CPU intervention per byte, interrupting the CPU only when the transfer finishes.',
  'Differentiate between Hard and Soft Real-Time Operating Systems.':
    '- **Hard RTOS:** Missing a single deadline causes **system failure** (e.g., airbags, pacemakers).\n- **Soft RTOS:** Occasional missed deadlines degrade quality gracefully without catastrophe (e.g., video streaming).',
  'Define location transparency in a distributed system.':
    '**Location transparency** means users and applications access files/services by logical name **without knowing their physical server or network address**.',
  'What is priority inversion in RTOS?':
    'When a **high-priority task** blocks waiting for a lock held by a **low-priority task**, which gets preempted by a **medium-priority task** — fixed via **Priority Inheritance**.',

  // AI/ML
  'Expand PEAS and write the PEAS description for an autonomous taxi.':
    '**PEAS:** Performance, Environment, Actuators, Sensors.\n- **Autonomous Taxi:** *P:* Safe, fast, legal trip · *E:* Roads, traffic, pedestrians · *A:* Steering, brake, throttle · *S:* Cameras, LiDAR, GPS, speedometer.',
  'Define an admissible heuristic in A* search.':
    'A heuristic h(n) is **admissible** if it **never overestimates** the true minimum cost h*(n) to reach the goal: **0 ≤ h(n) ≤ h*(n)**. Admissibility guarantees A* optimality.',
  'Differentiate between uninformed and informed search with one example each.':
    '- **Uninformed (Blind):** Uses no domain knowledge beyond problem definition (e.g., **BFS, DFS**).\n- **Informed (Heuristic):** Uses heuristic estimate h(n) to guide toward goal (e.g., **A*, Greedy Best-First**).',
  'When does Alpha-Beta pruning cut off a search branch?':
    'A branch is pruned whenever **α ≥ β**, meaning the current player already has a better guaranteed move elsewhere, so remaining children cannot affect the final decision.',
  'State Modus Ponens and define a Horn Clause.':
    '- **Modus Ponens:** From α and (α ⇒ β), infer β.\n- **Horn Clause:** A disjunction of literals with **at most one positive literal** (basis of Prolog/rules).',
  'Differentiate between Forward Chaining and Backward Chaining.':
    '- **Forward Chaining:** Data-driven — starts from known **facts** and fires rules to derive new conclusions.\n- **Backward Chaining:** Goal-driven — starts from a **query** and works backward to check supporting facts.',
  'State Bayes’ Theorem with all four terms labelled.':
    '**P(A | B) = [ P(B | A) · P(A) ] / P(B)**\nWhere P(A | B) = **Posterior**, P(B | A) = **Likelihood**, P(A) = **Prior**, P(B) = **Evidence/Marginal**.',
  'What is stored in a Conditional Probability Table (CPT)?':
    'Each node in a Bayesian Network has a **CPT** storing the probability distribution of that variable **conditioned on every combination of its parent node values**.',
  'Name the two primary components of an Expert System.':
    '1. **Knowledge Base** (facts + IF-THEN production rules)\n2. **Inference Engine** (applies reasoning to derive advice/decisions).',
  'Differentiate between Rote Learning and Inductive Learning.':
    '- **Rote Learning:** Stores raw examples/results directly for lookup without generalization.\n- **Inductive Learning:** Extracts **general rules/hypotheses** from specific labeled examples to predict unseen cases.',
  'State Ockham’s Razor in machine learning.':
    'Prefer the **simplest hypothesis** consistent with the observed training data — unnecessarily complex models tend to **overfit** noise.',
  'What is the key idea of Explanation-Based Learning (EBL)?':
    '**EBL** uses existing **domain theory** to explain *why* a single training example satisfies a concept, then generalizes that explanation into a reusable rule.',
  'Differentiate between Overfitting and Underfitting.':
    '- **Overfitting (High Variance):** Model memorizes training noise — low train error, high test error.\n- **Underfitting (High Bias):** Model is too simple — high error on both train and test data.',
  'Write the formulas for Precision, Recall, and F1-score.':
    '- **Precision** = TP / (TP + FP) · **Recall** = TP / (TP + FN)\n- **F1-score** = 2 × (Precision × Recall) / (Precision + Recall)',
  'Compare Supervised, Unsupervised, and Reinforcement Learning.':
    '- **Supervised:** Labeled input-output pairs (classification/regression).\n- **Unsupervised:** Unlabeled data (clustering, PCA).\n- **Reinforcement:** Agent learns optimal policy via environment **rewards/penalties**.',

  // ED
  'Differentiate between an Entrepreneur and an Intrapreneur.':
    '- **Entrepreneur:** Founds an independent venture, raises own capital, and bears **full financial risk**.\n- **Intrapreneur:** Innovates inside an **existing company** using company resources with limited personal risk.',
  'Name the four types of entrepreneurs per Clarence Danhof.':
    '1. **Innovative** · 2. **Imitative (Adoptive)** · 3. **Fabian** (cautious) · 4. **Drone** (refuses to change).',
  'State McClelland’s Need for Achievement (n-Ach) theory briefly.':
    'David McClelland proposed that entrepreneurs are driven strongly by **n-Ach** (inner desire to excel at moderate, calculated risks and get clear feedback on results), alongside n-Pow and n-Aff.',
  'Define a Business Incubator and list two services it offers.':
    'A **Business Incubator** nurtures early-stage startups into viable companies. Services: **(1) Shared office/lab infrastructure** and **(2) Mentorship, legal support & seed-funding connections**.',
  'In which year was the Environment (Protection) Act enacted in India?':
    'The **Environment (Protection) Act** was enacted in **1986** (following the 1984 Bhopal gas tragedy) as an umbrella legislation for environmental protection.',
  'List four factors affecting industrial location selection.':
    '1. Proximity to **raw materials** · 2. Availability of **skilled labour** · 3. **Transport & power** infrastructure · 4. Nearness to **target market** & government subsidies.',
  'Write the formula for Net Working Capital and Break-Even Point.':
    '- **Net Working Capital** = Current Assets − Current Liabilities.\n- **BEP (units)** = Fixed Cost / (Selling Price per unit − Variable Cost per unit).',
  'List the 4 Ps of the Marketing Mix.':
    '**Product**, **Price**, **Place** (distribution), and **Promotion**.',
  'Expand SIDBI and DIC.':
    '- **SIDBI:** Small Industries Development Bank of India.\n- **DIC:** District Industries Centre.',
  'Define Industrial Sickness in Small-Scale Industries (SSIs).':
    'An SSI is classified as **sick** when it suffers continuous cash losses, erodes **50%+ of its peak net worth** over recent years, or defaults repeatedly on bank loan principal/interest.',
  'Give two early warning symptoms of industrial sickness.':
    '1. Persistent **cash-flow crunch** / declining capacity utilization.\n2. Delays in paying **suppliers, salaries, taxes, or bank EMIs**.',
  'Differentiate between internal and external causes of sickness.':
    '- **Internal:** Controllable issues inside the unit (poor management, weak marketing, fund diversion).\n- **External:** Beyond founder control (power cuts, recession, policy/tax shifts, raw material shortage).',

  // ENV
  'Write the desirable drinking water pH and fluoride limit per BIS (IS 10500).':
    'Per **BIS (IS 10500:2012)**: Desirable **pH = 6.5 – 8.5** · Desirable **Fluoride = 1.0 mg/L** (max permissible 1.5 mg/L).',
  'Define turbidity and name its measurement unit.':
    '**Turbidity** is the cloudiness/haziness of water caused by suspended colloidal particles scattering light; measured in **NTU** (Nephelometric Turbidity Unit).',
  'What is the function of a non-return (check) valve in water supply?':
    'A **check valve** permits water to flow in **only one direction**, automatically preventing backflow that could damage pumps or contaminate clean supply lines.',
  'Differentiate between sewage and sullage.':
    '- **Sewage:** Liquid waste containing **human excreta** (toilets) + domestic wastewater.\n- **Sullage (Greywater):** Domestic wastewater **without human excreta** (kitchens, baths, laundry).',
  'Expand BOD₅ and explain why COD is greater than or equal to BOD.':
    '**BOD₅:** 5-day Biochemical Oxygen Demand (at 20°C). **COD ≥ BOD** because COD oxidizes **both biodegradable and non-biodegradable** organic matter chemically, while BOD measures only the biodegradable fraction.',
  'What is self-cleansing velocity in sewers?':
    'The minimum flow velocity (**≈ 0.6 – 0.9 m/s**) required in sewers so suspended solids stay in suspension and **do not settle/deposit** at the pipe invert.',
  'Why is Carbon Monoxide (CO) dangerous to human blood?':
    'CO binds to hemoglobin **200–250× more strongly than O₂**, forming **carboxyhemoglobin (COHb)**, starving the brain and heart of oxygen.',
  'Differentiate between PM₁₀ and PM₂.₅.':
    '- **PM₁₀:** Respirable particulate matter **≤ 10 µm** (reaches upper lungs).\n- **PM₂.₅:** Fine particulate matter **≤ 2.5 µm** (penetrates deep into alveoli and bloodstream).',
  'Name the two primary gases responsible for acid rain.':
    '**Sulphur Dioxide (SO₂)** (forms H₂SO₄) and **Nitrogen Oxides (NOₓ)** (forms HNO₃).',
  'Define decibel (dB) and explain A-weighting (dBA).':
    '**Decibel (dB)** is a logarithmic unit of sound intensity ratio. **dBA** applies an A-weighting filter matching the **human ear’s frequency sensitivity** (less weight on very low/high frequencies).',
  'What is leachate in a sanitary landfill?':
    '**Leachate** is contaminated liquid formed when rainwater percolates through decomposing solid waste, dissolving organic pollutants and heavy metals — must be collected and treated before release.',
  'State the colour-coded bins used for wet and dry municipal solid waste.':
    '- **Green Bin:** Wet / biodegradable organic waste (food, garden).\n- **Blue Bin:** Dry / recyclable waste (paper, plastic, metal, glass).',
};

const MODULE_BLUEPRINTS: Record<string, ModuleAnswerBlueprint> = {
  // ======================= COMPUTER NETWORKS (CSPC2007) =======================
  'CSPC2007-1': {
    coreConcept:
      'Data communication moves structured bits across guided or unguided physical media under layered protocol architectures (**OSI 7-layer** and **TCP/IP 4-layer**). Every layer encapsulates the layer above it with a header (adding a **PDU** name) before transmission.',
    diagramTitle: 'OSI 7-Layer Encapsulation & Physical Media Stack',
    diagramAscii: `[7] Application   (Data)     -> HTTP, DNS, FTP, SMTP
[6] Presentation  (Data)     -> Encryption, Compression
[5] Session       (Data)     -> Dialog Control, Sync
[4] Transport     (Segment)  -> TCP / UDP, Ports
[3] Network       (Packet)   -> IP, Routing (Router)
[2] Data Link     (Frame)    -> MAC, CRC (Switch)
[1] Physical      (Bits)     -> Copper / Coax / Fiber`,
    detailedPoints: [
      '**Guided Media Comparison:** *Twisted Pair* (UTP/STP, low cost, up to 100 m), *Coaxial Cable* (braided shield, higher bandwidth than UTP), *Optical Fibre* (glass core + cladding, total internal reflection, immune to EMI, Gbps–Tbps over km).',
      '**Topologies:** *Mesh* (highest reliability, n(n−1)/2 links), *Star* (central switch, easy fault isolation), *Bus* (single backbone, collision-prone), *Ring* (token passing, break disrupts loop).',
      '**Impairments & Encoding:** Attenuation (loss over distance), Distortion (phase shift across frequencies), Noise (thermal/crosstalk). *Manchester* guarantees mid-bit transitions for clock sync.',
    ],
    exampleOrFormula:
      'For B = 4 kHz: **Noiseless (L = 8):** C = 2(4000)·log₂(8) = **24 kbps**. **Noisy (20 dB → SNR = 100):** C = 4000·log₂(101) ≈ **26.6 kbps**.',
  },
  'CSPC2007-2': {
    coreConcept:
      'The **Data Link Layer** ensures reliable hop-to-hop delivery over noisy links via **framing**, **error control (CRC/Hamming)**, **flow control (ARQ sliding windows)**, and **media access control (ALOHA / CSMA)**.',
    diagramTitle: 'Go-Back-N ARQ Sequence Diagram',
    diagramAscii: `Sender                    Receiver
  |--- Frame 0 (CRC ok) ---->|
  |<-------- ACK 1 ----------|
  |--- Frame 1 (LOST) --X    |
  |--- Frame 2 (discarded)-->|
  | [Timeout: resend F1, F2] |
  |--- Frame 1 ------------->|
  |<-------- ACK 2 ----------|`,
    detailedPoints: [
      '**CRC Procedure:** Append r zeros (degree of generator G) to data M, perform **modulo-2 XOR division** by G, replace trailing zeros with remainder R, transmit M+R. Receiver divides by G; remainder `0` = no detected error.',
      '**ARQ Comparison:** *Stop-and-Wait* (1 frame in flight, low link utilization), *Go-Back-N* (Ws = 2^m − 1, discards out-of-order frames, resends window), *Selective Repeat* (Ws = Wr = 2^(m−1), buffers out-of-order frames, resends only lost frame).',
      '**MAC Protocols:** Wired Ethernet uses **CSMA/CD** (detects collision via voltage spike & sends jam signal + binary exponential backoff). Wi-Fi uses **CSMA/CA** (uses RTS/CTS + NAV timer to *avoid* collisions).',
    ],
    exampleOrFormula:
      'Example: M = `110101`, G = `1011` (degree 3) → dividend `110101000` XOR-divided by `1011` produces the 3-bit CRC remainder `R` appended to form the transmitted codeword.',
  },
  'CSPC2007-3': {
    coreConcept:
      'Layer-3 networking handles **packet routing** (Distance Vector vs Link State), **congestion control** (Leaky/Token Bucket), and interconnection across LANs using **Repeaters, Bridges, Switches, Routers, and Gateways**.',
    diagramTitle: 'Leaky Bucket vs Token Bucket Traffic Shaping',
    diagramAscii: `Burst Input ---> [  Bucket (size B)  ] ---> Constant Output (r bps)   (Leaky)
                 (drops if overflow)

Token Gen (r/s)-> [ Token Pool (size B) ]
Packet Arrives -> [ Consume 1 Token     ] ---> Variable Burst Allowed (Token)`,
    detailedPoints: [
      '**Link State (Dijkstra / OSPF):** Every router floods topology to all nodes and runs Dijkstra locally for shortest paths — fast convergence, no count-to-infinity, higher CPU/memory.',
      '**Distance Vector (Bellman-Ford / RIP):** Routers share full routing vectors only with immediate neighbors — simple, low overhead, suffers from **count-to-infinity** (slow bad-news convergence).',
      '**Connecting Devices by OSI Layer:** *Physical:* Repeater/Hub · *Data Link:* Bridge/Switch (MAC table + STP loop prevention) · *Network:* Router (IP table) · *All Layers:* Gateway (protocol translation).',
    ],
    exampleOrFormula:
      'Bellman-Ford update rule: **Dₓ(y) = minᵥ { c(x, v) + Dᵥ(y) }** across all direct neighbors v.',
  },
  'CSPC2007-4': {
    coreConcept:
      'The **Internetwork & Transport** suite pairs **IPv4/IPv6 addressing & CIDR subnetting** with **ARP/ICMP/DHCP** support protocols and end-to-end delivery via **TCP** (reliable byte stream) or **UDP** (low-latency datagrams).',
    diagramTitle: 'TCP 3-Way Handshake & Connection Termination',
    diagramAscii: `Client                           Server
  |---- SYN (seq = x) ------------>|   (ESTABLISH)
  |<--- SYN+ACK (seq=y, ack=x+1) --|
  |---- ACK (ack = y+1) ---------->|
  |      [ Full-Duplex Data ]      |
  |---- FIN ---------------------->|   (CLOSE)
  |<--- ACK / FIN -----------------|
  |---- ACK ---------------------->|`,
    detailedPoints: [
      '**IPv4 vs IPv6:** IPv4 uses 32-bit addresses (variable 20–60B header, NAT needed, checksum at every hop). IPv6 uses **128-bit addresses**, fixed **40-byte base header**, no header checksum, built-in IPsec, and extension headers.',
      '**TCP vs UDP:** TCP (20–60B header, ordered, reliable, flow + congestion control) powers HTTP/FTP/SSH. UDP (8B header, connectionless, best-effort, fast) powers DNS/DHCP/VoIP.',
      '**TCP Congestion Control:** *Slow Start* (cwnd doubles per RTT up to ssthresh) → *Congestion Avoidance* (+1 MSS per RTT) → on loss: *Multiplicative Decrease* (ssthresh = cwnd/2, Fast Recovery).',
    ],
    exampleOrFormula:
      'Splitting `192.168.10.0/24` into **4 equal subnets** borrows 2 bits (`/26`, 64 IPs each): `.0–.63`, `.64–.127`, `.128–.191`, `.192–.255` (62 usable hosts per subnet).',
  },
  'CSPC2007-5': {
    coreConcept:
      'The **Application Layer** provides user-facing network services using the **client-server model** over TCP/UDP ports: **DNS** (name resolution), **HTTP/HTTPS** (web), **FTP** (files), **SMTP/MIME/POP3/IMAP** (email), and **SSH/TELNET** (remote login).',
    diagramTitle: 'Email Architecture (SMTP + POP3 / IMAP)',
    diagramAscii: `[Sender MUA] --SMTP(25)--> [Sender Mail Server]
                                 |
                             SMTP (25)
                                 v
[Receiver MUA] <--POP3(110)/IMAP(143)-- [Receiver Mail Server]`,
    detailedPoints: [
      '**DNS Hierarchy & Resolution:** Root (`.`) → TLD (`.com`, `.in`) → Authoritative DNS. In **Recursive** lookup, the local resolver chases all servers for the client; in **Iterative** lookup, each server returns a referral address.',
      '**HTTP/HTTPS:** Stateless request-response (`GET`, `POST`, `PUT`, `DELETE` + status codes `2xx/3xx/4xx/5xx`). **HTTP/1.1** uses persistent TCP connections (Keep-Alive); HTTPS adds TLS encryption on port 443.',
      '**FTP & Remote Access:** FTP uses **Port 21** (control) + **Port 20** (data). **TELNET (23)** sends plaintext; **SSH (22)** encrypts credentials and sessions securely.',
    ],
    exampleOrFormula:
      'Key Well-Known Ports: `DNS:53`, `FTP:20/21`, `SSH:22`, `TELNET:23`, `SMTP:25`, `HTTP:80`, `POP3:110`, `IMAP:143`, `HTTPS:443`.',
  },

  // ======================= THEORY OF COMPUTATION (CSPC3001) =======================
  'CSPC3001-1': {
    coreConcept:
      'Finite Automata are abstract state machines **M = (Q, Σ, δ, q₀, F)** with finite memory that recognize **Regular Languages**. **DFA, NFA, and ε-NFA** share identical expressive power.',
    diagramTitle: 'DFA Accepting Binary Strings Divisible by 3',
    diagramAscii: `        0                   1
     +-----+             +-----+
     |     v             |     v
  ->((q0)) --1--> (q1) --0--> (q2)
       ^   <--1---  |   <--0--- ^
       +------------+           | (1 loops on q2)`,
    detailedPoints: [
      '**Divisible-by-3 Rule:** Track remainder r ∈ {0, 1, 2} via **δ(qᵣ, b) = q_((2r+b) mod 3)**. Accepting state = q₀.',
      '**ε-NFA → DFA (Subset Construction):** Compute ε-closure(q₀) as the start state. For each subset state S and symbol a ∈ Σ, compute δ′(S, a) = ⋃_{q∈S} ε-closure(δ(q, a)).',
      '**DFA Minimization:** Remove unreachable states → partition states into accepting vs non-accepting groups (P₀) → refine until every pair in a group transitions to the same equivalence class.',
    ],
    exampleOrFormula:
      'Check `"110"` (6₁₀): **q₀ —(1)→ q₁ —(1)→ q₀ —(0)→ q₀** (**Accepted**, since 6 mod 3 = 0).',
  },
  'CSPC3001-2': {
    coreConcept:
      '**Regular Expressions**, **Right/Left-Linear Grammars**, and **Finite Automata** all characterize Regular Languages. **Arden’s Theorem** extracts regex from FA, while the **Pumping Lemma** proves non-regularity.',
    diagramTitle: 'Regular Language Equivalence & Pumping Split',
    diagramAscii: `[Regex] <--Thompson--> [ε-NFA] <--Subset--> [DFA]
   ^                                          |
   +----------- Arden's Theorem --------------+

Pumping Split:  w = x | y | z   (|xy| ≤ p, |y| ≥ 1)
                Pump: x y^i z ∈ L  for all i ≥ 0`,
    detailedPoints: [
      '**Pumping Lemma Proof (L = {aⁿbⁿ}):** Assume L is regular with pumping length p. Pick w = aᵖbᵖ ∈ L. Since |xy| ≤ p, y = aᵏ (k ≥ 1). Pumping i = 2 yields a^(p+k)·bᵖ ∉ L — **Contradiction!**',
      '**Arden’s Theorem:** Write state equations Rᵢ = Σ Rⱼ·aⱼᵢ (+ ε if start state). Apply **R = Q + RP ⇒ R = QP*** (when ε ∉ P) repeatedly until the accepting state equation depends only on Σ.',
      '**Closure Properties:** Regular languages remain closed under Union, Intersection, Concatenation, Kleene Star, Complement, Difference, and Reversal.',
    ],
    exampleOrFormula:
      'Key Regular Equivalence: `(0+1)*1(0+1)` accepts all binary strings whose **second-last bit is `1`**.',
  },
  'CSPC3001-3': {
    coreConcept:
      '**Context-Free Grammars (CFGs)** generate Context-Free Languages recognized by **Pushdown Automata (PDAs)** equipped with a LIFO stack. Normal forms (**CNF/GNF**) standardize CFGs for parsing.',
    diagramTitle: 'PDA Accepting L = {aⁿbⁿ | n ≥ 1}',
    diagramAscii: `State q0 (Push Phase):     a, Z0 -> A Z0   |   a, A -> AA
Transition on first 'b':   b, A  -> ε      (move to q1)
State q1 (Pop Phase):      b, A  -> ε
Accept on Empty Stack:     ε, Z0 -> ε      (move to qf)`,
    detailedPoints: [
      '**CFG Simplification Pipeline:** (1) Remove **ε-productions** → (2) Remove **unit productions** (A → B) → (3) Remove **useless/unreachable symbols** → (4) Convert to **CNF** (A → BC or A → a).',
      '**Greibach Normal Form (GNF):** Every production has the shape **A → aα** (one leading terminal followed by zero or more non-terminals), eliminating left recursion.',
      '**CFL Pumping Lemma (L = {aⁿbⁿcⁿ}):** Split w = uvxyz with |vxy| ≤ p, |vy| ≥ 1. Substring vxy spans at most 2 distinct symbols, so pumping i = 2 breaks equal counts of a, b, c — **Not CFL!**',
    ],
    exampleOrFormula:
      'Trace `"aabb"` on PDA: **(q₀, aabb, Z₀) ⊢ (q₀, abb, AZ₀) ⊢ (q₀, bb, AAZ₀) ⊢ (q₁, b, AZ₀) ⊢ (q₁, ε, Z₀) ⊢ Accept**.',
  },
  'CSPC3001-4': {
    coreConcept:
      'A **Turing Machine (TM)** adds an infinite read/write tape to finite control, defining the boundary of algorithmic computability (**Church–Turing Thesis**). Problems like the **Halting Problem** are provably **undecidable**.',
    diagramTitle: 'Turing Machine Tape Trace for {aⁿbⁿcⁿ}',
    diagramAscii: `Infinite Tape: [ B | X | a | Y | b | Z | c | B ]
                             ^
                       [ Read/Write Head ]
                       |  Finite Control |
Cycle: Mark 'a'->'X' -> Scan right, mark 'b'->'Y'
       -> Scan right, mark 'c'->'Z' -> Return left`,
    detailedPoints: [
      '**TM 7-Tuple:** M = (Q, Σ, Γ, δ, q₀, B, F) where **δ: Q × Γ → Q × Γ × {L, R}**.',
      '**Halting Problem Undecidability:** Assume decider H(M, w) exists. Construct diagonal machine D(M) that loops if H(M, M) accepts and halts if H(M, M) rejects. Running D(D) creates a paradox: **halts iff it loops** — contradiction!',
      '**Rice’s Theorem & Decidability:** Every non-trivial semantic property of L(M) is undecidable. Theorem: L is recursive (decidable) **iff** both L and L′ are recursively enumerable.',
    ],
    exampleOrFormula:
      'Mapping reducibility: If **A ≤ₘ B** and A is undecidable, then **B is also undecidable**.',
  },
  'CSPC3001-5': {
    coreConcept:
      'The **Chomsky Hierarchy** classifies formal languages by grammar restrictions and machine power (Types 3→0), while **Complexity Theory (P, NP, NP-Complete, NP-Hard)** classifies problems by polynomial-time solvability/verifiability.',
    diagramTitle: 'Chomsky Hierarchy & P / NP Complexity Inclusion',
    diagramAscii: `Chomsky Inclusion:
  [ Type 0: RE (TM)
    [ Type 1: CSL (LBA)
      [ Type 2: CFL (PDA)
        [ Type 3: Regular (FA) ] ] ] ]

Complexity (assuming P ≠ NP):
  [ P ] ⊂ [ NP ] ∩ [ NP-Hard ]  =>  NP-Complete (SAT, 3-SAT, Clique)`,
    detailedPoints: [
      '**Type 3 (Regular):** A → aB or a · FA · e.g., a*b*. **Type 2 (CFL):** A → α · PDA · e.g., aⁿbⁿ.',
      '**Type 1 (CSL):** |α| ≤ |β| · LBA · e.g., aⁿbⁿcⁿ. **Type 0 (RE):** Unrestricted α → β · TM.',
      '**Cook–Levin & Reductions:** **SAT** was the first proven NP-Complete problem. To show X is NP-Complete: (1) prove X ∈ NP (poly-time verifier) and (2) poly-time reduce a known NP-Complete problem Y ≤ₚ X (e.g., `SAT → 3-SAT → Clique → Vertex Cover`).',
    ],
    exampleOrFormula:
      'Key rule: If **any** NP-Complete problem is ever solved in polynomial time, then **P = NP**.',
  },

  // ======================= OPERATING SYSTEMS (CSPC3002) =======================
  'CSPC3002-1': {
    coreConcept:
      'The OS manages processes via the **5-state lifecycle & PCB**, switches between **User/Kernel mode** via system calls, and allocates CPU time using **FCFS, SJF, SRTF, Priority, and Round Robin** scheduling.',
    diagramTitle: '5-State Process Lifecycle Diagram',
    diagramAscii: `[New] --admit--> [Ready] --dispatch--> [Running] --exit--> [Terminated]
                    ^                     |  |
                    +--- time quantum ----+  | I/O request
                    |                        v
                    +---- I/O complete -- [Waiting]`,
    detailedPoints: [
      '**Scheduling Trade-offs:** *FCFS* (non-preemptive, convoy effect), *SJF/SRTF* (optimal avg WT, risks starvation), *Priority* (solve starvation via **aging**), *Round Robin* (preemptive quantum q, fair interactive response).',
      '**Kernel Architectures:** *Monolithic* (fast, single address space, crash risk), *Layered* (clean modularity, overhead), *Microkernel* (minimal kernel, IPC-based user services, high stability).',
      '**Zombie vs Orphan:** *Zombie* = terminated process awaiting parent `wait()`. *Orphan* = running child whose parent exited (adopted by `init`/PID 1).',
    ],
    exampleOrFormula:
      'Core Formulas: **TAT = CT − AT** · **WT = TAT − BT** · **RT = First Run − AT**.',
  },
  'CSPC3002-2': {
    coreConcept:
      'Concurrent processes coordinate shared resources using **Mutexes, Semaphores, and Monitors** to prevent race conditions while avoiding/handling **deadlocks** (e.g., **Banker’s Algorithm**).',
    diagramTitle: "Banker's Algorithm Safe-Sequence Decision Flow",
    diagramAscii: `Compute: Need[i] = Max[i] - Allocation[i]
Set:     Work = Available, Finish[i] = false
Loop:    Find i with !Finish[i] AND Need[i] <= Work
         If found -> Work += Allocation[i], Finish[i] = true, append Pi
         If ALL Finish[i] == true => SAFE STATE (grant request)
         Else => UNSAFE STATE (deny/rollback)`,
    detailedPoints: [
      '**Coffman Deadlock Conditions:** Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait — breaking *any one* prevents deadlock.',
      '**Producer-Consumer with Semaphores:** `mutex = 1`, `empty = N`, `full = 0`. Producer calls `wait(empty); wait(mutex); ... signal(mutex); signal(full);`.',
      '**RAG Rule:** In a **single-instance** Resource Allocation Graph, a cycle **implies deadlock**. In a **multi-instance** graph, a cycle is *necessary but not sufficient*.',
    ],
    exampleOrFormula:
      'Banker’s check: Always verify **Requestᵢ ≤ Needᵢ** AND **Requestᵢ ≤ Available** before simulating allocation.',
  },
  'CSPC3002-3': {
    coreConcept:
      'Virtual memory separates logical and physical addresses via **Paging + Hardware TLB**, resolves missing pages via **Demand Paging**, and evicts frames using **FIFO, LRU, or Optimal** page replacement.',
    diagramTitle: 'Paging Address Translation with Hardware TLB',
    diagramAscii: `CPU Logical Address: [ Page # (p) | Offset (d) ]
                        |                |
                   +----+----> [ TLB ]   |
                   |   (hit)      |      |
                   |  (miss)   [Frame f] |
                   v              |      |
              [Page Table] -------+      v
                             Physical: [ f | d ]`,
    detailedPoints: [
      '**Page Replacement Comparison:** *FIFO* (simple queue, suffers **Belady’s Anomaly**), *LRU* (evicts least-recently used, stack algorithm, no anomaly), *Optimal (Belady)* (evicts farthest-future use — theoretical minimum faults).',
      '**Thrashing & Working Set:** Excessively low frames cause constant page faults, collapsing CPU utilization. Prevented via **Working-Set Model (Δ)** tracking active pages.',
      '**Contiguous Allocation:** *First-Fit* (fast, first hole), *Best-Fit* (smallest fit, tiny leftover holes), *Worst-Fit* (largest hole, slows allocation).',
    ],
    exampleOrFormula:
      '**Effective Access Time:** **EAT = h(t_TLB + t_m) + (1 − h)(t_TLB + 2t_m)** where h = TLB hit ratio.',
  },
  'CSPC3002-4': {
    coreConcept:
      'Secondary storage performance depends on **disk scheduling algorithms** (FCFS, SSTF, SCAN, C-SCAN, LOOK), **file allocation methods** (Contiguous, Linked, Indexed/Inode), and the **kernel I/O subsystem** (DMA/interrupts).',
    diagramTitle: 'File Allocation Structures Comparison',
    diagramAscii: `Contiguous:  [0][1][2][3]   (fast direct access, external frag)
Linked:      [0] -> [7] -> [2] -> [NULL]  (no ext frag, slow random)
Indexed:     [Index Block] -> {0, 7, 2, 9} (fast random, inode style)`,
    detailedPoints: [
      '**Disk Scheduling:** *FCFS* (fair, wild seeks), *SSTF* (lowest seek greedy, risks starvation), *SCAN (Elevator)* (sweeps to end cylinder & reverses), *C-SCAN* (one-way circular sweep, uniform wait), *LOOK/C-LOOK* (reverses at last request instead of track 0/199).',
      '**Unix Inode Structure:** Stores metadata + **12 direct pointers**, 1 single-indirect, 1 double-indirect, and 1 triple-indirect block pointer for huge scalable files.',
      '**Kernel I/O:** *Polling* (busy wait), *Interrupts* (CPU notified per transfer), *DMA* (block transfer directly to RAM), *Spooling* (queues slow devices like printers).',
    ],
    exampleOrFormula:
      'For queue `98,183,37,122,14,124,65,67` starting at `53` (range `0–199`): **FCFS = 640**, **SSTF = 236**, **SCAN (moving right) = 331** cylinders.',
  },
  'CSPC3002-5': {
    coreConcept:
      '**Distributed Operating Systems** unify independent networked nodes with transparency and fault tolerance (**RPC, DFS, Lamport Clocks**), while **Real-Time OS (RTOS)** guarantees deterministic task deadlines (**RMS & EDF**).',
    diagramTitle: 'Remote Procedure Call (RPC) Execution Flow',
    diagramAscii: `[Client App] -> [Client Stub: marshal args]
                       |   (network msg)
                       v
[Server App] <- [Server Stub: unmarshal] -> execute -> return`,
    detailedPoints: [
      '**Distributed Transparency:** Access, Location, Migration, Replication, Concurrency, and Failure transparency.',
      '**NFS / DFS Caching:** Clients cache file blocks locally for speed; consistency handled via stateless server checks, lease timeouts, or write-on-close semantics.',
      '**RTOS Scheduling:** *RMS (Rate-Monotonic)* = static priority (shorter period = higher priority, bound n(2^(1/n) − 1)). *EDF (Earliest Deadline First)* = dynamic priority, optimal up to **100% CPU utilization** on uniprocessor.',
    ],
    exampleOrFormula:
      'RMS utilization bound for n = 2 periodic tasks: **2(√2 − 1) ≈ 82.8%** (EDF allows up to **100%**).',
  },

  // ======================= AI & MACHINE LEARNING (CSPC3003) =======================
  'CSPC3003-1': {
    coreConcept:
      'Intelligent agents perceive environments and act via state-space search: **uninformed** (**BFS, DFS, UCS, IDDFS**) and **informed heuristic** (**Greedy Best-First, A***), plus **Constraint Satisfaction Problems (CSPs)**.',
    diagramTitle: 'A* Search Evaluation Loop & Agent Model',
    diagramAscii: `[Environment] --Sensors--> [Agent: f(n) = g(n) + h(n)] --Actuators--> [Actions]

Open List (Min-Heap ordered by lowest f(n)):
  1. Pop node n with min f(n) = path_cost g(n) + heuristic h(n)
  2. If n is Goal -> return optimal path
  3. Expand neighbors, push updated f values to Open List`,
    detailedPoints: [
      '**Uninformed Search Table:** *BFS* (complete, optimal unit cost, O(b^d) space), *DFS* (not complete/optimal, **O(bm) space**), *IDDFS* (combines BFS optimality + DFS linear space), *UCS* (optimal for positive edge weights).',
      '**A* Optimality:** Complete & optimal on trees if **h(n) is admissible** (h(n) ≤ h*(n)); optimal on graphs if **h(n) is consistent** (h(n) ≤ c(n, n′) + h(n′)).',
      '**CSP Heuristics:** *MRV* (Minimum Remaining Values — pick most constrained variable), *Degree Heuristic*, *Forward Checking* (prune neighbor domains early).',
    ],
    exampleOrFormula:
      'A* Priority: **f(n) = g(n) + h(n)**. Greedy Best-First sets f(n) = h(n) (ignores cost paid so far).',
  },
  'CSPC3003-2': {
    coreConcept:
      'Adversarial games use **Minimax with Alpha-Beta Pruning**, while knowledge-based agents represent rules in **Propositional / First-Order Logic (FOL)** and deduce answers via **Unification, Resolution, and Chaining**.',
    diagramTitle: 'Alpha-Beta Pruning on a 3-Level Game Tree',
    diagramAscii: `            [ MAX (α=-∞, β=+∞) ]
             /                \\
      [MIN: v=3]            [MIN: v≤2]
       /      \\              /      \\
     [3]      [5]          [2]      [X PRUNED]
   (Since α=3 ≥ β=2 at right MIN, skip right child!)`,
    detailedPoints: [
      '**Alpha-Beta Efficiency:** Worst ordering = O(b^m); **ideal move ordering** cuts search depth effectively in half: **O(b^(m/2))** without altering the root Minimax choice.',
      '**FOL → CNF Conversion Steps:** (1) Eliminate `↔` and `→` · (2) Move `¬` inward (De Morgan’s) · (3) Standardize variables · (4) **Skolemize** `∃` · (5) Drop `∀` · (6) Distribute `∨` over `∧`.',
      '**Chaining Comparison:** *Forward Chaining* (data-driven, bottom-up from known facts) vs *Backward Chaining* (goal-driven, top-down from query — ideal for diagnostics).',
    ],
    exampleOrFormula:
      'Unification example: **MGU(Knows(John, x), Knows(y, Bill)) = { y/John, x/Bill }**.',
  },
  'CSPC3003-3': {
    coreConcept:
      'Real-world uncertainty is modeled via **Bayes’ Theorem**, **Bayesian Networks (DAG + CPT)**, and **Hidden Markov Models (HMMs)**; domain expertise is codified in rule-based **Expert Systems** (e.g., MYCIN).',
    diagramTitle: 'Expert System Architecture Block Diagram',
    diagramAscii: `[User] <--> [ User Interface ] <--> [ Explanation Facility ]
                     |
             [ Inference Engine ] <--> [ Knowledge Base (Rules) ]
                     |
           [ Working Memory (Facts) ]   <-- [ Knowledge Acquisition ]`,
    detailedPoints: [
      '**Bayesian Network Joint Probability:** Factorizes cleanly by conditional independence: **P(X₁,…,Xₙ) = ∏ P(Xᵢ | Parents(Xᵢ))**.',
      '**HMM & Viterbi:** Models hidden states Sₜ emitting observable symbols Oₜ using transition + emission probabilities; **Viterbi** uses dynamic programming to find the most likely hidden state sequence.',
      '**Certainty Factors vs Bayes:** Classical systems like **MYCIN** used heuristic certainty factors (CF ∈ [−1, +1]); modern AI uses calibrated Bayesian inference.',
    ],
    exampleOrFormula:
      'Disease Bayes check: Even a 99%-accurate test for a 0.1% rare disease yields only ~9% posterior probability when false positives outweigh true cases.',
  },
  'CSPC3003-4': {
    coreConcept:
      'Learning agents generalize from experience using **Inductive Learning** (Version Spaces, Candidate-Elimination), **Deductive Explanation-Based Learning (EBL)**, and **Statistical Parameter Estimation (MLE, MAP, EM)**.',
    diagramTitle: 'Inductive vs Explanation-Based Learning (EBL)',
    diagramAscii: `Inductive:  [Many Examples]  --->  Generalize  ---> [Hypothesis h]
            (needs large data)

EBL:        [1 Example + Domain Theory] -> Explain -> [Reusable Rule]
            (deductive, data-efficient)`,
    detailedPoints: [
      '**Version Spaces (Candidate-Elimination):** Tracks the most specific boundary **S** and most general boundary **G** consistent with all seen examples; converges as positive examples generalize S and negative examples specialize G.',
      '**MLE vs MAP:** *MLE* maximizes likelihood P(D | θ) (can overfit small datasets). *MAP* maximizes posterior P(θ | D) ∝ P(D | θ)·P(θ) (adds prior regularization).',
      '**EM Algorithm:** Iteratively alternates **E-step** (estimate missing/latent expectations) and **M-step** (maximize parameters) for Gaussian Mixtures/HMMs.',
    ],
    exampleOrFormula:
      'Ockham’s Razor principle: Among competing hypotheses fitting training data equally well, choose the **lowest-complexity** model.',
  },
  'CSPC3003-5': {
    coreConcept:
      'Modern Machine Learning trains **Decision Trees (Entropy/IG)**, **Regression/Classification models** (Linear, Logistic, KNN, SVM, Naïve Bayes), **Ensembles (Random Forest/Boosting)**, and **Unsupervised (K-Means, PCA)** evaluated with Confusion Matrices.',
    diagramTitle: 'Confusion Matrix & Evaluation Metrics Layout',
    diagramAscii: `                     Predicted Positive   Predicted Negative
Actual Positive   |        TP          |         FN         |
Actual Negative   |        FP          |         TN         |

Accuracy  = (TP + TN) / Total       Precision = TP / (TP + FP)
Recall    = TP / (TP + FN)          F1-Score  = 2·P·R / (P + R)`,
    detailedPoints: [
      '**Decision Tree Split:** Entropy H(S) = −∑ pᵢ·log₂(pᵢ). **Information Gain** IG(S, A) = H(S) − ∑ (|Sᵥ|/|S|)·H(Sᵥ). Pick attribute A with **highest IG**.',
      '**Bagging vs Boosting:** *Bagging (Random Forest)* trains trees in parallel on bootstrap samples to **reduce variance**. *Boosting (AdaBoost/XGBoost)* trains sequentially correcting prior errors to **reduce bias**.',
      '**Bias-Variance & Cross-Validation:** High bias = underfitting; high variance = overfitting. Use **k-fold Cross-Validation** and regularization (L1/L2) to optimize generalization.',
    ],
    exampleOrFormula:
      'Given `TP=40, FP=10, FN=10, TN=40`: Accuracy = **80%**, Precision = **0.80**, Recall = **0.80**, F1 = **0.80**.',
  },

  // ======================= ENTREPRENEURSHIP DEVELOPMENT (HSHS3002) =======================
  'HSHS3002-1': {
    coreConcept:
      '**Entrepreneurship** is the process of identifying opportunities, mobilizing resources, bearing calculated risks, and creating economic value through innovation and enterprise building.',
    diagramTitle: 'Entrepreneurial Process & Role in Economy',
    diagramAscii: `[Opportunity] -> [Innovation & Risk] -> [Enterprise Creation]
                                               |
       +-------------------+-------------------+-------------------+
       v                   v                   v                   v
 [Job Creation]     [Wealth/GDP]      [Balanced Growth]    [Exports]`,
    detailedPoints: [
      '**Danhof’s Classification:** *Innovative* (introduces new products/methods), *Imitative* (adopts proven innovations quickly), *Fabian* (cautious, waits till failure looms), *Drone* (refuses change even at losses).',
      '**Core Traits & Motivation:** Need for Achievement (**n-Ach**), calculated risk-taking, creativity, resilience, leadership. *Pull factors* (independence, opportunity) vs *Push factors* (unemployment, necessity).',
      '**Entrepreneur vs Wage Employment:** Founders hold ownership, uncapped upside, and high risk; employees hold fixed salary, defined hours, and lower personal risk.',
    ],
    exampleOrFormula:
      'Schumpeter’s Innovation Theory links entrepreneurial **“creative destruction”** directly to long-term economic growth.',
  },
  'HSHS3002-2': {
    coreConcept:
      'Launching a **Small-Scale Enterprise (MSME)** follows structured opportunity scanning, **Feasibility Study & DPR**, location selection, **Incubation/Startup India**, and compliance with India’s **Industrial & Environmental Policies**.',
    diagramTitle: 'Steps to Set Up a Small-Scale Enterprise (MSME)',
    diagramAscii: `[1. Idea Scanning] -> [2. Market & Tech Feasibility] -> [3. Prepare DPR]
        |
[6. Launch & Ops] <- [5. Finance & Clearances] <- [4. Udyam Reg & Site]`,
    detailedPoints: [
      '**Industrial Policy Landmarks:** *1948* (mixed economy), *1956* (public sector lead & licensing), *1991 LPG Reforms* (Liberalization, Privatization, Globalization — abolished most licensing).',
      '**Environment (Protection) Act, 1986:** Umbrella act empowering Central Govt/CPCB/SPCBs to set emission standards, regulate hazardous waste, and penalize industrial polluters.',
      '**Incubators & Startups:** Offer workspace, prototyping labs, mentorship, IPR guidance, and seed funding bridges via Startup India & Atal Incubation Centres.',
    ],
    exampleOrFormula:
      'A **Detailed Project Report (DPR)** covers promoter profile, technical process, market demand, machinery cost, working capital, and projected ROI.',
  },
  'HSHS3002-3': {
    coreConcept:
      'Sustainable small enterprises balance **Working Capital & Break-Even Finance**, the **4 Ps Marketing Mix**, **HRM & Labour Laws**, and institutional support from **SIDBI, DIC, NSIC, and MSME schemes**.',
    diagramTitle: 'Break-Even Point (BEP) Cost–Revenue Chart',
    diagramAscii: `Cost / ₹ |                         / Total Revenue (TR)
         |                       /   [Profit Zone]
         |           (BEP)     /  _.-' Total Cost (TC)
         |-------------*------/_.-'
         | [Loss Zone]/  _.-'
         |___________/.-'_______________ Fixed Cost
         +--------------------------------> Output (Units)`,
    detailedPoints: [
      '**Working Capital Factors:** Operating cycle length, credit policy, inventory turnover, seasonality, and supplier terms. Formula: **NWC = Current Assets − Current Liabilities**.',
      '**Marketing Mix (4 Ps):** *Product* (quality/design), *Price* (cost-plus/value/penetration), *Place* (channels/logistics), *Promotion* (ads, digital, referrals).',
      '**Institutional Support:** **SIDBI** (refinance & MSME loans), **DIC** (district-level registration & single-window aid), **NSIC** (raw material, marketing & tender support).',
    ],
    exampleOrFormula:
      'If Fixed Cost = ₹1,00,000, Price = ₹50, Variable Cost = ₹30 → **BEP = 1,00,000 / (50 − 30) = 5,000 units**.',
  },
  'HSHS3002-4': {
    coreConcept:
      '**Industrial Sickness** describes an SSI incurring persistent cash losses, net-worth erosion, and debt defaults. Recovery relies on **early symptom detection**, **viability studies**, and **coordinated revival packages**.',
    diagramTitle: 'Industrial Sickness Detection & Revival Flow',
    diagramAscii: `[Internal/External Causes] -> [Early Symptoms: Low Liquidity/Idle Plant]
                                            |
                                    [Viability Study]
                                     /             \\
                             (Viable)               (Non-Viable)
                                |                        |
                  [Revival: Restructure/Tech]      [Orderly Exit/Liquidate]`,
    detailedPoints: [
      '**Internal vs External Causes:** *Internal:* weak management, fund diversion, poor quality/marketing, bad working capital control. *External:* power cuts, raw material shortage, recession, delayed corporate payments, sudden policy/import shifts.',
      '**Diagnostic Ratios:** Declining Current Ratio (< 1.33), rising Debt-Equity Ratio, shrinking Interest Coverage, and falling capacity utilization (< 50%).',
      '**Role of Banks & SIDBI:** Conduct viability appraisals, reschedule loans, cut penal interest, inject need-based working capital, and enforce management/technology turnaround.',
    ],
    exampleOrFormula:
      'Preventive rule: Track **monthly cash flow, receivable aging, and inventory turnover** early — incipient sickness is far cheaper to cure than terminal loss.',
  },

  // ======================= ENVIRONMENTAL ENGINEERING (MCMC3001) =======================
  'MCMC3001-1': {
    coreConcept:
      'Municipal water supply purifies raw surface water to **BIS IS 10500** standards using a sequential train of **aeration, coagulation-flocculation, sedimentation, filtration, and disinfection**, delivered via planned distribution networks.',
    diagramTitle: 'Conventional Surface Water Treatment Plant Flowsheet',
    diagramAscii: `[Raw Source] -> [Screening] -> [Aeration] -> [Coagulation & Flocculation]
                                                      |
[Distribution] <- [Chlorination] <- [Sand Filter] <- [Sedimentation Tank]`,
    detailedPoints: [
      '**Slow vs Rapid Sand Filter:** *Slow Sand* (rate 100–200 L/h·m², fine sand, biological **Schmutzdecke** layer, 98–99% bacteria removal, scraped manually). *Rapid Sand* (rate 3000–6000 L/h·m², coarser sand, requires prior coagulation, cleaned via **backwashing**).',
      '**Distribution Layouts:** *Dead-End* (cheap, stagnant ends), *Grid-Iron* (interconnected, no dead ends, good fire pressure), *Ring/Circular* (perimeter main), *Radial* (zone-based elevated tanks).',
      '**Advanced Treatment & Chlorination:** Activated Carbon (taste/odour), Ion Exchange (hardness), RO (TDS/desalination). Breakpoint chlorination ensures safe **free residual chlorine (0.2 mg/L)**.',
    ],
    exampleOrFormula:
      'BIS IS 10500 key limits: **pH 6.5–8.5**, **Turbidity 1 NTU**, **TDS 500 mg/L**, **Fluoride 1.0 mg/L**, **Iron 0.3 mg/L**.',
  },
  'MCMC3001-2': {
    coreConcept:
      'Wastewater engineering collects domestic sewage via separate/combined sewers and removes organics & pathogens through **primary, secondary (ASP / Trickling Filter), and tertiary treatment** plus anaerobic sludge digestion.',
    diagramTitle: 'Activated Sludge Process (ASP) Flow Diagram',
    diagramAscii: `[Screened Sewage] -> [Primary Clarifier] -> [Aeration Tank (+O2)]
                                                    |
  [Effluent] <-- [Chlorination] <-- [Secondary Clarifier]
                                         |
              +--- Return Sludge (RAS) --+--> Waste Sludge (Digester)`,
    detailedPoints: [
      '**ASP vs Trickling Filter:** *ASP* is **suspended growth** (high BOD removal 90–95%, compact area, high aeration power, needs skilled control). *Trickling Filter* is **attached growth biofilm** (lower power, simpler operation, larger area, 80–85% removal).',
      '**Sewerage Systems:** *Separate* (distinct sanitary & storm pipes — economical treatment). *Combined* (single large pipe — cheaper in dense lanes, overflows during monsoon).',
      '**Sludge Digestion & River Plans:** Anaerobic digesters stabilize sludge and recover **biogas (CH₄)**; national schemes like **Namami Gange** curb untreated municipal discharge.',
    ],
    exampleOrFormula:
      'Key sewer design velocity: maintain **self-cleansing velocity (0.6–0.9 m/s)** and max scouring limit (**< 3.0 m/s**).',
  },
  'MCMC3001-3': {
    coreConcept:
      'Air quality management controls primary/secondary pollutants (**SO₂, NOₓ, CO, PM₁₀/PM₂.₅, O₃**) using source control, catalytic converters, and industrial collectors (**ESP, Cyclone, Baghouse, Wet Scrubber**).',
    diagramTitle: 'Electrostatic Precipitator (ESP) Working Schematic',
    diagramAscii: `[Flue Gas + Ash] ---> |  (-) Corona Wire  | ---> [Clean Gas Out]
                      |  [Charges Dust]   |
                      | (+) Collector Plate (attracts dust)
                               | (rapping vibrates)
                               v
                      [ Bottom Ash Hopper ]`,
    detailedPoints: [
      '**ESP (99%+ Efficiency):** High DC voltage creates corona discharge charging dust negatively; particles migrate to grounded positive plates and drop into hoppers when rapped. Best for fine fly ash; high capital cost.',
      '**Cyclone vs Wet Scrubber:** *Cyclone* uses centrifugal force for coarse dust (> 10 µm, low cost, no moving parts). *Wet Scrubber* sprays liquid to capture **both fine particulates and soluble acid gases (SO₂)**, but creates sludge.',
      '**Monitoring & AQI:** High Volume Sampler measures PM₁₀/PM₂.₅, SO₂, NOₓ; **AQI** translates 6–8 pollutants into a single colour-coded public health index (0–500).',
    ],
    exampleOrFormula:
      'Photochemical smog recipe: **NOₓ + VOCs + Sunlight → O₃ + PAN** (secondary pollutants).',
  },
  'MCMC3001-4': {
    coreConcept:
      '**Integrated Solid Waste Management (ISWM)** applies the 3R hierarchy (**Reduce → Reuse → Recycle**), source segregation, and safe treatment (**Composting, Sanitary Landfilling, Incineration**), alongside **Noise Control**.',
    diagramTitle: 'Sanitary Landfill Protective Cross-Section',
    diagramAscii: `[ Vegetation + Final Clay Cap ]   <--- [ Methane Vent / Capture ]
  |  Compacted Waste Cell + Daily Soil Cover  |
  |  Compacted Waste Cell + Daily Soil Cover  |
[ Gravel Drainage + Perforated Leachate Pipe ] -> [ Treatment Pond ]
[ Impermeable HDPE Geomembrane + Clay Liner  ] (protects groundwater)`,
    detailedPoints: [
      '**ISWM Treatment Comparison:** *Composting/Vermicomposting* (biodegradable wet waste → humus), *Sanitary Landfill* (engineered clay/HDPE liners + leachate/gas capture), *Incineration* (volume reduction up to 90%, waste-to-energy, needs flue-gas ESP), *Pyrolysis* (thermal cracking without O₂).',
      '**Special Wastes:** *Biomedical* (colour-coded bags per BMW Rules), *E-Waste* (heavy metals: Pb, Hg, Cd → authorized recyclers), *Hazardous* (ignitable/toxic/corrosive → TSDF secured landfill).',
      '**Noise Control:** Control at **(1) Source** (mufflers/damping), **(2) Path** (acoustic barriers/green belts), and **(3) Receiver** (earplugs/enclosures).',
    ],
    exampleOrFormula:
      'ISWM priority order (most to least preferred): **Source Reduction → Reuse → Recycling/Composting → Energy Recovery → Sanitary Landfill**.',
  },
};

export function buildStructuredPyqAnswer(params: {
  courseCode: string;
  subject: string;
  moduleIndex: number; // 0-based
  moduleLabel: string;
  year: string;
  session: string;
  question: string;
  shortQuestion: string;
}): string {
  const key = `${params.courseCode}-${params.moduleIndex + 1}`;
  const bp = MODULE_BLUEPRINTS[key];
  const shortAns =
    SHORT_ANSWERS[params.shortQuestion] ||
    `Write a concise 2–3 line definition addressing: *${params.shortQuestion}*`;

  if (!bp) {
    return [
      `**Paper Reference:** \`${params.courseCode} · ${params.year} (${params.session})\` — **${params.moduleLabel}** *(10 Marks)*`,
      '',
      `### 1. Core Concept & Definition *(2 Marks)*`,
      `Directly define the primary terms and scope of: *${params.question}*`,
      '',
      `### 2. Detailed Explanation *(6 Marks)*`,
      `Present structured points, formulas, or comparisons with neat headings.`,
      '',
      `### 3. Example & Conclusion *(2 Marks)*`,
      `Conclude with one concrete application or summary takeaway.`,
      '',
      `---`,
      `**Companion 2-Mark Answer (${params.year} Part-A):** *${params.shortQuestion}*`,
      shortAns,
    ].join('\n');
  }

  return [
    `**Paper Reference:** \`${params.courseCode} · ${params.year} (${params.session})\` — **${params.moduleLabel}** *(10 Marks)*`,
    '',
    `### 1. Core Concept / Definition *(2 Marks)*`,
    bp.coreConcept,
    '',
    `### 2. Labelled Diagram — ${bp.diagramTitle} *(2 Marks)*`,
    '```text',
    bp.diagramAscii,
    '```',
    '',
    `### 3. Detailed Points & Comparison *(4 Marks)*`,
    ...bp.detailedPoints.map((pt, i) => `${i + 1}. ${pt}`),
    '',
    `### 4. Key Formula / Worked Example *(2 Marks)*`,
    bp.exampleOrFormula,
    '',
    `---`,
    `**Companion 2-Mark Answer (${params.year} Part-A):** *${params.shortQuestion}*`,
    shortAns,
  ].join('\n');
}
