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
 * Additional module-wise quizzes for AI & ML (CSPC3003),
 * Entrepreneurship Development (HSHS3002), and Environmental Engineering (MCMC3001).
 * Combined with bput5thSemQuizzes.ts, every module has 4 dedicated quiz sets.
 */
export function createAimlEdEnvExtraQuizzes(): SpaceQuizSet[] {
  const AIML = 'Artificial Intelligence & Machine Learning';
  const ED = 'Entrepreneurship Development';
  const ENV = 'Environmental Engineering';

  return [
    // ─── AI & Machine Learning (Mod I–IV: 3 new each; Mod V: 4 new = 16 sets; +4 existing = 20 sets) ───
    mkQuiz('sq-ai-m1-b', 'AI/ML · Mod I — Intelligent Agents & PEAS', AIML, 'Module I', 'CSPC3003 · Mod I', 5, [
      ['What does PEAS stand for in agent design?', ['Performance, Environment, Actuators, Sensors', 'Planning, Execution, Action, State', 'Program, Energy, Algorithm, Speed', 'Perception, Entropy, Area, Signal'], 0, 'PEAS specifies the task environment of a rational agent.'],
      ['A rational agent always selects the action that:', ['Uses random choice', 'Maximizes its expected performance measure', 'Never senses the environment', 'Runs slowest'], 1, 'Rationality depends on percept history, knowledge, and performance metric.'],
      ['Which agent type chooses actions based only on the current percept?', ['Simple reflex agent', 'Goal-based agent', 'Utility-based agent', 'Learning agent'], 0, 'Simple reflex agents use condition-action rules ignoring history.'],
      ['Which environment property describes chess (everything visible, deterministic)?', ['Partially observable, stochastic', 'Fully observable, deterministic', 'Continuous, random', 'Single-agent'], 1, 'In chess both players see the whole board and moves have exact outcomes.'],
    ]),
    mkQuiz('sq-ai-m1-c', 'AI/ML · Mod I — Uninformed Search (BFS, DFS, UCS)', AIML, 'Module I', 'CSPC3003 · Mod I', 5, [
      ['Which data structure drives Breadth-First Search (BFS)?', ['Stack (LIFO)', 'Queue (FIFO)', 'Priority queue by heuristic', 'Hash set'], 1, 'BFS expands the shallowest unexpanded node first via a FIFO queue.'],
      ['Which uninformed search guarantees the lowest-cost path for positive edge costs?', ['DFS', 'DLS', 'Uniform Cost Search (UCS)', 'Random walk'], 2, 'UCS expands the node with minimum cumulative path cost g(n).'],
      ['Main advantage of Iterative Deepening DFS (IDDFS) over BFS is:', ['Exponentially lower memory complexity O(bd)', 'Never re-expands nodes', 'Works only on trees', 'Requires a heuristic'], 0, 'IDDFS achieves BFS completeness/optimality with DFS linear space.'],
      ['Is Depth-First Search (DFS) complete in infinite state spaces?', ['Yes', 'No', 'Always optimal', 'O(1) time'], 1, 'DFS can descend infinitely along a non-goal branch.'],
    ]),
    mkQuiz('sq-ai-m1-d', 'AI/ML · Mod I — Heuristic Search, A* & CSP', AIML, 'Module I', 'CSPC3003 · Mod I', 5, [
      ['In A* search, the evaluation function is:', ['f(n) = h(n)', 'f(n) = g(n)', 'f(n) = g(n) + h(n)', 'f(n) = g(n) − h(n)'], 2, 'A* sums actual cost so far g(n) with estimated remaining cost h(n).'],
      ['A heuristic h(n) is admissible if it:', ['Never overestimates the true cost to the goal', 'Always equals 0', 'Overestimates by 2×', 'Ignores edges'], 0, 'h(n) ≤ h*(n) guarantees A* tree-search optimality.'],
      ['In Greedy Best-First Search, f(n) equals:', ['g(n)', 'h(n)', 'g(n) + h(n)', '1 / g(n)'], 1, 'Greedy expands the node appearing closest to the goal, ignoring path cost.'],
      ['Which CSP heuristic picks the variable with the fewest legal values remaining?', ['Least Constraining Value', 'MRV (Minimum Remaining Values)', 'Random restart', 'Alpha-Beta'], 1, 'MRV (fail-first) detects dead ends early during backtracking.'],
    ]),

    mkQuiz('sq-ai-m2-b', 'AI/ML · Mod II — Mini-Max & Alpha-Beta Pruning', AIML, 'Module II', 'CSPC3003 · Mod II', 5, [
      ['Mini-Max assumes the opponent (MIN) plays:', ['Randomly', 'Optimally to minimize MAX’s score', 'To help MAX win', 'Only leaf nodes'], 1, 'Both players play rationally against each other.'],
      ['Alpha-Beta pruning cuts off a branch whenever:', ['α ≥ β', 'α = 0', 'β = 1', 'Depth is odd'], 0, 'Once α ≥ β, the opponent already has a better alternative elsewhere.'],
      ['Does Alpha-Beta pruning change the final decision of Mini-Max?', ['Yes, gives approximate answer', 'No, produces the exact same value', 'Only works in 1-player games', 'Reverses winning move'], 1, 'It only skips subtrees provably unable to affect the root choice.'],
      ['In the best move ordering, Alpha-Beta reduces effective branching factor from b to:', ['b / 2', '√b', 'log b', 'b²'], 1, 'Optimal ordering lets search reach roughly double the depth.'],
    ]),
    mkQuiz('sq-ai-m2-c', 'AI/ML · Mod II — Propositional & First-Order Logic', AIML, 'Module II', 'CSPC3003 · Mod II', 5, [
      ['Modus Ponens states: from P and (P → Q), we can infer:', ['¬P', 'Q', '¬Q', 'P ∧ ¬Q'], 1, 'Modus Ponens is the core rule of deductive implication.'],
      ['Before applying resolution, sentences must be converted into:', ['DNF', 'CNF (Conjunctive Normal Form)', 'Truth table only', 'Parse tree'], 1, 'Resolution operates on a conjunction of disjunctions of literals.'],
      ['Which quantifier represents “for every element in the domain” in FOL?', ['∃ (Existential)', '∀ (Universal)', '→ (Implication)', '¬ (Negation)'], 1, '∀x reads “for all x”.'],
      ['First-Order Logic adds which key elements over Propositional Logic?', ['Only AND/OR', 'Objects, predicates, functions, and quantifiers', 'Binary weights', 'Decision trees'], 1, 'FOL compactly expresses relationships across entire domains.'],
    ]),
    mkQuiz('sq-ai-m2-d', 'AI/ML · Mod II — Unification & Chaining', AIML, 'Module II', 'CSPC3003 · Mod II', 5, [
      ['What is the purpose of Unification in FOL?', ['Sorting clauses', 'Finding a substitution that makes two logical expressions identical', 'Deleting predicates', 'Pruning trees'], 1, 'MGU (Most General Unifier) aligns arguments for resolution and chaining.'],
      ['Forward chaining is best described as:', ['Data-driven reasoning from known facts toward conclusions', 'Goal-driven backward search', 'Random sampling', 'Clustering'], 0, 'Forward chaining fires rules whose premises are currently satisfied.'],
      ['Backward chaining is best described as:', ['Goal-driven reasoning starting from a query', 'Data-driven bottom-up loop', 'Gradient descent', 'K-Means'], 0, 'Backward chaining works backward to find supporting facts.'],
      ['In Horn clauses, each clause has at most:', ['One positive literal', 'Two negative literals', 'Three quantifiers', 'Zero variables'], 0, 'Horn form powers fast rule-based inference and Prolog.'],
    ]),

    mkQuiz('sq-ai-m3-b', 'AI/ML · Mod III — Bayes’ Rule & Probability', AIML, 'Module III', 'CSPC3003 · Mod III', 5, [
      ['Bayes’ Theorem computes posterior probability P(A | B) as:', ['P(B | A)P(A) / P(B)', 'P(A) + P(B)', 'P(A)P(B)', 'P(A | B) / P(B)'], 0, 'It updates prior belief P(A) using likelihood P(B|A) and evidence P(B).'],
      ['If A and B are conditionally independent given C, then P(A, B | C) equals:', ['P(A | C) × P(B | C)', 'P(A) + P(B)', '0', '1'], 0, 'Conditional independence factors joint probabilities cleanly.'],
      ['What is the key simplifying assumption of a Naïve Bayes classifier?', ['All classes have equal size', 'Features are conditionally independent given the class label', 'Data is linear', 'No missing values'], 1, 'Despite being naïve, it scales well for text and spam filtering.'],
      ['Sum of probabilities across all mutually exclusive, exhaustive outcomes is:', ['0', '0.5', '1', 'Infinity'], 2, 'Total probability axiom requires normalization to 1.'],
    ]),
    mkQuiz('sq-ai-m3-c', 'AI/ML · Mod III — Bayesian Networks & Markov Models', AIML, 'Module III', 'CSPC3003 · Mod III', 5, [
      ['What graph structure defines a Bayesian Network?', ['Directed Acyclic Graph (DAG)', 'Undirected cyclic graph', 'Full mesh', 'Binary heap'], 0, 'Nodes represent random variables and directed edges encode dependencies.'],
      ['Each node in a Bayesian Network stores a:', ['CPT (Conditional Probability Table)', 'Hash table', 'Stack', 'Sorted array'], 0, 'The CPT defines P(X | Parents(X)).'],
      ['The first-order Markov assumption states that the future state depends only on:', ['All past states', 'The current state', 'The initial state only', 'Random noise'], 1, 'P(S_t | S_0..S_{t-1}) = P(S_t | S_{t-1}).'],
      ['In a Hidden Markov Model (HMM), which algorithm finds the most likely hidden state sequence?', ['A* search', 'Viterbi algorithm', 'Dijkstra only', 'K-Means'], 1, 'Viterbi uses dynamic programming to decode the best hidden path.'],
    ]),
    mkQuiz('sq-ai-m3-d', 'AI/ML · Mod III — Expert Systems', AIML, 'Module III', 'CSPC3003 · Mod III', 5, [
      ['The two core components of an Expert System are:', ['Knowledge Base and Inference Engine', 'Compiler and Linker', 'RAM and ROM', 'Router and Switch'], 0, 'KB stores domain rules/facts; Inference Engine derives answers.'],
      ['What is an Expert System Shell?', ['An expert system framework without domain-specific knowledge', 'A Linux terminal', 'A hardware CPU', 'A neural net'], 0, 'Shells reuse inference engines across different knowledge bases.'],
      ['Which classic medical expert system diagnosed bacterial blood infections?', ['ELIZA', 'MYCIN', 'CHESS', 'ALICE'], 1, 'MYCIN introduced rule-based diagnosis with certainty factors.'],
      ['Which module explains “why” or “how” the system reached a conclusion?', ['Explanation facility', 'Working memory', 'Sensor', 'Parser'], 0, 'Transparency builds trust with human domain specialists.'],
    ]),

    mkQuiz('sq-ai-m4-b', 'AI/ML · Mod IV — Inductive & Rote Learning', AIML, 'Module IV', 'CSPC3003 · Mod IV', 5, [
      ['What is Rote Learning?', ['Memorizing exact solutions/pairs without generalization', 'Deep neural backprop', 'Genetic mutation', 'Clustering'], 0, 'Caching computed values works fast but cannot generalize to unseen inputs.'],
      ['Inductive learning infers general rules from:', ['Specific training examples', 'Axioms only', 'Random guesses', 'Deadlocks'], 0, 'Finding a hypothesis fitting positive and negative examples is induction.'],
      ['The version space tracks hypotheses bounded by:', ['Most specific (S) and most general (G) boundaries', 'Leaf and root nodes', 'Mean and variance', 'Bias and variance'], 0, 'Candidate-Elimination narrows S and G as examples arrive.'],
      ['Ockham’s Razor in ML advises choosing:', ['The simplest hypothesis consistent with the data', 'The deepest tree always', 'Zero features', 'Highest degree polynomial'], 0, 'Simpler models generally overfit less on unseen test data.'],
    ]),
    mkQuiz('sq-ai-m4-c', 'AI/ML · Mod IV — Explanation-Based & Advice Learning', AIML, 'Module IV', 'CSPC3003 · Mod IV', 5, [
      ['Explanation-Based Learning (EBL) relies primarily on:', ['Existing domain theory to generalize a single example', 'Millions of unlabelled images', 'Random forest voting', 'Clustering'], 0, 'EBL explains why one example succeeded and extracts a reusable rule.'],
      ['Learning by Taking Advice converts high-level human guidance into:', ['Operational executable rules', 'Raw pixels', 'Noise', 'Uncompressed video'], 0, 'Operationalization translates abstract advice into runnable criteria.'],
      ['How does inductive learning differ from deductive EBL?', ['Induction uses many examples; EBL uses domain knowledge to generalize from few/one', 'Both ignore examples', 'EBL has no domain theory', 'Induction never generalizes'], 0, 'EBL is deductive/analytical while standard ML is inductive.'],
      ['Which metric checks how well a learned hypothesis performs on new data?', ['Generalization accuracy', 'Training file size', 'CPU temperature', 'Variable length'], 0, 'Test-set performance estimates real-world generalization.'],
    ]),
    mkQuiz('sq-ai-m4-d', 'AI/ML · Mod IV — Statistical Learning Foundations', AIML, 'Module IV', 'CSPC3003 · Mod IV', 5, [
      ['Maximum Likelihood Estimation (MLE) chooses parameters θ that:', ['Maximize P(Data | θ)', 'Minimize data size', 'Maximize noise', 'Set weights to 0'], 0, 'MLE finds parameters making the observed dataset most probable.'],
      ['MAP estimation improves over MLE by incorporating:', ['A prior probability distribution P(θ)', 'Extra epochs only', 'Random dropout', 'No data'], 0, 'P(θ | D) ∝ P(D | θ) P(θ) naturally acts like regularization.'],
      ['What does the EM (Expectation-Maximization) algorithm handle?', ['Data with hidden/latent variables', 'Sorting strings', 'DNS resolution', 'Shortest path'], 0, 'EM alternates estimating missing values (E-step) and updating params (M-step).'],
      ['In statistical learning, noise in target labels usually causes models to:', ['Overfit if unconstrained', 'Become perfectly accurate', 'Run in O(1)', 'Shrink variance'], 0, 'High-capacity models memorize noisy outliers unless regularized.'],
    ]),

    mkQuiz('sq-ai-m5-a', 'AI/ML · Mod V — ML Paradigms & Regression', AIML, 'Module V', 'CSPC3003 · Mod V', 5, [
      ['Which ML paradigm learns from labelled (input, target) pairs?', ['Supervised learning', 'Unsupervised learning', 'Clustering', 'PCA'], 0, 'Regression and classification are supervised tasks.'],
      ['Which algorithm predicts a continuous numeric value?', ['Logistic Regression', 'Linear Regression', 'K-Means', 'Decision Tree Classifier'], 1, 'Linear regression fits a line/hyperplane to continuous targets.'],
      ['Logistic Regression outputs probabilities between 0 and 1 using the:', ['ReLU function', 'Sigmoid function', 'Step function only', 'Linear slope'], 1, 'σ(z) = 1 / (1 + e^(−z)) maps real logits to (0, 1).'],
      ['In Reinforcement Learning, an agent learns from:', ['Labelled CSV rows', 'Reward and penalty signals through interaction', 'Static dictionaries', 'SQL joins'], 1, 'RL maximizes cumulative discounted reward.'],
    ]),
    mkQuiz('sq-ai-m5-b', 'AI/ML · Mod V — Classification (DT, KNN, SVM)', AIML, 'Module V', 'CSPC3003 · Mod V', 5, [
      ['Decision Trees select the best split feature using metrics like:', ['Information Gain (Entropy) or Gini Impurity', 'Euclidean norm only', 'Sigmoid', 'R² only'], 0, 'Pure splits minimize entropy or Gini impurity.'],
      ['In KNN classification, increasing k generally:', ['Creates smoother decision boundaries (reduces variance)', 'Increases overfitting always', 'Deletes data', 'Converts to regression'], 0, 'Small k fits local noise; larger k averages more neighbors.'],
      ['Support Vector Machines (SVM) find the hyperplane that:', ['Passes through origin', 'Maximizes the margin between classes', 'Uses zero weights', 'Minimizes features'], 1, 'Support vectors define the widest separating street.'],
      ['The “kernel trick” lets SVMs:', ['Separate non-linear data by mapping implicitly to higher dimensions', 'Avoid training labels', 'Cluster unlabeled images', 'Shrink dataset'], 0, 'Kernels compute dot products in feature space efficiently.'],
    ]),
    mkQuiz('sq-ai-m5-c', 'AI/ML · Mod V — Evaluation, Bias & Variance', AIML, 'Module V', 'CSPC3003 · Mod V', 5, [
      ['A model with 99% train accuracy and 62% test accuracy is suffering from:', ['Underfitting', 'Overfitting (High variance)', 'Perfect generalization', 'Data leakage only'], 1, 'It memorized training noise rather than learning general patterns.'],
      ['Precision equals:', ['TP / (TP + FP)', 'TP / (TP + FN)', '(TP + TN) / Total', 'FP / (FP + TN)'], 0, 'Precision measures how many predicted positives are truly positive.'],
      ['Recall (Sensitivity) equals:', ['TP / (TP + FP)', 'TP / (TP + FN)', 'TN / (TN + FP)', '1 − Accuracy'], 1, 'Recall measures how many actual positives the model caught.'],
      ['F1-score is the:', ['Arithmetic mean of precision & recall', 'Harmonic mean of precision & recall', 'Difference of TP and FP', 'Square of accuracy'], 1, 'F1 balances precision and recall, especially on imbalanced classes.'],
    ]),
    mkQuiz('sq-ai-m5-d', 'AI/ML · Mod V — Clustering, Ensembles & Neural Nets', AIML, 'Module V', 'CSPC3003 · Mod V', 5, [
      ['K-Means clustering is an example of:', ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Expert system'], 1, 'K-Means groups unlabeled points around k centroids.'],
      ['PCA (Principal Component Analysis) is used for:', ['Dimensionality reduction', 'Binary classification', 'Logic resolution', 'Path finding'], 0, 'PCA projects data onto directions of maximum variance.'],
      ['Random Forest reduces overfitting primarily by:', ['Bagging multiple decorrelated decision trees', 'Using 1 deep tree', 'Removing all labels', 'Setting depth = 1'], 0, 'Averaging diverse trees lowers variance dramatically.'],
      ['Which algorithm updates neural network weights using the chain rule?', ['Backpropagation', 'K-Means', 'Apriori', 'Mini-Max'], 0, 'Backprop computes loss gradients backward layer by layer.'],
    ]),

    // ─── Entrepreneurship Development (4 modules × 3 new sets = 12 sets; +4 existing = 16 sets) ───
    mkQuiz('sq-ed-m1-b', 'ED · Mod I — Entrepreneurship vs Intrapreneurship', ED, 'Module I', 'HSHS3002 · Mod I', 5, [
      ['An intrapreneur is someone who:', ['Innovates inside an existing organization', 'Only invests in stocks', 'Avoids risk completely', 'Works only in government'], 0, 'Intrapreneurs drive new products/ideas within an established firm.'],
      ['Which type of entrepreneur resists change and follows old methods blindly?', ['Innovative', 'Fabian', 'Drone', 'Imitative'], 2, 'Drone entrepreneurs refuse to adapt even if losses occur.'],
      ['Which entrepreneur adopts successful innovations created by others?', ['Innovative', 'Imitative / Adoptive', 'Drone', 'Social'], 1, 'Imitative entrepreneurs replicate proven models rapidly.'],
      ['According to Schumpeter, the primary role of an entrepreneur is:', ['Bookkeeping', 'Innovation & creative destruction', 'Routine supervision', 'Tax filing'], 1, 'Schumpeter equated entrepreneurship with introducing new combinations.'],
    ]),
    mkQuiz('sq-ed-m1-c', 'ED · Mod I — Entrepreneurial Traits & Skills', ED, 'Module I', 'HSHS3002 · Mod I', 5, [
      ['Entrepreneurs typically prefer which level of risk?', ['Zero risk', 'Calculated / moderate risk', 'Blind gambling', 'Impossible odds'], 1, 'Successful founders evaluate and manage risk realistically.'],
      ['Who proposed the Need for Achievement (n-Ach) motivation theory?', ['David McClelland', 'Isaac Newton', 'Taylor', 'Weber'], 0, 'McClelland linked strong n-Ach with entrepreneurial drive.'],
      ['Which skill helps entrepreneurs resolve conflicts and inspire teams?', ['Interpersonal & leadership skills', 'Manual typing', 'Drafting only', 'Memorizing tax codes'], 0, 'Clear communication aligns teams, customers, and investors.'],
      ['Locus of control for most entrepreneurs is predominantly:', ['External (blame luck)', 'Internal (believe actions shape results)', 'Passive', 'Random'], 1, 'Internal locus encourages persistence and ownership.'],
    ]),
    mkQuiz('sq-ed-m1-d', 'ED · Mod I — Motivation & Role in Economy', ED, 'Module I', 'HSHS3002 · Mod I', 5, [
      ['Which of the following is a “pull” (opportunity) factor to start a business?', ['Job loss', 'Desire for independence and passion for an idea', 'Family debt', 'Lack of salary'], 1, 'Pull factors are positive inspirations; push factors are necessities.'],
      ['How do entrepreneurs boost economic development?', ['Creating jobs, innovation, and capital formation', 'Reducing productivity', 'Hoarding wealth', 'Closing markets'], 0, 'New ventures generate employment, exports, and regional growth.'],
      ['A Fabian entrepreneur is characterized by:', ['Cautious skepticism — adopts change only when forced to avoid loss', 'Leading every invention', 'Zero ethics', 'Government funding only'], 0, 'Fabian founders hesitate deeply before changing practices.'],
      ['Entrepreneurship can best be developed through:', ['Education, training, mentoring, and ecosystem support', 'Birth only', 'Luck only', 'Avoidance of risk'], 0, 'Structured EDPs cultivate mindset and managerial skills.'],
    ]),

    mkQuiz('sq-ed-m2-b', 'ED · Mod II — Opportunity Identification & Feasibility', ED, 'Module II', 'HSHS3002 · Mod II', 5, [
      ['The first step in converting a business idea into reality is:', ['Buying heavy machinery', 'Identifying an unmet problem or market opportunity', 'Hiring 50 staff', 'Registering trademarks'], 1, 'Every sustainable venture begins with a validated customer need.'],
      ['Which study checks whether a proposed business is technically and financially viable?', ['Feasibility study', 'Exit interview', 'Attendance log', 'Audit only'], 0, 'Feasibility tests market, technical, financial, and legal viability.'],
      ['A detailed written document outlining goals, operations, and financial projections is a:', ['Business Plan (DPR)', 'Payroll slip', 'Invoice', 'Memo'], 0, 'Banks and investors evaluate the Detailed Project Report / Business Plan.'],
      ['SWOT stands for:', ['Strengths, Weaknesses, Opportunities, Threats', 'Sales, Work, Orders, Tax', 'Staff, Wages, Output, Trade', 'Speed, Width, Options, Time'], 0, 'SWOT maps internal capabilities against external environment factors.'],
    ]),
    mkQuiz('sq-ed-m2-c', 'ED · Mod II — Startups & Business Incubation', ED, 'Module II', 'HSHS3002 · Mod II', 5, [
      ['Primary purpose of a Business Incubator is to:', ['Collect taxes', 'Support early startups with mentoring, workspace, and networks', 'Close small shops', 'Issue driving licenses'], 1, 'Incubators lower early-stage failure risk through shared support.'],
      ['Which factor is crucial when selecting an industrial location?', ['Proximity to raw materials, market, labor, and transport', 'Owner’s favorite color', 'Distance from roads', 'Absence of power'], 0, 'Good location reduces logistics cost and improves hiring.'],
      ['Seed funding refers to:', ['Initial capital to develop a prototype or validate a startup', 'Final bankruptcy payout', 'Monthly utility bill', 'Loan penalty'], 0, 'Seed capital bridges idea validation to early traction.'],
      ['Which Indian program promotes startups with funding, tax benefits, and easier compliance?', ['Startup India', 'Green Card Scheme', 'Rent Control Act', 'Import Quota Act'], 0, 'Startup India supports DPIIT-recognized innovative ventures.'],
    ]),
    mkQuiz('sq-ed-m2-d', 'ED · Mod II — Environmental Act & Industrial Policies', ED, 'Module II', 'HSHS3002 · Mod II', 5, [
      ['The Environment (Protection) Act in India was enacted in:', ['1974', '1981', '1986', '1995'], 2, 'Enacted in 1986 following the Bhopal gas tragedy.'],
      ['Which Indian Industrial Policy introduced major LPG (Liberalisation, Privatisation, Globalisation) reforms?', ['1948', '1956', '1977', '1991'], 3, 'New Industrial Policy 1991 dismantled most licensing barriers.'],
      ['Pollution control boards (CPCB/SPCB) primarily enforce:', ['Air, water, and hazardous waste norms', 'Exam timetables', 'Bank interest rates', 'Wage bonus'], 0, 'Industries must obtain Consent to Establish & Operate from SPCBs.'],
      ['EIA stands for:', ['Environmental Impact Assessment', 'Enterprise Income Audit', 'Economic Index Act', 'Export Import Authority'], 0, 'EIA evaluates expected environmental effects before major projects start.'],
    ]),

    mkQuiz('sq-ed-m3-b', 'ED · Mod III — Accounting & Working Capital', ED, 'Module III', 'HSHS3002 · Mod III', 5, [
      ['Net Working Capital equals:', ['Fixed Assets − Debt', 'Current Assets − Current Liabilities', 'Sales − Profit', 'Cash + Equity'], 1, 'Working capital funds day-to-day operations like stock and receivables.'],
      ['Which financial statement shows assets, liabilities, and owner’s equity at a point in time?', ['Balance Sheet', 'Cash Book', 'Day Journal', 'Payroll list'], 0, 'Balance sheet satisfies Assets = Liabilities + Equity.'],
      ['Break-Even Point (BEP) is where:', ['Total Revenue = Total Cost (zero profit, zero loss)', 'Profit is maximum', 'Debt is zero', 'Sales equal 0'], 0, 'Below BEP the firm loses money; above BEP it generates profit.'],
      ['Liquidity measures a firm’s ability to:', ['Meet short-term obligations on time', 'Sell buildings in 10 years', 'Advertise online', 'Hire managers'], 0, 'Healthy current ratio protects against cash crunches.'],
    ]),
    mkQuiz('sq-ed-m3-c', 'ED · Mod III — Marketing & HRM', ED, 'Module III', 'HSHS3002 · Mod III', 5, [
      ['What are the classic 4 Ps of Marketing Mix?', ['Product, Price, Place, Promotion', 'People, Power, Paper, Profit', 'Plan, Print, Pack, Pay', 'Price, Profit, Policy, Patent'], 0, 'The 4 Ps guide go-to-market strategy.'],
      ['Market segmentation means:', ['Dividing a broad market into distinct customer groups with similar needs', 'Closing retail stores', 'Raising prices randomly', 'Stopping ads'], 0, 'Targeted segments improve product fit and marketing ROI.'],
      ['Which HRM function checks candidate suitability for a job opening?', ['Recruitment & Selection', 'Depreciation', 'Auditing', 'Packaging'], 0, 'Recruiting attracts candidates; selection chooses the best fit.'],
      ['Minimum Wages Act protects workers by:', ['Setting legal wage floors', 'Banning holidays', 'Blocking training', 'Fixing product prices'], 0, 'Labour laws ensure fair pay, safety, and working conditions.'],
    ]),
    mkQuiz('sq-ed-m3-d', 'ED · Mod III — Government Support & Incentives', ED, 'Module III', 'HSHS3002 · Mod III', 5, [
      ['MSME stands for:', ['Micro, Small and Medium Enterprises', 'Multi-State Manufacturing Entities', 'Minimum Standard Market Entity', 'Modern Software Management'], 0, 'MSMEs form the backbone of Indian industrial employment.'],
      ['Which institution acts as the apex bank for financing MSMEs in India?', ['SIDBI', 'TRAI', 'SEBI', 'FSSAI'], 0, 'Small Industries Development Bank of India provides direct/refinance support.'],
      ['DIC (District Industries Centre) provides:', ['Single-window guidance, registration, and subsidy info to entrepreneurs', 'Cricket coaching', 'Passport renewal', 'University exams'], 0, 'DICs assist small entrepreneurs locally at district level.'],
      ['Subsidy refers to:', ['Financial assistance/concession from government to lower cost', 'A penalty fine', 'A bank theft', 'Marketing slogan'], 0, 'Capital, interest, and power subsidies encourage industrial setup.'],
    ]),

    mkQuiz('sq-ed-m4-b', 'ED · Mod IV — Causes of Industrial Sickness', ED, 'Module IV', 'HSHS3002 · Mod IV', 5, [
      ['An SSI unit is considered “sick” mainly when it:', ['Makes high profit', 'Continuously incurs cash losses and erodes net worth', 'Exports abroad', 'Hires interns'], 1, 'Chronic liquidity trouble and loan defaults signal industrial sickness.'],
      ['Which is an INTERNAL cause of industrial sickness?', ['Earthquake', 'Poor management and faulty financial planning', 'Global recession', 'Government ban'], 1, 'Internal causes arise inside the firm (mismanagement, poor quality).'],
      ['Which is an EXTERNAL cause of industrial sickness?', ['Sudden demand shift or power shortage', 'Weak accounting', 'Internal fraud', 'Inexperienced founder'], 0, 'External causes come from market, policy, or infrastructure factors.'],
      ['Over-dependence on short-term loans for fixed assets causes:', ['Asset-liability mismatch and severe cash crunch', 'Extra cash', 'Zero risk', 'Faster growth'], 0, 'Long-term assets require long-term financing.'],
    ]),
    mkQuiz('sq-ed-m4-c', 'ED · Mod IV — Symptoms & Detection', ED, 'Module IV', 'HSHS3002 · Mod IV', 5, [
      ['Which early warning symptom indicates approaching industrial sickness?', ['Regular dividend hikes', 'Delayed payment to suppliers and frequent bank overdrafts', 'Zero inventory', 'Growing reserves'], 1, 'Cash flow delays show up long before formal closure.'],
      ['Declining capacity utilization means the factory is:', ['Producing far less than its installed capability', 'Running at 100%', 'Doubling profit', 'Adding shifts'], 0, 'Low output raises fixed cost per unit sharply.'],
      ['High employee turnover in a small unit is often a symptom of:', ['Healthy growth', 'Poor morale and organizational instability', 'New machinery', 'Higher exports'], 1, 'Skilled staff leave early when finances or leadership falter.'],
      ['Continuous accumulation of unsold finished goods points to:', ['Marketing/quality failure', 'High cash reserve', 'Strong demand', 'Tax refund'], 0, 'Stockpiles tie up working capital urgently needed elsewhere.'],
    ]),
    mkQuiz('sq-ed-m4-d', 'ED · Mod IV — Revival, Banks & Government Role', ED, 'Module IV', 'HSHS3002 · Mod IV', 5, [
      ['The first step in reviving a sick unit is:', ['Immediate auction', 'Detailed viability study to check if turnaround is feasible', 'Hiring double staff', 'Ignoring debts'], 1, 'Viable units receive restructuring; non-viable units are exited cleanly.'],
      ['How do banks help rehabilitate viable sick SSIs?', ['Rescheduling loans, funding working capital, and cutting penal interest', 'Locking the unit day 1', 'Doubling interest', 'Deleting records'], 0, 'Need-based nursing packages give breathing room to turn around.'],
      ['Technology upgradation helps sick units by:', ['Lowering defects, reducing unit cost, and improving competitiveness', 'Raising scrap rate', 'Increasing power bills', 'Stopping sales'], 0, 'Modernization removes obsolescence bottlenecks.'],
      ['Which policy aims to balance revival and orderly exit for distressed firms?', ['Insolvency & Bankruptcy Code (IBC) / MSME restructuring', 'Traffic Act', 'Copyright Act', 'Postal Act'], 0, 'Structured resolution maximizes value for creditors and stakeholders.'],
    ]),

    // ─── Environmental Engineering (Mod I & IV: 4 new each; Mod II & III: 3 new each = 14 sets; +2 existing = 16 sets) ───
    mkQuiz('sq-env-m1-a', 'ENV · Mod I — Water Sources, Quality & Demand', ENV, 'Module I', 'MCMC3001 · Mod I', 5, [
      ['Which is typically considered the cleanest natural source of fresh water before human contact?', ['Surface drain', 'Rainwater / protected spring', 'Industrial effluent', 'Tidal creek'], 1, 'Rainwater and deep springs contain fewer suspended contaminants.'],
      ['Which parameter measures the cloudiness of water due to suspended particles?', ['Hardness', 'Turbidity', 'pH', 'Alkalinity'], 1, 'Turbidity is measured in NTU (Nephelometric Turbidity Units).'],
      ['Desirable pH range for drinking water per BIS (IS 10500) is:', ['2.0 – 4.0', '6.5 – 8.5', '9.5 – 12.0', '4.0 – 5.5'], 1, 'IS 10500 sets 6.5–8.5 to avoid corrosion or scaling/bitter taste.'],
      ['Excess fluoride in drinking water mainly causes:', ['Malaria', 'Dental and skeletal fluorosis', 'Cholera', 'Typhoid'], 1, 'Long-term intake above 1.5 mg/L damages teeth and bones.'],
    ]),
    mkQuiz('sq-env-m1-b', 'ENV · Mod I — Water Supply & Distribution', ENV, 'Module I', 'MCMC3001 · Mod I', 5, [
      ['Which distribution layout avoids dead-ends by interconnecting mains?', ['Dead-end / Tree system', 'Grid-iron system', 'Single pipe', 'Open channel'], 1, 'Grid-iron keeps water circulating and improves fire-flow reliability.'],
      ['Which valve prevents backward flow of water in a pumping main?', ['Sluice valve', 'Check / Non-return valve', 'Air relief valve', 'Scour valve'], 1, 'Reflux valves stop backflow that could damage pumps on power trips.'],
      ['Purpose of a service (elevated) reservoir is to:', ['Equalize supply/demand fluctuations and maintain pressure', 'Generate electricity', 'Remove fluoride', 'Heat water'], 0, 'Elevated storage meets peak hour demand and emergency firefighting.'],
      ['Which formula estimates peak hourly demand from average daily demand?', ['Peak factor × Average demand', 'Average / 10', 'Zero', 'Population × 0.1'], 0, 'Typical peak factors account for morning/evening usage spikes.'],
    ]),
    mkQuiz('sq-env-m1-c', 'ENV · Mod I — Conventional Water Treatment', ENV, 'Module I', 'MCMC3001 · Mod I', 5, [
      ['Correct sequence of conventional surface water treatment is:', ['Aeration → Coagulation/Flocculation → Sedimentation → Filtration → Disinfection', 'Disinfection → Aeration → Sedimentation', 'Filtration → Coagulation → Screening', 'Chlorination only'], 0, 'Large/flocculated solids settle before filtration and final disinfection.'],
      ['Which chemical is most commonly used as a coagulant in water treatment?', ['Alum (Aluminium Sulphate)', 'Chlorine gas', 'Oxygen', 'Sand'], 0, 'Alum destabilizes colloidal particles so they form heavy flocs.'],
      ['Which filtration unit operates with a biological layer (Schmutzdecke)?', ['Slow sand filter', 'Rapid sand filter', 'RO membrane', 'Screen bar'], 0, 'Slow sand filters achieve high pathogen removal biologically.'],
      ['Main goal of chlorination (disinfection) is to:', ['Kill pathogenic microorganisms and maintain residual safety', 'Increase turbidity', 'Add hardness', 'Remove gravel'], 0, 'Free residual chlorine protects water inside distribution pipes.'],
    ]),
    mkQuiz('sq-env-m1-d', 'ENV · Mod I — Advanced Water Treatment', ENV, 'Module I', 'MCMC3001 · Mod I', 5, [
      ['Which process removes dissolved salts using pressure across a semi-permeable membrane?', ['Reverse Osmosis (RO)', 'Plain sedimentation', 'Screening', 'Aeration'], 0, 'RO rejects ions and TDS to desalinate brackish or hard water.'],
      ['Activated carbon adsorption is mainly used to remove:', ['Odour, taste, colour, and trace organics', 'Coarse stones', 'Sand', 'Dissolved oxygen'], 0, 'Its huge porous surface area traps dissolved organic molecules.'],
      ['Which method replaces Ca²⁺ and Mg²⁺ ions with Na⁺ to soften hard water?', ['Ion exchange (Zeolite process)', 'Screening', 'Aeration', 'Grit removal'], 0, 'Zeolite/resin beds efficiently yield zero-hardness water.'],
      ['Which disinfectant leaves NO residual protection in pipes but produces fewer taste issues?', ['Ozone / UV', 'Bleaching powder', 'Chloramines', 'Alum'], 0, 'UV and ozone disinfect instantly without lasting pipe residual.'],
    ]),

    mkQuiz('sq-env-m2-b', 'ENV · Mod II — Sewage Quantity & Sewerage', ENV, 'Module II', 'MCMC3001 · Mod II', 5, [
      ['The difference between sewage and sullage is:', ['Sullage excludes human excreta (bath/kitchen wastewater)', 'Sewage has zero water', 'Sullage is industrial acid', 'Both are solid waste'], 0, 'Sullage (greywater) comes from washing/kitchens without toilet waste.'],
      ['A combined sewer system carries:', ['Sanitary sewage only', 'Stormwater only', 'Both sanitary sewage and stormwater together', 'Drinking water'], 2, 'Combined sewers serve dry weather sewage plus rainy runoff.'],
      ['What is the purpose of a manhole in a sewerage line?', ['Inspection, cleaning, and joining/changing sewer direction', 'Drinking water tap', 'Chlorination tank', 'Air filter'], 0, 'Manholes give maintenance access at bends, junctions, and intervals.'],
      ['Self-cleansing velocity in sewers ensures:', ['Solids neither settle nor excessively erode pipes', 'Pipe bursts immediately', 'Water stops flowing', 'Zero slope needed'], 0, 'Maintaining minimum velocity prevents choking and septic odors.'],
    ]),
    mkQuiz('sq-env-m2-c', 'ENV · Mod II — BOD, COD & Wastewater Quality', ENV, 'Module II', 'MCMC3001 · Mod II', 5, [
      ['BOD₅ stands for:', ['Biochemical Oxygen Demand over 5 days at 20°C', 'Base Oxide Density', 'Biological Odor Depth', 'Bacterial Output Dose'], 0, 'BOD measures oxygen used by microbes decomposing organic matter.'],
      ['Compared to BOD, COD (Chemical Oxygen Demand) is generally:', ['Lower than BOD', 'Greater than or equal to BOD', 'Always zero', 'Negative'], 1, 'COD oxidizes both biodegradable and non-biodegradable organics chemically.'],
      ['Primary treatment of sewage mainly removes:', ['Floating debris, grit, and settleable suspended solids', 'Dissolved nitrates only', 'Viruses completely', 'All salts'], 0, 'Screens, grit chambers, and PSTs handle physical separation.'],
      ['High organic pollution discharged to a river causes dissolved oxygen (DO) to:', ['Increase sharply', 'Drop sharply, harming aquatic life', 'Stay at 100%', 'Freeze'], 1, 'Microbial breakdown consumes the river’s oxygen supply.'],
    ]),
    mkQuiz('sq-env-m2-d', 'ENV · Mod II — Aerobic, Anaerobic & River Plans', ENV, 'Module II', 'MCMC3001 · Mod II', 5, [
      ['Activated Sludge Process (ASP) is an example of:', ['Aerobic suspended-growth biological treatment', 'Attached-growth anaerobic unit', 'Primary screening', 'Incineration'], 0, 'Aerated microbes float in mixed liquor consuming dissolved organics.'],
      ['Trickling filter is an example of:', ['Attached-growth aerobic system', 'Suspended anaerobic tank', 'RO membrane', 'Grit chamber'], 0, 'Biofilm grows on stone/plastic media as sewage trickles over it.'],
      ['Which gas is primarily produced during anaerobic sludge digestion?', ['Methane (CH₄ / biogas)', 'Oxygen', 'Ozone', 'Nitrogen dioxide'], 0, 'Anaerobic digestion reduces sludge volume and yields usable biogas.'],
      ['Ganga Action Plan and Namami Gange are examples of:', ['National River Cleaning Plans', 'Air quality acts', 'Telecom policies', 'Traffic laws'], 0, 'They intercept/treat urban sewage before discharge into rivers.'],
    ]),

    mkQuiz('sq-env-m3-b', 'ENV · Mod III — Air Pollutants & Standards', ENV, 'Module III', 'MCMC3001 · Mod III', 5, [
      ['Which gas combines with haemoglobin to form carboxyhaemoglobin?', ['CO₂', 'CO (Carbon Monoxide)', 'O₂', 'N₂'], 1, 'CO binds tightly, severely reducing oxygen transport in blood.'],
      ['PM₂.₅ refers to airborne particulate matter with diameter:', ['≤ 2.5 micrometres', '≥ 2.5 cm', '2.5 mm', '25 nm only'], 0, 'Fine PM₂.₅ penetrates deep into lung alveoli and bloodstream.'],
      ['Acid rain is primarily caused by emissions of:', ['SO₂ and NOₓ', 'O₂ and Ar', 'He and Ne', 'CH₄ only'], 0, 'They form sulphuric and nitric acids in atmospheric moisture.'],
      ['Which pollutant is a secondary pollutant formed by sunlight reacting with NOₓ and VOCs?', ['Ground-level Ozone (O₃)', 'CO', 'Lead', 'Ash'], 0, 'Photochemical smog produces harmful tropospheric ozone.'],
    ]),
    mkQuiz('sq-env-m3-c', 'ENV · Mod III — Air Pollution Control Devices', ENV, 'Module III', 'MCMC3001 · Mod III', 5, [
      ['Which device achieves very high efficiency (99%+) removing fine fly ash using high voltage?', ['Electrostatic Precipitator (ESP)', 'Bar screen', 'Settling chamber', 'Mesh fence'], 0, 'Charged plates attract ionized dust particles cleanly.'],
      ['Which device uses centrifugal force to separate coarse particulate dust?', ['Cyclone separator', 'Bag filter', 'Trickling filter', 'Aerator'], 0, 'Cyclones spin dirty gas so heavier particles hit the wall and fall.'],
      ['Wet scrubbers are especially effective because they can remove:', ['Both particulate matter and soluble gaseous pollutants', 'Noise only', 'Plastic bottles', 'Radio waves'], 0, 'Liquid spray absorbs gases like SO₂ while trapping dust.'],
      ['A catalytic converter in automobiles converts CO, HC, and NOₓ into:', ['CO₂, H₂O, and N₂', 'SO₂ and lead', 'Ozone', 'Methane'], 0, 'Catalysts drastically cut harmful tailpipe emissions.'],
    ]),
    mkQuiz('sq-env-m3-d', 'ENV · Mod III — Combustion & Monitoring', ENV, 'Module III', 'MCMC3001 · Mod III', 5, [
      ['Incomplete combustion of fossil fuels produces high amounts of:', ['Carbon Monoxide (CO) and unburnt hydrocarbons', 'Pure oxygen', 'Ozone', 'Pure water only'], 0, 'Insufficient air supply prevents complete oxidation to CO₂.'],
      ['High Volume Sampler is commonly used to measure:', ['Suspended Particulate Matter (SPM / PM₁₀)', 'Noise decibels', 'BOD', 'pH'], 0, 'It draws ambient air through a weighted glass-fiber filter.'],
      ['What does AQI stand for?', ['Air Quality Index', 'Aerosol Quantity Indicator', 'Ambient Quake Index', 'Acid Query Index'], 0, 'AQI translates pollutant readings into simple health-risk categories.'],
      ['Desulphurisation of fuel before burning helps reduce:', ['SO₂ emissions', 'Noise levels', 'Water hardness', 'Plastic waste'], 0, 'Lower sulphur fuel directly cuts acid-rain precursors.'],
    ]),

    mkQuiz('sq-env-m4-a', 'ENV · Mod IV — Noise Pollution & Control', ENV, 'Module IV', 'MCMC3001 · Mod IV', 5, [
      ['Which unit is used to measure sound intensity / noise level?', ['NTU', 'Decibel (dB)', 'mg/L', 'Lux'], 1, 'Decibels express sound pressure on a logarithmic scale.'],
      ['Noise weighting filter that best matches human ear sensitivity is:', ['A-weighting (dBA)', 'X-weighting', 'Z-scale', 'Kelvin'], 0, 'dBA discounts very low and very high frequencies the ear hears poorly.'],
      ['Effective noise control at the source includes:', ['Silencers, damping, and regular machine maintenance', 'Removing ear protection', 'Opening walls', 'Playing louder music'], 0, 'Reducing vibration/noise at origin is always most effective.'],
      ['Green belts of dense trees around highways help noise by:', ['Acting as natural acoustic buffers/absorbers', 'Amplifying honking', 'Increasing CO', 'Creating dust'], 0, 'Foliage absorbs and scatters sound waves while improving air quality.'],
    ]),
    mkQuiz('sq-env-m4-b', 'ENV · Mod IV — Municipal Solid Waste (MSW)', ENV, 'Module IV', 'MCMC3001 · Mod IV', 5, [
      ['What is the top priority in the Integrated Solid Waste Management hierarchy?', ['Open dumping', 'Source reduction & reuse', 'Incineration', 'Landfilling'], 1, 'Preventing waste generation saves energy, land, and cost.'],
      ['Contaminated liquid draining through a landfill is called:', ['Sullage', 'Leachate', 'Sludge cake', 'Runoff fog'], 1, 'Sanitary landfills use impermeable liners to stop leachate polluting groundwater.'],
      ['Aerobic biological conversion of biodegradable kitchen/garden waste into manure is:', ['Composting', 'Incineration', 'Pyrolysis', 'Dumping'], 0, 'Composting recycles organic fraction into nutrient-rich humus.'],
      ['Colour-coded bin typically used in India for dry recyclable waste is:', ['Blue', 'Green', 'Red', 'Black'], 0, 'Green collects wet biodegradable waste; blue collects dry recyclables.'],
    ]),
    mkQuiz('sq-env-m4-c', 'ENV · Mod IV — Treatment & Disposal Methods', ENV, 'Module IV', 'MCMC3001 · Mod IV', 5, [
      ['Controlled high-temperature burning of waste in excess air is called:', ['Incineration', 'Composting', 'Vermicomposting', 'Sedimentation'], 0, 'Incineration cuts waste volume up to 90% and can recover energy.'],
      ['Thermal decomposition of organic waste in the ABSENCE of oxygen is:', ['Incineration', 'Pyrolysis', 'Aeration', 'Filtration'], 1, 'Pyrolysis yields biochar, bio-oil, and combustible syngas.'],
      ['What gas accumulates inside sanitary landfills from anaerobic decomposition?', ['Methane (CH₄)', 'Pure oxygen', 'Chlorine', 'Helium'], 0, 'Landfill gas wells capture methane to prevent explosions and recover fuel.'],
      ['Using earthworms to break down organic waste quickly is known as:', ['Vermicomposting', 'Electrolysis', 'Coagulation', 'Scrubbing'], 0, 'Earthworms accelerate nutrient-rich compost generation.'],
    ]),
    mkQuiz('sq-env-m4-d', 'ENV · Mod IV — Biomedical & Hazardous Waste', ENV, 'Module IV', 'MCMC3001 · Mod IV', 5, [
      ['Which property characterizes hazardous waste?', ['Ignitability, corrosivity, reactivity, or toxicity', 'Harmless colour', 'Sweet odour', 'High moisture only'], 0, 'Hazardous wastes pose acute threats to health or ecosystems.'],
      ['Sharps (needles, blades) in hospitals must be disposed safely in:', ['Open cardboard box', 'Puncture-proof translucent white container', 'Blue recycling sack', 'Street drain'], 1, 'Proper containment prevents accidental injury and infection.'],
      ['Which method is commonly used to sterilize infectious biomedical waste before disposal?', ['Autoclaving / high-temp incineration', 'Composting in park', 'Sun drying', 'Open burning'], 0, 'Autoclaving kills pathogens using pressurized steam.'],
      ['E-waste is particularly dangerous when burned openly because it releases:', ['Heavy metals (lead, mercury) and toxic dioxins', 'Pure drinking water', 'Nutrients', 'Oxygen'], 0, 'Authorized e-waste recyclers safely recover gold, copper, and metals.'],
    ]),
  ];
}
