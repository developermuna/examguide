import type { SpaceQuizSet } from '../../types/studyorbit';

type QTuple = [string, [string, string, string, string], number, string];

function mkQuiz(
  id: string,
  title: string,
  subject: string,
  moduleLabel: string,
  topicTag: string,
  durationMinutes: number,
  rows: QTuple[]
): SpaceQuizSet {
  return {
    id,
    title,
    subject,
    moduleLabel,
    scope: 'module',
    durationMinutes,
    questions: rows.map(([question, options, correctIndex, explanation]) => ({
      topic: topicTag,
      question,
      options,
      correctIndex,
      explanation,
    })),
  };
}

/**
 * Additional module-wise quizzes for Computer Networks (CSPC2007),
 * Theory of Computation (CSPC3001), and Operating Systems (CSPC3002).
 * Combined with bput5thSemQuizzes.ts, every module has 4 dedicated quiz sets.
 */
export function createCoreCseExtraQuizzes(): SpaceQuizSet[] {
  const CN = 'Computer Networks';
  const TOC = 'Theory of Computation';
  const OS = 'Operating Systems';

  return [
    // ─── Computer Networks (5 modules × 3 new sets = 15 sets; +5 existing = 20 sets) ───
    mkQuiz('sq-cn-m1-b', 'CN · Mod I — OSI & TCP/IP Layers', CN, 'Module I', 'CSPC2007 · Mod I', 5, [
      ['Which OSI layer handles encryption and data compression?', ['Session', 'Presentation', 'Application', 'Transport'], 1, 'The Presentation layer manages syntax, encryption, and compression.'],
      ['Which layer establishes, manages, and terminates sessions between hosts?', ['Session', 'Network', 'Data Link', 'Transport'], 0, 'The Session layer controls dialog management and synchronization checkpoints.'],
      ['How many layers are defined in the classic TCP/IP reference model?', ['4', '5', '6', '7'], 0, 'The classic TCP/IP model has Link, Internet, Transport, and Application layers.'],
      ['What is the PDU (Protocol Data Unit) at the Data Link Layer?', ['Bit', 'Frame', 'Packet', 'Segment'], 1, 'Layer 2 encapsulates packets into frames with MAC headers and trailers.'],
    ]),
    mkQuiz('sq-cn-m1-c', 'CN · Mod I — Signals & Data Rate Limits', CN, 'Module I', 'CSPC2007 · Mod I', 5, [
      ['Shannon capacity formula for a noisy channel is:', ['2B log2(L)', 'B log2(1 + SNR)', 'B × SNR', '2B / SNR'], 1, 'Shannon gives C = B log2(1 + S/N) using bandwidth B and linear SNR.'],
      ['Which impairment is caused by different frequencies travelling at different speeds?', ['Attenuation', 'Distortion', 'Thermal noise', 'Crosstalk'], 1, 'Phase/frequency speed differences distort composite signals.'],
      ['What is the maximum bit rate of a 4 kHz noiseless channel with 4 signal levels?', ['8 kbps', '16 kbps', '32 kbps', '4 kbps'], 1, 'Nyquist: 2 × 4000 × log2(4) = 16,000 bps = 16 kbps.'],
      ['Which encoding guarantees a mid-bit transition for clock synchronization?', ['NRZ-L', 'Unipolar NRZ', 'Manchester', 'AMI'], 2, 'Manchester encoding embeds a transition in the middle of every bit interval.'],
    ]),
    mkQuiz('sq-cn-m1-d', 'CN · Mod I — Transmission Media & Topologies', CN, 'Module I', 'CSPC2007 · Mod I', 5, [
      ['Optical fiber transmits signals using:', ['Electrical current', 'Microwave bursts', 'Total internal reflection of light', 'Magnetic flux'], 2, 'Core-cladding refractive index difference keeps light trapped inside the core.'],
      ['Twisting wire pairs in UTP cable mainly reduces:', ['Attenuation', 'Electromagnetic interference', 'Propagation delay', 'Bandwidth'], 1, 'Balanced twisting cancels induced EMI and crosstalk.'],
      ['Which topology requires n(n − 1)/2 dedicated links for n nodes?', ['Star', 'Ring', 'Bus', 'Full Mesh'], 3, 'Every pair of nodes in a full mesh has a direct link.'],
      ['Which unguided medium is best for short-range line-of-sight indoor remotes?', ['Infrared', 'Ground wave radio', 'Satellite microwave', 'LF radio'], 0, 'Infrared does not penetrate walls and suits short line-of-sight links.'],
    ]),

    mkQuiz('sq-cn-m2-b', 'CN · Mod II — Error Detection & CRC', CN, 'Module II', 'CSPC2007 · Mod II', 5, [
      ['CRC uses which arithmetic operation for polynomial division?', ['Modulo-2 (XOR)', 'Signed division', 'BCD subtraction', 'Floating-point mod'], 0, 'CRC performs carry-less binary division using XOR.'],
      ['If a CRC generator polynomial has degree r, how many zero bits are appended?', ['r − 1', 'r', 'r + 1', '2r'], 1, 'Exactly r zeros are appended to compute an r-bit CRC remainder.'],
      ['To detect up to d single-bit errors, minimum Hamming distance must be:', ['d', 'd + 1', '2d', '2d + 1'], 1, 'Error detection requires dmin ≥ d + 1; correction requires 2d + 1.'],
      ['Which technique adds a single bit so the total number of 1s is even or odd?', ['Checksum', 'Parity check', 'Hamming code', 'CRC'], 1, 'Simple parity tracks even or odd 1-bit count.'],
    ]),
    mkQuiz('sq-cn-m2-c', 'CN · Mod II — Sliding Window & ARQ', CN, 'Module II', 'CSPC2007 · Mod II', 5, [
      ['In Go-Back-N with m-bit sequence numbers, the maximum sender window size is:', ['2^m', '2^m − 1', '2^(m−1)', 'm'], 1, 'Using 2^m − 1 avoids ambiguity when all ACKs are lost.'],
      ['In Selective Repeat ARQ with m-bit sequence numbers, maximum window size is:', ['2^m', '2^m − 1', '2^(m−1)', 'm − 1'], 2, 'Both sender and receiver windows are capped at half the sequence space.'],
      ['Which ARQ protocol buffers out-of-order correctly received frames?', ['Stop-and-Wait', 'Go-Back-N', 'Selective Repeat', 'Simplex'], 2, 'Selective Repeat stores valid out-of-order frames and only resends missing ones.'],
      ['Efficiency of Stop-and-Wait with ratio a = Tprop / Ttrans is:', ['1 / (1 + a)', '1 / (1 + 2a)', 'a / (1 + 2a)', '2a / (1 + a)'], 1, 'Round-trip propagation adds 2a to one frame transmission time.'],
    ]),
    mkQuiz('sq-cn-m2-d', 'CN · Mod II — MAC Protocols & ALOHA', CN, 'Module II', 'CSPC2007 · Mod II', 5, [
      ['Maximum throughput of Pure ALOHA is approximately:', ['18.4%', '36.8%', '50.0%', '75.0%'], 0, 'Pure ALOHA peaks at 1/(2e) ≈ 18.4% at G = 0.5.'],
      ['Maximum throughput of Slotted ALOHA is approximately:', ['18.4%', '36.8%', '63.2%', '81.6%'], 1, 'Slot synchronization halves the vulnerable period, giving 1/e ≈ 36.8%.'],
      ['Which protocol is used by classic wired Ethernet (IEEE 802.3)?', ['CSMA/CA', 'CSMA/CD', 'Token Bus', 'Pure ALOHA'], 1, 'Wired Ethernet detects collisions during transmission using CSMA/CD.'],
      ['IEEE 802.11 Wi-Fi uses CSMA/CA because:', ['Wireless cannot easily detect collisions while transmitting', 'Radio has zero noise', 'Frames have no header', 'Routers forbid ACKs'], 0, 'Self-interference makes simultaneous transmit-and-listen impractical in Wi-Fi.'],
    ]),

    mkQuiz('sq-cn-m3-b', 'CN · Mod III — Routing Algorithms', CN, 'Module III', 'CSPC2007 · Mod III', 5, [
      ['Dijkstra’s shortest-path algorithm is used in which routing protocol type?', ['Distance Vector', 'Link State', 'Flooding', 'Static'], 1, 'OSPF (Link State) builds the full topology graph and runs Dijkstra.'],
      ['Which routing problem causes routers to slowly increase hop counts toward infinity?', ['Split horizon', 'Count-to-infinity', 'Poison reverse', 'Jitter'], 1, 'Distance-vector protocols like RIP suffer from count-to-infinity on link failure.'],
      ['RIP uses which metric to choose the best path?', ['Bandwidth', 'Delay', 'Hop count (max 15)', 'Packet loss'], 2, 'RIP counts hops and treats 16 as unreachable.'],
      ['BGP (Border Gateway Protocol) is an example of:', ['Link State', 'Distance Vector', 'Path Vector', 'Flooding'], 2, 'BGP advertises full AS paths to prevent inter-domain loops.'],
    ]),
    mkQuiz('sq-cn-m3-c', 'CN · Mod III — Connecting Devices & Switching', CN, 'Module III', 'CSPC2007 · Mod III', 5, [
      ['Which device operates at Layer 2 and breaks collision domains?', ['Hub', 'Repeater', 'Switch / Bridge', 'Modem'], 2, 'Switches forward frames per port using learned MAC addresses.'],
      ['Which protocol prevents Layer-2 forwarding loops among redundant bridges?', ['ARP', 'STP (Spanning Tree Protocol)', 'ICMP', 'DHCP'], 1, 'IEEE 802.1D STP disables redundant links to form a loop-free tree.'],
      ['Which device connects two dissimilar network architectures across layers?', ['Repeater', 'Hub', 'Gateway', 'Passive splitter'], 2, 'Gateways translate protocols across network or application boundaries.'],
      ['Which multiplexing technique assigns fixed time slots in round-robin order?', ['FDM', 'WDM', 'Synchronous TDM', 'CDM'], 2, 'Synchronous TDM interleaves users by fixed repeating time slots.'],
    ]),
    mkQuiz('sq-cn-m3-d', 'CN · Mod III — Congestion Control & QoS', CN, 'Module III', 'CSPC2007 · Mod III', 5, [
      ['Which traffic-shaping algorithm enforces a constant output rate regardless of burstiness?', ['Token Bucket', 'Leaky Bucket', 'Random Early Detection', 'Weighted Fair Queuing'], 1, 'Leaky Bucket drains queued packets at a fixed smooth rate.'],
      ['Which traffic shaper allows bursts up to the number of accumulated tokens?', ['Leaky Bucket', 'Token Bucket', 'Stop-and-Wait', 'Flooding'], 1, 'Token Bucket saves idle tokens so short bursts can pass immediately.'],
      ['Variation in packet arrival delay is known as:', ['Throughput', 'Latency', 'Jitter', 'Bandwidth'], 2, 'Real-time audio/video strongly depends on keeping jitter low.'],
      ['Which QoS parameter measures the actual bits successfully delivered per second?', ['Throughput', 'Propagation delay', 'TTL', 'MTU'], 0, 'Throughput reflects effective delivered bit rate.'],
    ]),

    mkQuiz('sq-cn-m4-b', 'CN · Mod IV — IPv4, Subnetting & CIDR', CN, 'Module IV', 'CSPC2007 · Mod IV', 5, [
      ['How many usable host addresses exist in a /26 IPv4 subnet?', ['64', '62', '30', '126'], 1, '2^(32−26) − 2 = 64 − 2 = 62 usable hosts.'],
      ['What is the default subnet mask of a Class B IPv4 address?', ['255.0.0.0', '255.255.0.0', '255.255.255.0', '255.255.255.192'], 1, 'Class B uses 16 network bits (255.255.0.0 /16).'],
      ['What is the fixed base header size of an IPv6 packet?', ['20 bytes', '32 bytes', '40 bytes', '60 bytes'], 2, 'IPv6 replaces variable options with a fixed 40-byte base header.'],
      ['Which IPv4 header field prevents packets from looping forever?', ['Checksum', 'TTL (Time To Live)', 'Identification', 'IHL'], 1, 'Each router decrements TTL and drops the packet when TTL reaches 0.'],
    ]),
    mkQuiz('sq-cn-m4-c', 'CN · Mod IV — ARP, ICMP & DHCP', CN, 'Module IV', 'CSPC2007 · Mod IV', 5, [
      ['Which protocol resolves a known IPv4 address into a MAC address?', ['RARP', 'ARP', 'DNS', 'ICMP'], 1, 'ARP broadcasts “Who has this IP?” and receives the MAC address.'],
      ['The ping utility relies on which protocol?', ['TCP', 'UDP', 'ICMP', 'IGMP'], 2, 'Ping sends ICMP Echo Request and listens for Echo Reply.'],
      ['What is the correct 4-step DHCP DORA sequence?', ['Discover, Offer, Request, Acknowledge', 'Detect, Open, Route, Accept', 'Data, Option, Reset, Ack', 'Dial, Offer, Reply, Assign'], 0, 'Clients broadcast Discover, receive Offer, send Request, and get Ack.'],
      ['Which protocol manages multicast group membership on a LAN?', ['ARP', 'IGMP', 'ICMP', 'SMTP'], 1, 'Hosts report multicast group membership to routers via IGMP.'],
    ]),
    mkQuiz('sq-cn-m4-d', 'CN · Mod IV — TCP & UDP Transport', CN, 'Module IV', 'CSPC2007 · Mod IV', 5, [
      ['What is the size of a standard UDP header?', ['8 bytes', '16 bytes', '20 bytes', '40 bytes'], 0, 'UDP has only four 2-byte fields: Src Port, Dst Port, Length, Checksum.'],
      ['Which flag sequence completes a TCP 3-way handshake?', ['SYN → SYN-ACK → ACK', 'SYN → ACK → FIN', 'RST → SYN → ACK', 'ACK → SYN → ACK'], 0, 'TCP synchronizes initial sequence numbers via SYN, SYN-ACK, ACK.'],
      ['During TCP Slow Start, the congestion window grows:', ['Linearly (+1 MSS/RTT)', 'Exponentially (doubles each RTT)', 'Stays constant', 'Shrinks by half'], 1, 'Each ACK increments cwnd by 1 MSS, doubling cwnd every RTT.'],
      ['Which TCP phase triggers when 3 duplicate ACKs arrive (Reno)?', ['Connection teardown', 'Fast Retransmit & Fast Recovery', 'Reset to zero', 'Slow Start from 0'], 1, '3 duplicate ACKs indicate a lost segment without waiting for timeout.'],
    ]),

    mkQuiz('sq-cn-m5-b', 'CN · Mod V — DNS & HTTP', CN, 'Module V', 'CSPC2007 · Mod V', 5, [
      ['Which port number does standard DNS use?', ['21', '25', '53', '80'], 2, 'DNS uses port 53 (UDP for most queries, TCP for zone transfers/large replies).'],
      ['Which HTTP status code means “Resource Not Found”?', ['200', '301', '404', '500'], 2, '404 indicates the requested resource does not exist on the server.'],
      ['Which default port is used by HTTPS?', ['80', '110', '443', '8080'], 2, 'HTTPS runs HTTP over TLS on TCP port 443.'],
      ['HTTP is described as a stateless protocol because:', ['It never uses TCP', 'Each request is processed independently without retaining prior state', 'It only sends images', 'It cannot return headers'], 1, 'Servers do not remember past HTTP requests without cookies/sessions.'],
    ]),
    mkQuiz('sq-cn-m5-c', 'CN · Mod V — Email Protocols (SMTP, POP3, IMAP)', CN, 'Module V', 'CSPC2007 · Mod V', 5, [
      ['Which protocol pushes outgoing email from client to server and between mail servers?', ['POP3', 'IMAP', 'SMTP', 'HTTP'], 2, 'SMTP (TCP 25/587) handles sending and relaying emails.'],
      ['Which email protocol keeps messages synced across multiple devices on the server?', ['SMTP', 'POP3', 'IMAP', 'SNMP'], 2, 'IMAP manages folders and flags directly on the mail server.'],
      ['Default TCP port for POP3 (unencrypted) is:', ['25', '110', '143', '53'], 1, 'POP3 uses port 110; IMAP uses port 143.'],
      ['Which extension allows non-text attachments (images, PDFs) in email?', ['DNS', 'MIME', 'CIDR', 'ARP'], 1, 'MIME encodes binary attachments and character sets for SMTP transport.'],
    ]),
    mkQuiz('sq-cn-m5-d', 'CN · Mod V — FTP, TELNET & Client-Server', CN, 'Module V', 'CSPC2007 · Mod V', 5, [
      ['How many TCP connections does FTP use during a file transfer session?', ['One', 'Two (control port 21, data port 20)', 'Three', 'Zero (uses UDP)'], 1, 'FTP separates out-of-band commands on port 21 from file data on port 20.'],
      ['Why is SSH preferred over TELNET for remote login?', ['SSH is faster at printing', 'SSH encrypts credentials and session traffic', 'TELNET uses UDP', 'TELNET blocks Linux'], 1, 'TELNET sends passwords in plaintext over TCP port 23.'],
      ['Which port is used by standard FTP control connection?', ['20', '21', '22', '23'], 1, 'Port 21 handles FTP control commands; port 20 handles active data.'],
      ['In the client-server model, which side runs continuously waiting for requests?', ['Client', 'Server', 'Repeater', 'Browser cache'], 1, 'Servers stay online listening on well-known ports for client connections.'],
    ]),

    // ─── Theory of Computation (Mod I: 4 sets; Mod II–V: 3 sets each = 16 sets; +4 existing = 20 sets) ───
    mkQuiz('sq-toc-m1-a', 'TOC · Mod I — Strings, Alphabets & Languages', TOC, 'Module I', 'CSPC3001 · Mod I', 5, [
      ['If Σ = {0, 1}, how many strings of length 3 belong to Σ³?', ['3', '6', '8', '9'], 2, '|Σ^n| = |Σ|^n = 2³ = 8 strings.'],
      ['What is the length of the empty string ε?', ['0', '1', '−1', 'Undefined'], 0, 'The empty string ε contains zero symbols.'],
      ['Which set contains all strings over Σ including ε?', ['Σ⁺', 'Σ*', 'Σ⁰', '∅'], 1, 'Kleene closure Σ* includes ε and all finite strings over Σ.'],
      ['What is the difference between ∅ and {ε}?', ['Both are identical', '∅ has 0 strings; {ε} has 1 string (length 0)', '{ε} is infinite', '∅ has 1 string'], 1, '|∅| = 0 while |{ε}| = 1.'],
    ]),
    mkQuiz('sq-toc-m1-b', 'TOC · Mod I — DFA & NFA Fundamentals', TOC, 'Module I', 'CSPC3001 · Mod I', 5, [
      ['In a DFA, the transition function δ maps Q × Σ to:', ['2^Q', 'Q', 'Σ', 'Q × {0,1}'], 1, 'A DFA has exactly one next state for each (state, symbol) pair.'],
      ['In an NFA, the transition function δ maps Q × Σ to:', ['Q', '2^Q (power set of Q)', 'Σ*', '∅ only'], 1, 'An NFA can transition to zero, one, or multiple states.'],
      ['In the worst case, converting an n-state NFA to a DFA yields up to:', ['n states', '2n states', 'n² states', '2^n states'], 3, 'Subset construction considers all subsets of NFA states.'],
      ['Which statement about DFA and NFA expressive power is true?', ['NFA accepts more languages than DFA', 'DFA accepts more languages than NFA', 'Both accept the exact same class (regular languages)', 'Neither accepts finite languages'], 2, 'Every NFA has an equivalent DFA accepting the same language.'],
    ]),
    mkQuiz('sq-toc-m1-c', 'TOC · Mod I — ε-NFA & DFA Minimization', TOC, 'Module I', 'CSPC3001 · Mod I', 5, [
      ['What is the ε-closure of a state q?', ['States reachable from q on symbol 0', 'q together with all states reachable using zero or more ε-transitions', 'Only final states', 'Unreachable states'], 1, 'ε-closure(q) always includes q itself plus ε-reachable states.'],
      ['Before minimizing a DFA, which states must be removed first?', ['Accepting states', 'Start state', 'Unreachable states', 'Self-loop states'], 2, 'Unreachable states cannot affect accepted strings and are pruned first.'],
      ['Two DFA states p and q are distinguishable if:', ['One is accepting and the other is rejecting on some input string', 'They have different names', 'One has a self-loop', 'Both are final'], 0, 'Myhill-Nerode / table-filling merges only indistinguishable states.'],
      ['Minimum number of states in a DFA accepting all strings over {0,1} ending with “01”:', ['2', '3', '4', '5'], 1, 'Track progress: none (q0), ends with 0 (q1), ends with 01 (q2).'],
    ]),
    mkQuiz('sq-toc-m1-d', 'TOC · Mod I — Moore & Mealy Machines', TOC, 'Module I', 'CSPC3001 · Mod I', 5, [
      ['In a Moore machine, the output depends only on:', ['Current state', 'Input symbol only', 'Previous output', 'Stack top'], 0, 'Moore associates each output with a state: λ: Q → Δ.'],
      ['In a Mealy machine, the output depends on:', ['Current state only', 'Current state and current input symbol', 'Final state only', 'Input length only'], 1, 'Mealy places outputs on transitions: λ: Q × Σ → Δ.'],
      ['For an input string of length n, a Moore machine outputs how many symbols?', ['n − 1', 'n', 'n + 1', '2n'], 2, 'It prints the initial state output plus one per input symbol.'],
      ['For an input string of length n, a Mealy machine outputs how many symbols?', ['n − 1', 'n', 'n + 1', '0'], 1, 'One output symbol is emitted per transition/input symbol.'],
    ]),

    mkQuiz('sq-toc-m2-b', 'TOC · Mod II — Regular Expressions & Identities', TOC, 'Module II', 'CSPC3001 · Mod II', 5, [
      ['Which regex matches all binary strings starting with 1 and ending with 0?', ['1(0+1)*0', '(0+1)*10', '10*', '0(0+1)*1'], 0, 'First symbol 1, any middle string (0+1)*, last symbol 0.'],
      ['According to Arden’s Theorem, if P does not contain ε, R = Q + RP has unique solution:', ['R = PQ*', 'R = QP*', 'R = Q*P', 'R = P + Q'], 1, 'Arden’s lemma solves linear regex equations as R = QP*.'],
      ['Which identity equals (R*)*?', ['∅', 'ε', 'R', 'R*'], 3, 'Repeating zero or more repetitions still produces R*.'],
      ['What does L(ε + ∅*) evaluate to?', ['∅', '{ε}', 'Σ*', '{0}'], 1, '∅* = {ε}, and {ε} ∪ {ε} = {ε}.'],
    ]),
    mkQuiz('sq-toc-m2-c', 'TOC · Mod II — Regular Grammars & Closure', TOC, 'Module II', 'CSPC3001 · Mod II', 5, [
      ['A right-linear grammar production has the form:', ['A → aB or A → a', 'A → Ba or A → a', 'AB → CD', 'A → aBb'], 0, 'Non-terminal appears only at the rightmost position.'],
      ['Regular languages are closed under which of the following?', ['Union, intersection, complement, concatenation, Kleene star', 'Union only', 'Subset only', 'None'], 0, 'Regular languages enjoy closure under all Boolean and regular operations.'],
      ['If L1 and L2 are regular, is L1 − L2 regular?', ['Yes', 'No', 'Only if finite', 'Undecidable'], 0, 'L1 − L2 = L1 ∩ L2’, both closed operations.'],
      ['Which tool proves a language is NOT regular?', ['Arden’s theorem', 'Pumping Lemma', 'Chomsky Normal Form', 'Halting theorem'], 1, 'Pumping Lemma derives a contradiction for non-regular languages.'],
    ]),
    mkQuiz('sq-toc-m2-d', 'TOC · Mod II — Pumping Lemma Applications', TOC, 'Module II', 'CSPC3001 · Mod II', 5, [
      ['In the Pumping Lemma for regular languages, a string w = xyz must satisfy:', ['|xy| ≤ p and |y| ≥ 1', '|yz| ≤ p', '|y| = 0', '|x| ≥ p'], 0, 'The pumped middle loop y occurs within the first p symbols and is non-empty.'],
      ['Which of the following languages is NOT regular?', ['(0+1)*01', '{0^n 1^n | n ≥ 0}', 'Strings of even length', 'Strings containing 101'], 1, '{0^n 1^n} requires unbounded counting, impossible with finite states.'],
      ['Is the language of all palindromes over {0, 1} regular?', ['Yes', 'No', 'Only odd palindromes', 'Yes, 4 states'], 1, 'Matching first and last halves requires unbounded memory.'],
      ['Which language IS regular?', ['{a^n b^n | n ≥ 0}', '{a^p | p is prime}', '{a^n b^m | n, m ≥ 0}', '{ww | w ∈ {a,b}*}'], 2, 'a*b* has no equal-count constraint and is regular.'],
    ]),

    mkQuiz('sq-toc-m3-b', 'TOC · Mod III — CFG Simplification & Normal Forms', TOC, 'Module III', 'CSPC3001 · Mod III', 5, [
      ['In Chomsky Normal Form (CNF), every production is of the form:', ['A → BC or A → a', 'A → aα', 'A → ABC', 'AB → a'], 0, 'CNF restricts RHS to either two non-terminals or one terminal.'],
      ['In Greibach Normal Form (GNF), every production begins with:', ['A non-terminal', 'A single terminal followed by zero or more non-terminals', 'Two terminals', 'ε always'], 1, 'GNF rules have the shape A → aα where α ∈ V*.'],
      ['What is the proper order to simplify a CFG?', ['Remove unit → ε → useless', 'Remove ε → unit → useless productions', 'Remove useless → unit → ε', 'Random order'], 1, 'Eliminating ε first avoids creating new unit or useless rules later.'],
      ['A CFG is ambiguous if some string in L(G) has:', ['More than one leftmost derivation (parse tree)', 'Zero derivations', 'No ε-productions', 'Two terminals'], 0, 'Multiple distinct parse trees for one string signal ambiguity.'],
    ]),
    mkQuiz('sq-toc-m3-c', 'TOC · Mod III — Pushdown Automata (PDA)', TOC, 'Module III', 'CSPC3001 · Mod III', 5, [
      ['What auxiliary memory structure powers a Pushdown Automaton?', ['Queue', 'Stack', 'Hash table', 'Two-way tape'], 1, 'A PDA uses a LIFO stack alongside finite control.'],
      ['Which class of languages is accepted by NPDA?', ['Regular', 'Context-Free Languages (CFL)', 'Context-Sensitive', 'All languages'], 1, 'NPDAs recognize exactly the CFLs.'],
      ['How does DPDA compare to NPDA in expressive power?', ['DPDA = NPDA', 'DPDA is strictly weaker than NPDA', 'DPDA is stronger', 'DPDA accepts only finite sets'], 1, 'Languages like palindromes ww^R require nondeterminism.'],
      ['Acceptance by final state and acceptance by empty stack for NPDAs are:', ['Unrelated', 'Equivalent in power', 'Empty stack is weaker', 'Final state is weaker'], 1, 'Any NPDA accepting by final state can be converted to accept by empty stack.'],
    ]),
    mkQuiz('sq-toc-m3-d', 'TOC · Mod III — CFL Pumping Lemma & Closure', TOC, 'Module III', 'CSPC3001 · Mod III', 5, [
      ['Context-Free Languages are NOT closed under:', ['Union', 'Concatenation', 'Intersection and complementation', 'Kleene star'], 2, 'CFLs are closed under union/concat/star but NOT intersection or complement.'],
      ['Which language is NOT context-free?', ['{a^n b^n | n ≥ 0}', '{a^n b^n c^n | n ≥ 0}', '{ww^R}', 'Balanced parentheses'], 1, 'A single stack cannot simultaneously verify three equal counts.'],
      ['The intersection of a CFL and a Regular Language is always:', ['Regular', 'Context-Free', 'Undecidable', 'Finite'], 1, 'CFLs are closed under intersection with regular languages.'],
      ['In the CFG Pumping Lemma, string w = uvxyz satisfies:', ['|vy| ≥ 1 and |vxy| ≤ p', '|u| = |z|', '|v| = 0', '|x| = p'], 0, 'At least one of v or y is non-empty, and the middle window is bounded by p.'],
    ]),

    mkQuiz('sq-toc-m4-b', 'TOC · Mod IV — Turing Machine Variants', TOC, 'Module IV', 'CSPC3001 · Mod IV', 5, [
      ['Comparing a multi-tape TM with a standard single-tape TM:', ['Multi-tape accepts strictly more languages', 'Both recognize the exact same class of languages', 'Single-tape is stronger', 'Multi-tape only recognizes CFLs'], 1, 'A single-tape TM can simulate any k-tape TM with polynomial slowdown.'],
      ['Which machine recognizes Context-Sensitive Languages (Type 1)?', ['DFA', 'PDA', 'Linear Bounded Automaton (LBA)', 'Mealy machine'], 2, 'An LBA is a TM whose head stays within the input boundaries.'],
      ['The Church–Turing thesis states that:', ['All problems are decidable', 'Any effectively computable algorithm can be executed by a Turing Machine', 'P equals NP', 'DFAs simulate TMs'], 1, 'TMs capture the intuitive notion of algorithmic computability.'],
      ['What distinguishes a TM from a PDA?', ['Finite states', 'An infinite two-way read/write tape', 'Accepting states', 'Alphabet size'], 1, 'The unbounded read/write tape gives TMs universal power.'],
    ]),
    mkQuiz('sq-toc-m4-c', 'TOC · Mod IV — Recursive & RE Languages', TOC, 'Module IV', 'CSPC3001 · Mod IV', 5, [
      ['A language L is recursive (decidable) if a TM:', ['Halts and accepts for w ∈ L, halts and rejects for w ∉ L', 'Loops forever for w ∉ L', 'Only accepts finite strings', 'Never halts'], 0, 'A decider always halts on every input string.'],
      ['A language L is decidable if and only if:', ['Both L and its complement L’ are recursively enumerable', 'L is infinite', 'L is a subset of Σ*', 'L contains ε'], 0, 'Running semideciders for L and L’ in parallel decides membership.'],
      ['RE (Recursively Enumerable) languages are NOT closed under:', ['Union', 'Intersection', 'Complementation', 'Concatenation'], 2, 'The complement of the Halting language is not RE.'],
      ['Which language is RE but NOT recursive?', ['Empty language', 'Halting problem A_TM = {⟨M,w⟩ | M accepts w}', 'Regular languages', 'CFLs'], 1, 'A TM can simulate M on w to accept, but cannot detect all infinite loops.'],
    ]),
    mkQuiz('sq-toc-m4-d', 'TOC · Mod IV — Undecidability & Reductions', TOC, 'Module IV', 'CSPC3001 · Mod IV', 5, [
      ['Which problem is famously undecidable for Turing Machines?', ['Acceptance of a DFA', 'Halting Problem', 'Emptiness of a DFA', 'Membership in a CFG'], 1, 'Turing proved no TM can decide whether an arbitrary TM halts on an input.'],
      ['If A ≤_m B (A mapping-reduces to B) and B is decidable, then:', ['A is undecidable', 'A is decidable', 'A is regular', 'B is empty'], 1, 'A decider for B can solve A via the computable reduction.'],
      ['If A ≤_m B and A is undecidable, then:', ['B is decidable', 'B is undecidable', 'B is finite', 'A is finite'], 1, 'Contrapositive of reducibility transfers undecidability from A to B.'],
      ['Rice’s Theorem applies to:', ['Syntactic properties of states', 'Every non-trivial semantic property of TM languages', 'DFA minimization', 'Regular expressions'], 1, 'Any non-trivial language property recognized by TMs is undecidable.'],
    ]),

    mkQuiz('sq-toc-m5-b', 'TOC · Mod V — Chomsky Hierarchy', TOC, 'Module V', 'CSPC3001 · Mod V', 5, [
      ['Which Chomsky type corresponds to Regular Languages?', ['Type 0', 'Type 1', 'Type 2', 'Type 3'], 3, 'Type 3 = Regular, Type 2 = CFG, Type 1 = CSG, Type 0 = Unrestricted.'],
      ['Which grammar generates Type 2 (Context-Free) languages?', ['A → α with |A|=1', 'α → β with |α| ≤ |β|', 'A → aB', 'Unrestricted'], 0, 'A single non-terminal on the LHS characterizes Context-Free Grammars.'],
      ['Match Type 1 (Context-Sensitive) to its automaton:', ['Finite Automaton', 'PDA', 'Linear Bounded Automaton', 'Two-stack TM only'], 2, 'LBAs accept Type 1 languages.'],
      ['Which inclusion chain is correct?', ['Reg ⊂ CFL ⊂ CSL ⊂ RE', 'CFL ⊂ Reg ⊂ RE ⊂ CSL', 'RE ⊂ CSL ⊂ CFL ⊂ Reg', 'Reg ⊂ CSL ⊂ CFL ⊂ RE'], 0, 'Each higher Chomsky class strictly contains the previous one.'],
    ]),
    mkQuiz('sq-toc-m5-c', 'TOC · Mod V — Complexity Classes P & NP', TOC, 'Module V', 'CSPC3001 · Mod V', 5, [
      ['Class P consists of decision problems solvable in polynomial time by a:', ['Deterministic TM', 'Nondeterministic TM only', 'Oracle TM', 'DFA only'], 0, 'P = efficiently solvable deterministically.'],
      ['Class NP consists of decision problems whose YES solutions can be:', ['Verified in polynomial time deterministically', 'Solved only in exponential time', 'Never verified', 'Solved by DFA'], 0, 'NP equals problems solvable in poly-time by an NTM (or verified in poly-time).'],
      ['Which relationship is proven true today?', ['P = NP', 'P ≠ NP', 'P ⊆ NP', 'NP ⊂ P'], 2, 'Whether P = NP remains open, while P ⊆ NP is definitely true.'],
      ['Which classic problem is in P?', ['3-SAT', 'Shortest path in a weighted graph (non-negative)', 'Traveling Salesman (decision)', 'Graph 3-Coloring'], 1, 'Dijkstra runs in polynomial time.'],
    ]),
    mkQuiz('sq-toc-m5-d', 'TOC · Mod V — NP-Completeness & Reductions', TOC, 'Module V', 'CSPC3001 · Mod V', 5, [
      ['A problem L is NP-Complete if:', ['L is in P', 'L is in NP and every problem in NP reduces to L in polynomial time', 'L is undecidable', 'L is regular'], 1, 'NP-Complete = NP ∩ NP-Hard.'],
      ['Which problem was first proved NP-Complete by the Cook–Levin theorem?', ['Hamiltonian Cycle', 'Boolean Satisfiability (SAT)', 'Subset Sum', 'Vertex Cover'], 1, 'Cook–Levin encoded arbitrary poly-time NTMs as SAT formulas.'],
      ['If any single NP-Complete problem is solved in polynomial time, then:', ['Only that problem is in P', 'P = NP', 'P ≠ NP', 'Halting becomes decidable'], 1, 'All NP problems reduce in poly-time to any NP-Complete problem.'],
      ['A problem that is NP-Hard does NOT necessarily have to be:', ['Harder than NP', 'In class NP', 'Reducible from SAT', 'A decision problem'], 1, 'For example, the Halting Problem is NP-Hard but not even in NP.'],
    ]),

    // ─── Operating Systems (5 modules × 4 new sets = 20 individual module sets) ───
    mkQuiz('sq-os-m1-a', 'OS · Mod I — OS Types & System Calls', OS, 'Module I', 'CSPC3002 · Mod I', 5, [
      ['Which OS type switches the CPU rapidly among users so each feels interactive?', ['Batch OS', 'Time-sharing OS', 'Single-task OS', 'Punch-card monitor'], 1, 'Time-sharing uses small time quanta for responsive multi-user interaction.'],
      ['What mechanism allows user programs to request privileged kernel services?', ['Macro expansion', 'System calls', 'Polling loop', 'Cache miss'], 1, 'System calls switch execution safely from user mode to kernel mode.'],
      ['Which CPU mode bit value typically represents Kernel (Supervisor) mode?', ['0', '1', '2', 'FF'], 0, 'Hardware flips mode bit to 0 in kernel mode and 1 in user mode.'],
      ['Main goal of multiprogramming is to:', ['Maximize CPU utilization', 'Minimize RAM usage', 'Remove all scheduling', 'Eliminate disk I/O'], 0, 'Keeping several jobs in memory ensures the CPU stays busy during I/O waits.'],
    ]),
    mkQuiz('sq-os-m1-b', 'OS · Mod I — Processes, PCB & Threads', OS, 'Module I', 'CSPC3002 · Mod I', 5, [
      ['Which data structure stores a process’s state, PC, registers, and scheduling info?', ['FAT', 'PCB (Process Control Block)', 'TLB', 'Inode'], 1, 'The kernel saves/restores the PCB on every context switch.'],
      ['Which resource is SHARED by threads of the same process?', ['Thread stack', 'Registers', 'Code, data, and open files', 'Program counter'], 2, 'Each thread has its own PC, registers, and stack, while sharing address space.'],
      ['A process that has finished executing but still has an entry in the process table is a:', ['Orphan process', 'Zombie process', 'Daemon', 'Swap job'], 1, 'Zombies wait for their parent to read their exit status via wait().'],
      ['Which IPC model allows processes to communicate without copying data through the kernel every write?', ['Shared memory', 'Pipes', 'Signals', 'Mailboxes'], 0, 'After setup, processes read/write directly in the mapped shared region.'],
    ]),
    mkQuiz('sq-os-m1-c', 'OS · Mod I — CPU Scheduling Algorithms', OS, 'Module I', 'CSPC3002 · Mod I', 5, [
      ['Which scheduling algorithm minimizes average waiting time (non-preemptive)?', ['FCFS', 'SJF (Shortest Job First)', 'Round Robin', 'LIFO'], 1, 'SJF is provably optimal for average waiting time.'],
      ['The convoy effect occurs most severely in:', ['Round Robin', 'FCFS', 'SRTF', 'Multilevel Feedback Queue'], 1, 'One long CPU-bound job blocks many short jobs behind it in FCFS.'],
      ['Which algorithm is preemptive and specifically designed for time-sharing systems?', ['FCFS', 'SJF', 'Round Robin', 'Batch FIFO'], 2, 'Round Robin cycles through ready processes using a fixed time quantum.'],
      ['Starvation in Priority Scheduling is commonly solved using:', ['Disabling interrupts', 'Aging', 'Increasing quantum to infinity', 'Swapping out'], 1, 'Aging gradually boosts priority of processes waiting for a long time.'],
    ]),
    mkQuiz('sq-os-m1-d', 'OS · Mod I — Multi-threading Models & Metrics', OS, 'Module I', 'CSPC3002 · Mod I', 5, [
      ['Turnaround time of a process equals:', ['Completion time − Arrival time', 'Waiting time − Burst time', 'Burst time + Response time', 'Arrival time + Burst time'], 0, 'Turnaround covers total time from submission to completion.'],
      ['Waiting time equals:', ['Turnaround time − Burst time', 'Completion time + Arrival time', 'Response time − Quantum', 'Burst time / 2'], 0, 'Waiting time is total time spent sitting in the ready queue.'],
      ['In which multithreading model does one blocking kernel call block all user threads?', ['One-to-One', 'Many-to-One', 'Many-to-Many', 'Hybrid'], 1, 'Many-to-One maps all user threads onto a single kernel thread.'],
      ['Which OS architecture moves most services into user space using message passing?', ['Monolithic kernel', 'Microkernel', 'Simple structure', 'DOS BIOS'], 1, 'Microkernels keep only minimal IPC, scheduling, and memory primitives in kernel mode.'],
    ]),

    mkQuiz('sq-os-m2-a', 'OS · Mod II — Critical Section & Synchronization', OS, 'Module II', 'CSPC3002 · Mod II', 5, [
      ['Which of the following is NOT one of the three requirements for Critical Section?', ['Mutual Exclusion', 'Progress', 'Bounded Waiting', 'Preemption'], 3, 'Valid CS solutions satisfy Mutual Exclusion, Progress, and Bounded Waiting.'],
      ['Peterson’s solution works for how many processes?', ['2 processes', '4 processes', '8 processes', 'Arbitrary n'], 0, 'Classic Peterson’s uses turn and flag[2] for two-process mutual exclusion.'],
      ['What is a race condition?', ['Two processes racing to exit cleanly', 'Outcome depends on the exact order/timing of concurrent access to shared data', 'CPU clock overclocking', 'Disk seek overlap'], 1, 'Unsynchronized shared writes corrupt data based on interleaving.'],
      ['A binary semaphore can take values:', ['Any integer', '0 and 1 only', '−1 to +1', '1 to 10'], 1, 'Binary semaphores behave like mutex locks.'],
    ]),
    mkQuiz('sq-os-m2-b', 'OS · Mod II — Semaphores & Classical Problems', OS, 'Module II', 'CSPC3002 · Mod II', 5, [
      ['In a counting semaphore, wait() (P) performs:', ['Increment S', 'Decrement S; block if S < 0', 'Destroy lock', 'Yield forever'], 1, 'P(S) acquires one resource unit or sleeps until available.'],
      ['In the Bounded-Buffer (Producer-Consumer) problem, how many semaphores are typically used?', ['1', '2', '3 (mutex, empty, full)', '5'], 2, 'mutex guards the buffer, empty counts free slots, full counts filled slots.'],
      ['Busy waiting wastes CPU cycles in which synchronization primitive?', ['Blocking mutex', 'Spinlock', 'Condition variable', 'Monitor queue'], 1, 'Spinlocks loop continuously checking the lock state.'],
      ['In Dining Philosophers, allowing at most 4 philosophers at the table prevents:', ['Starvation only', 'Deadlock (circular wait)', 'Data races', 'Paging'], 1, 'Breaking circular wait guarantees at least one philosopher can pick up two forks.'],
    ]),
    mkQuiz('sq-os-m2-c', 'OS · Mod II — Deadlock Characterization', OS, 'Module II', 'CSPC3002 · Mod II', 5, [
      ['Which is NOT one of the 4 Coffman conditions for deadlock?', ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Time Quantum'], 3, 'The 4th condition is Circular Wait, not Time Quantum.'],
      ['If every resource type has only ONE instance, a cycle in the Resource Allocation Graph means:', ['Maybe deadlock', 'Definitely deadlock', 'Safe state', 'Starvation only'], 1, 'Single-instance cycles are both necessary and sufficient for deadlock.'],
      ['Which condition is broken by requiring processes to request all resources at once?', ['Mutual Exclusion', 'Hold and Wait', 'Circular Wait', 'No Preemption'], 1, 'A process never holds one resource while waiting for another.'],
      ['Numbering all resources globally and forcing ascending requests breaks:', ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Circular Wait'], 3, 'Strict ordering prevents cycles in wait dependencies.'],
    ]),
    mkQuiz('sq-os-m2-d', 'OS · Mod II — Banker’s Algorithm & Recovery', OS, 'Module II', 'CSPC3002 · Mod II', 5, [
      ['Banker’s Algorithm is used for:', ['Deadlock prevention', 'Deadlock avoidance', 'Deadlock detection', 'CPU scheduling'], 1, 'It checks whether granting a request leaves the system in a safe state.'],
      ['In Banker’s Algorithm, Need[i] equals:', ['Allocation[i] − Max[i]', 'Max[i] − Allocation[i]', 'Available − Max[i]', 'Max[i] + Available'], 1, 'Need shows remaining resources process i may still request.'],
      ['If a system is in an unsafe state:', ['Deadlock has already occurred', 'Deadlock might occur in the future', 'System crashes immediately', 'All processes finish'], 1, 'Unsafe means no guaranteed safe sequence, though deadlock is not certain.'],
      ['The ostrich algorithm for deadlocks means:', ['Recovering by rollback', 'Ignoring the problem assuming deadlocks are rare', 'Preempting every CPU', 'Deleting files'], 1, 'Most desktop OSes ignore rare deadlocks to avoid heavy overhead.'],
    ]),

    mkQuiz('sq-os-m3-a', 'OS · Mod III — Address Spaces & Contiguous Allocation', OS, 'Module III', 'CSPC3002 · Mod III', 5, [
      ['Which hardware component maps logical addresses to physical addresses at runtime?', ['ALU', 'MMU (Memory Management Unit)', 'DMA controller', 'Timer'], 1, 'MMU performs hardware address translation.'],
      ['Which contiguous allocation strategy suffers from the most external fragmentation?', ['First-fit', 'Best-fit', 'Worst-fit', 'Paging'], 1, 'Best-fit often leaves tiny unusable leftover holes everywhere.'],
      ['Internal fragmentation occurs when:', ['Free memory is scattered in tiny holes', 'Allocated memory block is slightly larger than requested', 'Disk heads stall', 'CPU sits idle'], 1, 'Fixed partitions and paging leave wasted space inside the last allocated frame.'],
      ['Compaction is a solution to:', ['Internal fragmentation', 'External fragmentation', 'Thrashing', 'Deadlock'], 1, 'Shifting active allocations consolidates scattered free holes into one block.'],
    ]),
    mkQuiz('sq-os-m3-b', 'OS · Mod III — Paging, TLB & Segmentation', OS, 'Module III', 'CSPC3002 · Mod III', 5, [
      ['What is the purpose of the TLB (Translation Lookaside Buffer)?', ['Store disk blocks', 'Cache recent page-table entries for fast translation', 'Hold swapped pages', 'Handle interrupts'], 1, 'TLB avoids an extra main-memory lookup on every access.'],
      ['In pure paging, which fragmentation occurs?', ['External only', 'Internal only (last page)', 'Both equally', 'Neither'], 1, 'Any free frame can hold any page, eliminating external fragmentation.'],
      ['Segmentation differs from paging because segments:', ['Have fixed power-of-2 sizes', 'Have variable lengths reflecting logical program units', 'Eliminate external fragmentation', 'Never use protection bits'], 1, 'Code, stack, and heap segments vary logically in size.'],
      ['With 4 KB pages, how many bits are used for the page offset?', ['10 bits', '12 bits', '16 bits', '20 bits'], 1, '2^12 = 4096 bytes = 4 KB.'],
    ]),
    mkQuiz('sq-os-m3-c', 'OS · Mod III — Demand Paging & Page Faults', OS, 'Module III', 'CSPC3002 · Mod III', 5, [
      ['What triggers a page fault interrupt?', ['Valid bit is 1', 'Referenced page is marked invalid (not in RAM)', 'TLB hit', 'CPU halt'], 1, 'The OS brings the missing page from backing store into a free frame.'],
      ['In Effective Access Time EAT = (1 − p) × ma + p × PFT, p represents:', ['TLB hit ratio', 'Page fault rate', 'Disk RPM', 'Frame size'], 1, 'Even tiny p dramatically increases EAT because disk latency is huge.'],
      ['Which anomaly can cause more page faults when MORE frames are allocated?', ['Thrashing', 'Belady’s Anomaly', 'Convoy effect', 'Starvation'], 1, 'FIFO exhibits Belady’s anomaly; stack algorithms (LRU, Optimal) do not.'],
      ['Copy-on-Write allows parent and child after fork() to:', ['Duplicate all RAM immediately', 'Share read-only pages until one writes to a page', 'Disable paging', 'Share registers'], 1, 'COW speeds up process creation and saves memory.'],
    ]),
    mkQuiz('sq-os-m3-d', 'OS · Mod III — Page Replacement & Thrashing', OS, 'Module III', 'CSPC3002 · Mod III', 5, [
      ['Which page replacement algorithm yields the lowest possible page-fault rate?', ['FIFO', 'LRU', 'Optimal (Belady’s)', 'Random'], 2, 'Optimal replaces the page unused for the longest future time (benchmark only).'],
      ['Which algorithm replaces the page that has not been accessed for the longest past time?', ['FIFO', 'LRU', 'LFU', 'Optimal'], 1, 'LRU approximates Optimal using recent history.'],
      ['Thrashing happens when a system spends more time:', ['Executing user code', 'Swapping pages in and out than executing instructions', 'Printing logs', 'Checking DNS'], 1, 'Insufficient frames cause continuous page faults and collapsing CPU utilization.'],
      ['The Working-Set Model helps prevent thrashing by:', ['Disabling virtual memory', 'Allocating each process enough frames for its active locality', 'Killing the kernel', 'Using FIFO'], 1, 'Keeping working sets resident avoids relentless fault loops.'],
    ]),

    mkQuiz('sq-os-m4-a', 'OS · Mod IV — File Systems & Allocation', OS, 'Module IV', 'CSPC3002 · Mod IV', 5, [
      ['Which file allocation method supports direct access cleanly with no external fragmentation?', ['Contiguous', 'Linked', 'Indexed', 'Sequential only'], 2, 'An index block holds all data-block pointers for O(1) random lookup.'],
      ['What is stored in a Unix inode?', ['File name only', 'File metadata and block pointers (owner, permissions, size)', 'Entire file contents', 'BIOS code'], 1, 'Directory entries map names to inode numbers.'],
      ['Which allocation method suffers most from slow random access?', ['Contiguous', 'Linked allocation', 'Indexed', 'FAT cached'], 1, 'Linked allocation must traverse pointers sequentially from the start.'],
      ['Which file access method reads records one after another from beginning to end?', ['Sequential access', 'Direct access', 'Hashed access', 'Indexed key'], 0, 'Sequential access suits logs, tapes, and streaming scans.'],
    ]),
    mkQuiz('sq-os-m4-b', 'OS · Mod IV — Disk Scheduling Basics', OS, 'Module IV', 'CSPC3002 · Mod IV', 5, [
      ['Which disk scheduling algorithm serves requests closest to the current head position?', ['FCFS', 'SSTF', 'SCAN', 'C-SCAN'], 1, 'Shortest Seek Time First cuts total seek distance but can starve far tracks.'],
      ['Which disk scheduling algorithm is known as the Elevator algorithm?', ['FCFS', 'SSTF', 'SCAN', 'LIFO'], 2, 'SCAN sweeps back and forth from one edge of the disk to the other.'],
      ['How does LOOK differ from SCAN?', ['LOOK only sweeps as far as the last request in that direction', 'LOOK visits track 0 always', 'LOOK is random', 'LOOK never reverses'], 0, 'Skipping empty edge tracks saves unnecessary head movement.'],
      ['C-SCAN provides more uniform wait times than SCAN because it:', ['Serves requests in one direction only and jumps back to start', 'Uses random order', 'Ignores seek time', 'Disables interrupts'], 0, 'Circular sweeping avoids double-serving middle cylinders before outer ones.'],
    ]),
    mkQuiz('sq-os-m4-c', 'OS · Mod IV — Disk Structure & RAID', OS, 'Module IV', 'CSPC3002 · Mod IV', 5, [
      ['Disk access time mainly equals:', ['Seek time + Rotational latency + Transfer time', 'Burst time + Wait time', 'RTT + Timeout', 'Cache hit + TLB'], 0, 'Positioning the arm and waiting for the sector dominate HDD latency.'],
      ['RAID 0 provides:', ['Mirroring', 'Striping for performance without redundancy', 'Double parity', 'Hot spare only'], 1, 'RAID 0 boosts throughput but loses all data if one drive fails.'],
      ['RAID 1 provides fault tolerance using:', ['XOR parity', 'Disk mirroring', 'Compression', 'Caching'], 1, 'Every block is duplicated identically onto a mirror drive.'],
      ['What is the minimum number of drives required for RAID 5?', ['2', '3', '4', '5'], 1, 'RAID 5 stripes data plus distributed single parity across at least 3 disks.'],
    ]),
    mkQuiz('sq-os-m4-d', 'OS · Mod IV — I/O Hardware & Kernel Subsystem', OS, 'Module IV', 'CSPC3002 · Mod IV', 5, [
      ['Which technique lets I/O devices transfer blocks directly to RAM without constant CPU intervention?', ['Polling', 'Programmed I/O', 'DMA (Direct Memory Access)', 'Spinlock'], 2, 'DMA raises just one interrupt when the entire block transfer completes.'],
      ['Spooling stands for:', ['Sequential Polling Output Logic', 'Simultaneous Peripheral Operations On-Line', 'Shared Page Offset Line', 'Single Port Loop'], 1, 'Printers use spool queues so jobs don’t block users.'],
      ['Difference between buffering and caching is:', ['Caching keeps a copy of fast-reusable data; buffering matches speed/size mismatches', 'Both are identical', 'Buffering is permanent', 'Caching only runs on disk'], 0, 'Buffers hold data temporarily between producer/consumer devices.'],
      ['Which I/O mode checks a device status bit repeatedly in a loop?', ['Interrupt-driven I/O', 'Polling (busy waiting)', 'DMA', 'Spooling'], 1, 'Polling wastes CPU cycles when the device is slow.'],
    ]),

    mkQuiz('sq-os-m5-a', 'OS · Mod V — Distributed Systems Basics', OS, 'Module V', 'CSPC3002 · Mod V', 5, [
      ['Main goal of a Distributed Operating System is:', ['Hiding multiple machines behind a single-system image', 'Eliminating networks', 'Forcing one CPU', 'Disabling files'], 0, 'Users see unified compute and storage resources seamlessly.'],
      ['Which transparency hides the physical location of a remote file or service?', ['Failure transparency', 'Location transparency', 'Migration transparency', 'Concurrency transparency'], 1, 'Clients access resources by name without knowing the server IP/host.'],
      ['What is a major challenge unique to distributed systems compared to single OS?', ['Lack of global clock and partial node failures', 'No CPU registers', 'Single RAM stick', 'No system calls'], 0, 'Network delays and independent failures require consensus and clocks.'],
      ['Which communication paradigm makes remote procedure execution look like a local function call?', ['RPC (Remote Procedure Call)', 'Spooling', 'Paging', 'DMA'], 0, 'Stubs marshal arguments and hide socket calls.'],
    ]),
    mkQuiz('sq-os-m5-b', 'OS · Mod V — Distributed File Systems (DFS)', OS, 'Module V', 'CSPC3002 · Mod V', 5, [
      ['NFS (Network File System) traditionally uses which architecture?', ['Stateless client-server RPC', 'Peer-only tape', 'Batch punch card', 'Local BIOS'], 0, 'Classic NFS servers don’t retain open-file state across restarts.'],
      ['What does caching remote file blocks on the client side mainly improve?', ['Read/write latency and network load', 'Disk RPM', 'CPU clock rate', 'Password strength'], 0, 'Local hits avoid repeated network round trips.'],
      ['Maintaining identical views across clients caching the same DFS file is called:', ['Thrashing', 'Cache coherence / consistency', 'Deadlock avoidance', 'Fragmentation'], 1, 'Invalidation or write-through protocols keep replicas consistent.'],
      ['Replication in a DFS primarily improves:', ['Availability and fault tolerance', 'Internal fragmentation', 'Seek time on one disk', 'Voltage'], 0, 'If one replica fails, clients read from another healthy copy.'],
    ]),
    mkQuiz('sq-os-m5-c', 'OS · Mod V — Real-Time Operating Systems (RTOS)', OS, 'Module V', 'CSPC3002 · Mod V', 5, [
      ['In a Hard Real-Time System, missing a deadline causes:', ['Slightly slower FPS', 'Catastrophic system failure', 'One warning popup', 'No effect'], 1, 'Airbags, pacemakers, and flight controllers must strictly meet deadlines.'],
      ['In a Soft Real-Time System (e.g., video streaming), occasional missed deadlines cause:', ['Total shutdown', 'Degraded quality but continued operation', 'Hardware damage', 'Kernel panic'], 1, 'Soft RTOS prioritizes responsiveness without strict catastrophic failure.'],
      ['The time from an event occurring to the interrupt handler starting execution is:', ['Throughput', 'Interrupt latency', 'Turnaround time', 'Seek time'], 1, 'RTOS designs bound interrupt and dispatch latency deterministically.'],
      ['Which scheduling algorithm assigns higher priority to tasks with shorter periods?', ['FCFS', 'Rate-Monotonic Scheduling (RMS)', 'LIFO', 'Batch FIFO'], 1, 'RMS is an optimal static-priority algorithm for periodic real-time tasks.'],
    ]),
    mkQuiz('sq-os-m5-d', 'OS · Mod V — RTOS & Distributed Revision', OS, 'Module V', 'CSPC3002 · Mod V', 5, [
      ['Earliest Deadline First (EDF) is a:', ['Static-priority scheduler', 'Dynamic-priority real-time scheduler', 'Page replacement policy', 'Disk algorithm'], 1, 'EDF dynamically prioritizes the runnable task with the nearest deadline.'],
      ['Which problem happens when a low-priority task holds a lock needed by a high-priority task while a medium task preempts it?', ['Priority Inversion', 'Belady’s Anomaly', 'Convoy effect', 'Internal fragmentation'], 0, 'Priority inheritance resolves priority inversion safely.'],
      ['Lamport timestamps provide:', ['Physical GPS time', 'Partial causal ordering of distributed events', 'Disk encryption', 'CPU affinity'], 1, 'Logical clocks track happened-before relationships without synced walls.'],
      ['Fault tolerance via keeping a standby backup server ready to take over is called:', ['Active/Passive Replication (Failover)', 'Compaction', 'Thrashing', 'Spooling'], 0, 'Automatic failover keeps distributed services continuously online.'],
    ]),
  ];
}
