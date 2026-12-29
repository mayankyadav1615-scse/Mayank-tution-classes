import type { CurriculumSubject } from '../types';

export const CBSE_CURRICULUM: CurriculumSubject[] = [
  // Class 6
  {
    id: 'c6-maths',
    name: 'Mathematics',
    classLevel: 'Class 6',
    stream: 'Foundation (6-8)',
    textbook: 'NCERT Mathematics Class 6',
    overview: 'Core numeracy, spatial reasoning, and introductory algebra forming the foundation for middle school.',
    chapters: [
      { id: 'c6-m1', number: 1, title: 'Knowing Our Numbers', unit: 'Number System', keyTopics: ['Indian vs International place value', 'Estimation & rounding', 'Roman numerals'], formulaOrFact: '1 Crore = 10 Million = 10^7' },
      { id: 'c6-m2', number: 2, title: 'Playing with Numbers', unit: 'Number Theory', keyTopics: ['Prime & composite numbers', 'Divisibility rules', 'HCF & LCM'], formulaOrFact: 'Product of two numbers = HCF × LCM' },
      { id: 'c6-m3', number: 3, title: 'Fractions & Decimals', unit: 'Arithmetic', keyTopics: ['Equivalent & mixed fractions', 'Decimal addition & subtraction'], formulaOrFact: 'a/b + c/b = (a + c)/b' },
      { id: 'c6-m4', number: 4, title: 'Mensuration & Algebra', unit: 'Geometry & Algebra', keyTopics: ['Perimeter & area', 'Variables & simple expressions'], formulaOrFact: 'Perimeter of rectangle = 2(l + b); Area = l × b' },
    ],
  },
  {
    id: 'c6-science',
    name: 'Science',
    classLevel: 'Class 6',
    stream: 'Foundation (6-8)',
    textbook: 'NCERT Science Class 6',
    overview: 'Observation-based introduction to biology, materials, optics, and simple electrical circuits.',
    chapters: [
      { id: 'c6-s1', number: 1, title: 'Components of Food', unit: 'Biology', keyTopics: ['Carbohydrates, proteins, fats', 'Vitamins & deficiency diseases'], formulaOrFact: 'Iodine test turns starch blue-black' },
      { id: 'c6-s2', number: 2, title: 'Separation of Substances', unit: 'Chemistry', keyTopics: ['Filtration, sedimentation, evaporation', 'Saturated solutions'], formulaOrFact: 'Solubility generally rises with temperature' },
      { id: 'c6-s3', number: 3, title: 'Light, Shadows and Reflections', unit: 'Physics', keyTopics: ['Transparent vs opaque objects', 'Pinhole camera', 'Mirror reflection'], formulaOrFact: 'Light travels in a straight line (rectilinear propagation)' },
      { id: 'c6-s4', number: 4, title: 'Electricity and Circuits', unit: 'Physics', keyTopics: ['Dry cell terminals', 'Closed vs open circuits', 'Conductors & insulators'], formulaOrFact: 'Conventional current flows from + terminal to - terminal' },
    ],
  },

  // Class 7
  {
    id: 'c7-maths',
    name: 'Mathematics',
    classLevel: 'Class 7',
    stream: 'Foundation (6-8)',
    textbook: 'NCERT Mathematics Class 7',
    overview: 'Strengthens algebraic fluency, triangle geometry, rational numbers, and commercial maths.',
    chapters: [
      { id: 'c7-m1', number: 1, title: 'Integers & Rational Numbers', unit: 'Number System', keyTopics: ['Integer sign rules', 'Distributive property', 'Number line representation'], formulaOrFact: 'a × (b + c) = a×b + a×c' },
      { id: 'c7-m2', number: 2, title: 'Simple Equations', unit: 'Algebra', keyTopics: ['Transposing terms', 'Translating word problems to equations'], formulaOrFact: 'ax + b = c  ⇒  x = (c - b)/a' },
      { id: 'c7-m3', number: 3, title: 'The Triangle and its Properties', unit: 'Geometry', keyTopics: ['Exterior angle theorem', 'Pythagoras property'], formulaOrFact: '∠A + ∠B + ∠C = 180°;  a² + b² = c²' },
      { id: 'c7-m4', number: 4, title: 'Comparing Quantities & Exponents', unit: 'Arithmetic', keyTopics: ['Percentage & profit/loss', 'Simple interest', 'Laws of exponents'], formulaOrFact: 'SI = (P × R × T)/100;  a^m × a^n = a^(m+n)' },
    ],
  },
  {
    id: 'c7-science',
    name: 'Science',
    classLevel: 'Class 7',
    stream: 'Foundation (6-8)',
    textbook: 'NCERT Science Class 7',
    overview: 'Core principles of heat, acids & bases, cellular respiration, motion graphs, and electromagnetism.',
    chapters: [
      { id: 'c7-s1', number: 1, title: 'Heat & Temperature', unit: 'Physics', keyTopics: ['Clinical vs lab thermometer', 'Conduction, convection, radiation'], formulaOrFact: 'C/5 = (F - 32)/9' },
      { id: 'c7-s2', number: 2, title: 'Acids, Bases and Salts', unit: 'Chemistry', keyTopics: ['Litmus & turmeric indicators', 'Neutralisation reactions'], formulaOrFact: 'Acid + Base → Salt + Water + Heat' },
      { id: 'c7-s3', number: 3, title: 'Motion and Time', unit: 'Physics', keyTopics: ['Uniform vs non-uniform motion', 'Simple pendulum time period'], formulaOrFact: 'Speed = Total Distance / Total Time' },
      { id: 'c7-s4', number: 4, title: 'Nutrition & Respiration', unit: 'Biology', keyTopics: ['Photosynthesis equation', 'Aerobic vs anaerobic respiration'], formulaOrFact: '6CO2 + 6H2O → C6H12O6 + 6O2' },
    ],
  },

  // Class 8
  {
    id: 'c8-maths',
    name: 'Mathematics',
    classLevel: 'Class 8',
    stream: 'Foundation (6-8)',
    textbook: 'NCERT Mathematics Class 8',
    overview: 'Bridge to secondary mathematics: algebraic identities, factorisation, compound interest, and 3D mensuration.',
    chapters: [
      { id: 'c8-m1', number: 1, title: 'Linear Equations & Quadrilaterals', unit: 'Algebra & Geometry', keyTopics: ['Equations with variable on both sides', 'Properties of parallelograms'], formulaOrFact: 'Sum of interior angles of n-gon = (n - 2) × 180°' },
      { id: 'c8-m2', number: 2, title: 'Squares, Cubes & Roots', unit: 'Number Theory', keyTopics: ['Prime factorisation method', 'Pythagorean triplets'], formulaOrFact: 'Triplet form: 2m, m² - 1, m² + 1' },
      { id: 'c8-m3', number: 3, title: 'Algebraic Identities & Factorisation', unit: 'Algebra', keyTopics: ['Identity expansion', 'Splitting the middle term'], formulaOrFact: '(a + b)² = a² + 2ab + b²;  a² - b² = (a-b)(a+b)' },
      { id: 'c8-m4', number: 4, title: 'Comparing Quantities & Mensuration', unit: 'Applied Maths', keyTopics: ['Compound interest', 'Surface area of cylinder & trapezium'], formulaOrFact: 'A = P(1 + R/100)^n;  V_cyl = πr²h' },
    ],
  },
  {
    id: 'c8-science',
    name: 'Science',
    classLevel: 'Class 8',
    stream: 'Foundation (6-8)',
    textbook: 'NCERT Science Class 8',
    overview: 'Introduces pressure, friction, wave frequency, electrochemistry, and the structure of the eye.',
    chapters: [
      { id: 'c8-s1', number: 1, title: 'Force, Pressure & Friction', unit: 'Physics', keyTopics: ['Contact vs non-contact forces', 'Atmospheric pressure', 'Static vs sliding friction'], formulaOrFact: 'Pressure (P) = Force (F) / Area (A)' },
      { id: 'c8-s2', number: 2, title: 'Sound', unit: 'Physics', keyTopics: ['Amplitude, frequency & pitch', 'Audible range (20 Hz–20 kHz)'], formulaOrFact: 'Frequency (f) = 1 / Time Period (T)' },
      { id: 'c8-s3', number: 3, title: 'Chemical Effects of Current', unit: 'Chemistry', keyTopics: ['Electrolysis of water', 'Electroplating applications'], formulaOrFact: 'Conducting liquids dissociate into ions' },
      { id: 'c8-s4', number: 4, title: 'Light & Reflection', unit: 'Physics', keyTopics: ['Laws of reflection', 'Multiple images', 'Defects of vision basics'], formulaOrFact: '∠i = ∠r (Angle of incidence = Angle of reflection)' },
    ],
  },

  // Class 9
  {
    id: 'c9-maths',
    name: 'Mathematics',
    classLevel: 'Class 9',
    stream: 'Secondary (9-10)',
    textbook: 'NCERT Mathematics Class 9',
    overview: 'Rigorous proof-based geometry, polynomial theorems, and 3D volume mastery for board readiness.',
    chapters: [
      { id: 'c9-m1', number: 1, title: 'Number Systems & Polynomials', unit: 'Algebra', keyTopics: ['Rationalisation of surds', 'Remainder & Factor theorems'], formulaOrFact: 'If p(a) = 0, then (x - a) is a factor of p(x)' },
      { id: 'c9-m2', number: 2, title: 'Lines, Angles & Triangles', unit: 'Geometry', keyTopics: ['Parallel line transversals', 'SAS, ASA, SSS, RHS congruence'], formulaOrFact: 'Angles opposite equal sides of a triangle are equal' },
      { id: 'c9-m3', number: 3, title: 'Circles & Heron’s Formula', unit: 'Geometry', keyTopics: ['Chord & arc theorems', 'Cyclic quadrilaterals', 'Triangle area from sides'], formulaOrFact: 'Area = √[s(s-a)(s-b)(s-c)],  s = (a+b+c)/2' },
      { id: 'c9-m4', number: 4, title: 'Surface Areas & Volumes', unit: 'Mensuration', keyTopics: ['Cones, spheres & hemispheres', 'CSA vs TSA problems'], formulaOrFact: 'V_cone = (1/3)πr²h;  V_sphere = (4/3)πr³' },
    ],
  },
  {
    id: 'c9-science',
    name: 'Science',
    classLevel: 'Class 9',
    stream: 'Secondary (9-10)',
    textbook: 'NCERT Science Class 9',
    overview: 'Deep conceptual Physics, Chemistry, and Biology preparing students for Class 10 boards and stream choice.',
    chapters: [
      { id: 'c9-s1', number: 1, title: 'Motion & Force (Newton’s Laws)', unit: 'Physics', keyTopics: ['Velocity-time graphs', 'Inertia, momentum & impulse'], formulaOrFact: 'v = u + at;  s = ut + ½at²;  v² - u² = 2as' },
      { id: 'c9-s2', number: 2, title: 'Gravitation, Work & Energy', unit: 'Physics', keyTopics: ['Universal gravitation', 'Archimedes’ principle', 'KE & PE'], formulaOrFact: 'F = G(m1·m2)/r²;  KE = ½mv²;  PE = mgh' },
      { id: 'c9-s3', number: 3, title: 'Atoms, Molecules & Structure', unit: 'Chemistry', keyTopics: ['Law of constant proportions', 'Bohr’s shell model & isotopes'], formulaOrFact: 'Max electrons in nth shell = 2n²' },
      { id: 'c9-s4', number: 4, title: 'Cell & Tissues', unit: 'Biology', keyTopics: ['Prokaryotic vs eukaryotic cells', 'Mitosis & meiosis', 'Xylem & phloem'], formulaOrFact: 'Mitochondria synthesise ATP energy currency' },
    ],
  },

  // Class 10
  {
    id: 'c10-maths',
    name: 'Mathematics (Standard & Basic)',
    classLevel: 'Class 10',
    stream: 'Secondary (9-10)',
    textbook: 'NCERT Mathematics Class 10',
    overview: 'Complete CBSE Board syllabus weighted for both theoretical proofs and real-world case study questions.',
    chapters: [
      { id: 'c10-m1', number: 1, title: 'Quadratic Equations & AP', unit: 'Algebra', keyTopics: ['Discriminant & root nature', 'nth term & sum of AP'], formulaOrFact: 'x = (-b ± √(b²-4ac))/2a;  Sn = (n/2)[2a + (n-1)d]' },
      { id: 'c10-m2', number: 2, title: 'Triangles & Coordinate Geometry', unit: 'Geometry', keyTopics: ['Basic Proportionality Theorem (BPT)', 'Distance & section formula'], formulaOrFact: 'd = √[(x2-x1)² + (y2-y1)²]' },
      { id: 'c10-m3', number: 3, title: 'Trigonometry & Applications', unit: 'Trigonometry', keyTopics: ['Standard ratios (0°–90°)', 'Heights & distances'], formulaOrFact: 'sin²θ + cos²θ = 1;  1 + tan²θ = sec²θ' },
      { id: 'c10-m4', number: 4, title: 'Statistics & Probability', unit: 'Data', keyTopics: ['Grouped mean, median, mode', 'Single event probability'], formulaOrFact: '3 Median = Mode + 2 Mean' },
    ],
  },
  {
    id: 'c10-science',
    name: 'Science',
    classLevel: 'Class 10',
    stream: 'Secondary (9-10)',
    textbook: 'NCERT Science Class 10',
    overview: 'High-scoring board units covering reactions, organic chemistry, life processes, optics, and electricity.',
    chapters: [
      { id: 'c10-s1', number: 1, title: 'Chemical Reactions & Carbon Compounds', unit: 'Chemistry', keyTopics: ['Balancing equations & redox', 'Homologous series & ethanol/ethanoic acid'], formulaOrFact: 'CnH2n+2 (Alkanes), CnH2n (Alkenes), CnH2n-2 (Alkynes)' },
      { id: 'c10-s2', number: 2, title: 'Life Processes & Heredity', unit: 'Biology', keyTopics: ['Digestion, respiration, nephron', 'Mendel’s monohybrid & dihybrid cross'], formulaOrFact: 'Monohybrid F2 phenotypic ratio = 3 : 1' },
      { id: 'c10-s3', number: 3, title: 'Light — Reflection & Refraction', unit: 'Physics', keyTopics: ['Mirror/lens ray diagrams', 'Snell’s law & lens power'], formulaOrFact: '1/v - 1/u = 1/f (Lens);  P = 1/f (in metres)' },
      { id: 'c10-s4', number: 4, title: 'Electricity & Magnetism', unit: 'Physics', keyTopics: ['Ohm’s law & resistor networks', 'Joule’s heating & right-hand thumb rule'], formulaOrFact: 'V = IR;  P = VI = I²R = V²/R' },
    ],
  },

  // Class 11 Science (PCM)
  {
    id: 'c11-physics',
    name: 'Physics',
    classLevel: 'Class 11',
    stream: 'Science (PCM)',
    textbook: 'NCERT Physics Part I & II + H.C. Verma Vol 1',
    overview: 'Rigorous foundation of classical mechanics, properties of matter, thermodynamics, and waves for Boards & JEE.',
    chapters: [
      { id: 'c11-p1', number: 1, title: 'Kinematics & Laws of Motion', unit: 'Mechanics', keyTopics: ['Projectile motion & relative velocity', 'Friction & circular banking'], formulaOrFact: 'R = (u² sin 2θ)/g;  H_max = (u² sin²θ)/(2g)' },
      { id: 'c11-p2', number: 2, title: 'Work, Energy & Rotational Motion', unit: 'Mechanics', keyTopics: ['Work-energy theorem', 'Moment of inertia & torque', 'Angular momentum'], formulaOrFact: 'τ = Iα;  L = Iω (conserved if τ_ext = 0)' },
      { id: 'c11-p3', number: 3, title: 'Thermodynamics & Kinetic Theory', unit: 'Thermal Physics', keyTopics: ['Isothermal & adiabatic processes', 'RMS gas speed'], formulaOrFact: 'ΔQ = ΔU + ΔW;  v_rms = √(3RT/M)' },
      { id: 'c11-p4', number: 4, title: 'Oscillations & Waves', unit: 'Waves', keyTopics: ['SHM phase & energy', 'Standing waves in strings & pipes'], formulaOrFact: 'T = 2π√(l/g) (Simple Pendulum)' },
    ],
  },
  {
    id: 'c11-maths',
    name: 'Mathematics',
    classLevel: 'Class 11',
    stream: 'Science (PCM)',
    textbook: 'NCERT Mathematics Class 11',
    overview: 'Transition into higher algebra, coordinate conics, combinatorics, and introductory calculus.',
    chapters: [
      { id: 'c11-m1', number: 1, title: 'Sets, Relations & Functions', unit: 'Algebra', keyTopics: ['Domain, range & graph shifts', 'Types of functions'], formulaOrFact: 'n(A ∪ B) = n(A) + n(B) - n(A ∩ B)' },
      { id: 'c11-m2', number: 2, title: 'Permutations, Combinations & Binomial', unit: 'Combinatorics', keyTopics: ['nPr & nCr selections', 'General term of binomial expansion'], formulaOrFact: 'T_(r+1) = nCr · a^(n-r) · b^r' },
      { id: 'c11-m3', number: 3, title: 'Straight Lines & Conic Sections', unit: 'Coordinate Geometry', keyTopics: ['Circle, parabola, ellipse, hyperbola equations', 'Distance from line'], formulaOrFact: 'x²/a² + y²/b² = 1 (Standard Ellipse)' },
      { id: 'c11-m4', number: 4, title: 'Limits & Derivatives', unit: 'Calculus', keyTopics: ['Standard trigonometric limits', 'Product & quotient rule'], formulaOrFact: 'lim(x→0) (sin x)/x = 1;  d(x^n)/dx = n·x^(n-1)' },
    ],
  },

  // Class 11 Science (PCB)
  {
    id: 'c11-bio',
    name: 'Biology',
    classLevel: 'Class 11',
    stream: 'Science (PCB)',
    textbook: 'NCERT Biology Class 11',
    overview: 'High-yield NEET foundation covering plant diversity, cytology, biomolecules, and human physiological systems.',
    chapters: [
      { id: 'c11-b1', number: 1, title: 'Biological Classification & Kingdoms', unit: 'Diversity', keyTopics: ['Five-kingdom classification', 'Bryophytes to angiosperms'], formulaOrFact: 'Whittaker (1969): Monera, Protista, Fungi, Plantae, Animalia' },
      { id: 'c11-b2', number: 2, title: 'Cell Structure & Division', unit: 'Cell Biology', keyTopics: ['Endomembrane system', 'Meiosis I crossing over (pachytene)'], formulaOrFact: 'Crossing over occurs during Pachytene of Prophase I' },
      { id: 'c11-b3', number: 3, title: 'Plant Physiology', unit: 'Botany', keyTopics: ['C3 vs C4 photosynthesis', 'Glycolysis & Krebs cycle'], formulaOrFact: 'Net ATP per glucose in aerobic respiration ≈ 36–38 ATP' },
      { id: 'c11-b4', number: 4, title: 'Human Physiology', unit: 'Zoology', keyTopics: ['Cardiac cycle & ECG', 'Nephron counter-current mechanism', 'Synaptic impulse'], formulaOrFact: 'Cardiac Output = Stroke Volume × Heart Rate (≈ 5 L/min)' },
    ],
  },
  {
    id: 'c11-chem-pcb',
    name: 'Chemistry',
    classLevel: 'Class 11',
    stream: 'Science (PCB)',
    textbook: 'NCERT Chemistry Part I & II Class 11',
    overview: 'Physical, inorganic, and general organic chemistry essential for both PCM and PCB board exams.',
    chapters: [
      { id: 'c11-c1', number: 1, title: 'Structure of Atom & Bonding', unit: 'Inorganic & Physical', keyTopics: ['Quantum numbers', 'VSEPR geometry & MOT bond order'], formulaOrFact: 'Bond Order = ½(Nb - Na)' },
      { id: 'c11-c2', number: 2, title: 'Thermodynamics & Equilibrium', unit: 'Physical Chemistry', keyTopics: ['Gibbs free energy', 'Kp vs Kc & buffer pH'], formulaOrFact: 'ΔG = ΔH - TΔS;  Kp = Kc(RT)^Δng' },
      { id: 'c11-c3', number: 3, title: 'Organic Basics & Hydrocarbons', unit: 'Organic Chemistry', keyTopics: ['Resonance, hyperconjugation & inductive effect', 'Markovnikov addition'], formulaOrFact: 'Carbocation stability: 3° > 2° > 1° > CH3+' },
    ],
  },

  // Class 11 Commerce
  {
    id: 'c11-acc',
    name: 'Accountancy',
    classLevel: 'Class 11',
    stream: 'Commerce',
    textbook: 'T.S. Grewal Double Entry Book Keeping',
    overview: 'Practical foundation of financial accounting from source vouchers to adjusted final accounts.',
    chapters: [
      { id: 'c11-a1', number: 1, title: 'Accounting Equation & Journal', unit: 'Core Accounting', keyTopics: ['Golden rules of accounts', 'GST entries & posting to ledger'], formulaOrFact: 'Assets = Liabilities + Capital' },
      { id: 'c11-a2', number: 2, title: 'Bank Reconciliation & Depreciation', unit: 'Reconciliation', keyTopics: ['Cash book vs pass book differences', 'SLM vs WDV methods'], formulaOrFact: 'Annual Depreciation (SLM) = (Cost - Scrap) / Useful Life' },
      { id: 'c11-a3', number: 3, title: 'Financial Statements', unit: 'Reporting', keyTopics: ['Trading Account, P&L Account & Balance Sheet', 'Adjustment entries'], formulaOrFact: 'COGS = Opening Stock + Purchases + Direct Exp - Closing Stock' },
    ],
  },
  {
    id: 'c11-eco',
    name: 'Economics (Micro & Stats)',
    classLevel: 'Class 11',
    stream: 'Commerce',
    textbook: 'Sandeep Garg Microeconomics + NCERT Statistics',
    overview: 'Analytical demand/supply economics paired with statistical measures of central tendency and correlation.',
    chapters: [
      { id: 'c11-e1', number: 1, title: 'Consumer Equilibrium & Demand', unit: 'Microeconomics', keyTopics: ['Indifference curve budget line', 'Price elasticity of demand'], formulaOrFact: 'Ed = (%ΔQ) / (%ΔP) = (ΔQ/ΔP) × (P/Q)' },
      { id: 'c11-e2', number: 2, title: 'Cost, Revenue & Market Forms', unit: 'Microeconomics', keyTopics: ['MC = MR equilibrium', 'Perfect competition vs monopoly'], formulaOrFact: 'AC = TFC/Q + TVC/Q = AFC + AVC' },
      { id: 'c11-e3', number: 3, title: 'Correlation & Index Numbers', unit: 'Statistics', keyTopics: ['Karl Pearson’s r', 'Spearman rank correlation'], formulaOrFact: '-1 ≤ r ≤ +1' },
    ],
  },

  // Class 11 Humanities
  {
    id: 'c11-pol',
    name: 'Political Science',
    classLevel: 'Class 11',
    stream: 'Humanities',
    textbook: 'NCERT Indian Constitution at Work & Political Theory',
    overview: 'Understanding constitutional architecture, democratic rights, and core concepts of liberty, equality, and justice.',
    chapters: [
      { id: 'c11-po1', number: 1, title: 'Rights in the Indian Constitution', unit: 'Constitution', keyTopics: ['Articles 12–35', 'Writ jurisdiction (Art 32)'], formulaOrFact: 'Art 32: Right to Constitutional Remedies' },
      { id: 'c11-po2', number: 2, title: 'Legislature, Executive & Judiciary', unit: 'Governance', keyTopics: ['Lok Sabha vs Rajya Sabha powers', 'Basic Structure Doctrine'], formulaOrFact: 'Kesavananda Bharati (1973) established Basic Structure' },
      { id: 'c11-po3', number: 3, title: 'Federalism & Local Governments', unit: 'Decentralisation', keyTopics: ['Union, State & Concurrent lists', 'Panchayati Raj'], formulaOrFact: '73rd Amendment (1992): Rural Local Bodies' },
    ],
  },

  // Class 12 Science (PCM)
  {
    id: 'c12-physics',
    name: 'Physics',
    classLevel: 'Class 12',
    stream: 'Science (PCM)',
    textbook: 'NCERT Physics Part I & II + H.C. Verma Vol 2',
    overview: 'High-weightage board & JEE/NEET units in electrostatics, magnetism, optics, and modern physics.',
    chapters: [
      { id: 'c12-p1', number: 1, title: 'Electrostatics & Capacitance', unit: 'Electromagnetism', keyTopics: ['Coulomb’s law & electric dipole', 'Gauss’s law', 'Energy in capacitors'], formulaOrFact: 'Φ = ∮E·dA = q_in / ε0;  U = ½CV²' },
      { id: 'c12-p2', number: 2, title: 'Current Electricity & Magnetism', unit: 'Circuits', keyTopics: ['Kirchhoff’s laws & Wheatstone bridge', 'Biot-Savart & Ampere’s law'], formulaOrFact: 'I = n e A v_d;  F = q(v × B)' },
      { id: 'c12-p3', number: 3, title: 'EMI, AC & Optics', unit: 'Waves & Optics', keyTopics: ['Faraday’s law & LCR resonance', 'Lens maker formula & YDSE'], formulaOrFact: 'f_res = 1 / (2π√LC);  β = λD / d' },
      { id: 'c12-p4', number: 4, title: 'Dual Nature, Atoms & Semiconductors', unit: 'Modern Physics', keyTopics: ['Einstein’s photoelectric equation', 'Hydrogen spectrum', 'p-n junction rectifier'], formulaOrFact: 'K_max = hν - φ0;  E_n = -13.6/n² eV' },
    ],
  },
  {
    id: 'c12-maths',
    name: 'Mathematics',
    classLevel: 'Class 12',
    stream: 'Science (PCM)',
    textbook: 'NCERT Mathematics Part I & II Class 12',
    overview: 'Calculus-centric senior syllabus essential for engineering, economics, and actuarial entrances.',
    chapters: [
      { id: 'c12-m1', number: 1, title: 'Matrices & Determinants', unit: 'Linear Algebra', keyTopics: ['Matrix inverse via adjoint', 'Solving systems via Cramer / matrix method'], formulaOrFact: 'A⁻¹ = adj(A) / |A|,  |A| ≠ 0' },
      { id: 'c12-m2', number: 2, title: 'Differentiation & Applications', unit: 'Calculus', keyTopics: ['Chain & parametric differentiation', 'Maxima & minima optimisation'], formulaOrFact: 'd(sin⁻¹x)/dx = 1 / √(1 - x²)' },
      { id: 'c12-m3', number: 3, title: 'Integrals & Differential Equations', unit: 'Calculus', keyTopics: ['Integration by parts & partial fractions', 'Linear DE integrating factor'], formulaOrFact: 'IF = e^(∫P dx);  ∫u·dv = uv - ∫v·du' },
      { id: 'c12-m4', number: 4, title: 'Vectors, 3D Geometry & Probability', unit: 'Geometry & Stats', keyTopics: ['Shortest distance between skew lines', 'Bayes’ Theorem'], formulaOrFact: 'P(A|B) = [P(B|A)·P(A)] / P(B)' },
    ],
  },

  // Class 12 Science (PCB)
  {
    id: 'c12-bio',
    name: 'Biology',
    classLevel: 'Class 12',
    stream: 'Science (PCB)',
    textbook: 'NCERT Biology Class 12',
    overview: 'Core board & NEET syllabus: reproduction, genetics, molecular biology, biotechnology, and ecology.',
    chapters: [
      { id: 'c12-b1', number: 1, title: 'Reproduction & Embryology', unit: 'Reproduction', keyTopics: ['Double fertilisation in angiosperms', 'Gametogenesis & hormonal cycle'], formulaOrFact: 'Primary endosperm nucleus (PEN) is triploid (3n)' },
      { id: 'c12-b2', number: 2, title: 'Genetics & Molecular Inheritance', unit: 'Genetics', keyTopics: ['Hardy-Weinberg equilibrium', 'Transcription & Lac operon'], formulaOrFact: 'p² + 2pq + q² = 1 (Hardy-Weinberg)' },
      { id: 'c12-b3', number: 3, title: 'Biotechnology & Applications', unit: 'Biotech', keyTopics: ['Restriction enzymes & plasmids', 'PCR steps & Bt cotton'], formulaOrFact: 'PCR cycle: Denaturation → Annealing → Extension' },
      { id: 'c12-b4', number: 4, title: 'Ecology & Biodiversity', unit: 'Ecology', keyTopics: ['10% energy transfer law', 'Species-area relationship'], formulaOrFact: 'log S = log C + Z log A' },
    ],
  },

  // Class 12 Commerce
  {
    id: 'c12-acc',
    name: 'Accountancy',
    classLevel: 'Class 12',
    stream: 'Commerce',
    textbook: 'T.S. Grewal Partnership, Companies & Ratios',
    overview: 'Partnership restructuring, corporate equity/debt accounting, ratio interpretation, and cash flow statements.',
    chapters: [
      { id: 'c12-a1', number: 1, title: 'Partnership Accounts', unit: 'Partnership', keyTopics: ['Goodwill valuation', 'Admission, retirement & dissolution'], formulaOrFact: 'Sacrificing Ratio = Old Share - New Share' },
      { id: 'c12-a2', number: 2, title: 'Company Accounts — Shares & Debentures', unit: 'Corporate', keyTopics: ['Pro-rata allotment', 'Forfeiture & reissue entries'], formulaOrFact: 'Current Ratio = Current Assets / Current Liabilities' },
      { id: 'c12-a3', number: 3, title: 'Cash Flow Statement (AS-3)', unit: 'Analysis', keyTopics: ['Operating, Investing & Financing activities', 'Non-cash adjustments'], formulaOrFact: 'Ideal Quick Ratio = 1 : 1; Ideal Current Ratio = 2 : 1' },
    ],
  },
  {
    id: 'c12-eco',
    name: 'Macroeconomics & Indian Economy',
    classLevel: 'Class 12',
    stream: 'Commerce',
    textbook: 'Sandeep Garg Macroeconomics Class 12',
    overview: 'National income accounting, banking & credit creation, Keynesian multiplier, and post-1991 reforms.',
    chapters: [
      { id: 'c12-e1', number: 1, title: 'National Income Aggregates', unit: 'Macroeconomics', keyTopics: ['GDP, GNP, NNP_FC', 'Value-added, income & expenditure methods'], formulaOrFact: 'NNP_FC = GDP_MP - Dep + NFIA - NIT' },
      { id: 'c12-e2', number: 2, title: 'Income, Employment & Multiplier', unit: 'Macroeconomics', keyTopics: ['AD = AS equilibrium', 'Excess & deficient demand correction'], formulaOrFact: 'k = 1 / (1 - MPC) = 1 / MPS' },
      { id: 'c12-e3', number: 3, title: 'Budget & Balance of Payments', unit: 'Public Policy', keyTopics: ['Revenue vs capital budget', 'Fiscal & primary deficit'], formulaOrFact: 'Primary Deficit = Fiscal Deficit - Interest Payments' },
    ],
  },
  {
    id: 'c12-bst',
    name: 'Business Studies',
    classLevel: 'Class 12',
    stream: 'Commerce',
    textbook: 'Poonam Gandhi Business Studies Class 12',
    overview: 'Applied management functions, capital structure, SEBI functions, and marketing strategy.',
    chapters: [
      { id: 'c12-bs1', number: 1, title: 'Principles of Management', unit: 'Foundations', keyTopics: ['Fayol’s 14 principles', 'Taylor’s scientific management'], formulaOrFact: 'POSDC: Planning, Organising, Staffing, Directing, Controlling' },
      { id: 'c12-bs2', number: 2, title: 'Financial Management & Markets', unit: 'Finance', keyTopics: ['Trading on equity & debt/equity mix', 'SEBI regulatory functions'], formulaOrFact: 'ROI > Cost of Debt ⇒ Favourable Financial Leverage' },
      { id: 'c12-bs3', number: 3, title: 'Marketing & Consumer Protection', unit: 'Strategy', keyTopics: ['4Ps: Product, Price, Place, Promotion', 'CPA 2019 redressal tiers'], formulaOrFact: 'Three-tier redressal: District, State & National Commission' },
    ],
  },

  // Class 12 Humanities
  {
    id: 'c12-hist',
    name: 'History',
    classLevel: 'Class 12',
    stream: 'Humanities',
    textbook: 'NCERT Themes in Indian History I, II & III',
    overview: 'Analytical and source-based study of Harappan civilisation, medieval empires, 1857, and modern India.',
    chapters: [
      { id: 'c12-h1', number: 1, title: 'Harappa to Gupta Era', unit: 'Ancient India', keyTopics: ['Mohenjo-daro town planning', 'Ashokan inscriptions & Sangam texts'], formulaOrFact: 'Indus Script remains undeciphered; grid-pattern streets' },
      { id: 'c12-h2', number: 2, title: 'Bhakti-Sufi & Vijayanagara', unit: 'Medieval India', keyTopics: ['Nirguna vs Saguna Bhakti', 'Temple architecture at Hampi'], formulaOrFact: 'Vijayanagara founded in 1336 by Harihara & Bukka' },
      { id: 'c12-h3', number: 3, title: 'Nationalist Movement & Constitution', unit: 'Modern India', keyTopics: ['Non-Cooperation, Civil Disobedience, Quit India', 'Constituent Assembly debates'], formulaOrFact: 'Constitution adopted: 26 Nov 1949; enforced: 26 Jan 1950' },
    ],
  },
  {
    id: 'c12-pol',
    name: 'Political Science',
    classLevel: 'Class 12',
    stream: 'Humanities',
    textbook: 'NCERT Contemporary World Politics & Indian Politics',
    overview: 'International relations, UN reforms, post-independence Indian democracy, and regional aspirations.',
    chapters: [
      { id: 'c12-po1', number: 1, title: 'Contemporary World Order', unit: 'International Relations', keyTopics: ['End of bipolarity', 'EU, ASEAN & UN Security Council'], formulaOrFact: 'ASEAN founded in 1967 via the Bangkok Declaration' },
      { id: 'c12-po2', number: 2, title: 'Politics in India Since Independence', unit: 'Indian Polity', keyTopics: ['Reorganisation of states', 'Emergency (1975) & coalition era'], formulaOrFact: 'States Reorganisation Act passed in 1956 (linguistic basis)' },
    ],
  },
];
