import type { BookClassLevel, BookStream, StudyMaterial, StudyMaterialType } from '../types';

export const OFFICIAL_NCERT_TEXTBOOKS_URL = 'https://ncert.nic.in/textbook.php';
export const OFFICIAL_NCERT_EXEMPLAR_URL = 'https://ncert.nic.in/exemplar-problem.php';
export const OFFICIAL_CBSE_SQP_URL = 'https://cbseacademic.nic.in/sqp_class.html';

function makeEntry(
  id: string,
  title: string,
  classLevel: BookClassLevel,
  stream: BookStream,
  subject: string,
  description: string,
  materialType: StudyMaterialType = 'NCERT PDF',
  fileUrl: string = OFFICIAL_NCERT_TEXTBOOKS_URL,
  sourceLabel: string = 'Official NCERT',
): StudyMaterial {
  return {
    id,
    title,
    classLevel,
    stream,
    subject,
    materialType,
    fileUrl,
    sourceLabel,
    description,
    source: 'ncert',
  };
}

function makeMiddleClassBooks(cls: 'Class 6' | 'Class 7' | 'Class 8', num: 6 | 7 | 8): StudyMaterial[] {
  const historyPart = num === 7 ? 'Our Pasts II' : num === 8 ? 'Our Pasts III' : null;
  const geoPart = num === 7 ? 'Our Environment' : num === 8 ? 'Resources and Development' : null;
  const civicsPart = num === 7 ? 'Social and Political Life II' : num === 8 ? 'Social and Political Life III' : null;
  const engOld = num === 7 ? 'Honeycomb & An Alien Hand' : num === 8 ? 'Honeydew & It So Happened' : null;
  const hindiOld = num === 7 ? 'Vasant Bhag 2 & Mahabharat' : num === 8 ? 'Vasant Bhag 3 & Bharat Ki Khoj' : null;
  const sanskritOld = num === 7 ? 'Ruchira Bhag 2' : num === 8 ? 'Ruchira Bhag 3' : null;

  const list: StudyMaterial[] = [
    makeEntry(
      `ncert-${num}-maths`,
      `Ganita Prakash — Mathematics (${cls})`,
      cls,
      'Middle (6-8)',
      'Mathematics',
      `Latest NEP/NCF-aligned NCERT ${cls} Mathematics textbook PDF. Select Class ${num} → Mathematics → Ganita Prakash to download chapters or complete ZIP.`,
    ),
    makeEntry(
      `ncert-${num}-science`,
      `Curiosity — Science (${cls})`,
      cls,
      'Middle (6-8)',
      'Science',
      `Latest NEP/NCF-aligned NCERT ${cls} Science textbook PDF covering observation, experiments, and core concepts.`,
    ),
    makeEntry(
      `ncert-${num}-social`,
      `Exploring Society: India and Beyond (${cls})`,
      cls,
      'Middle (6-8)',
      'Social Science',
      `Integrated NEP/NCF-aligned NCERT ${cls} History, Geography, and Civics textbook PDF.`,
    ),
    makeEntry(
      `ncert-${num}-english`,
      `Poorvi — English (${cls})`,
      cls,
      'Middle (6-8)',
      'English',
      `Official NEP/NCF-aligned NCERT ${cls} English prose and poetry textbook PDF.`,
    ),
    makeEntry(
      `ncert-${num}-hindi`,
      `Malhar — Hindi (${cls})`,
      cls,
      'Middle (6-8)',
      'Hindi',
      `Official NEP/NCF-aligned NCERT ${cls} Hindi textbook PDF with stories and poetry.`,
    ),
    makeEntry(
      `ncert-${num}-sanskrit`,
      `Deepakam — Sanskrit (${cls})`,
      cls,
      'Middle (6-8)',
      'Sanskrit',
      `Official NEP/NCF-aligned NCERT ${cls} Sanskrit textbook PDF.`,
    ),
    makeEntry(
      `ncert-${num}-exemplar-maths`,
      `NCERT Exemplar Problems — Mathematics (${cls})`,
      cls,
      'Middle (6-8)',
      'Mathematics',
      `Official NCERT Exemplar higher-order practice problems and chapter PDFs for ${cls} Mathematics.`,
      'Question Paper',
      OFFICIAL_NCERT_EXEMPLAR_URL,
      'NCERT Exemplar',
    ),
    makeEntry(
      `ncert-${num}-exemplar-science`,
      `NCERT Exemplar Problems — Science (${cls})`,
      cls,
      'Middle (6-8)',
      'Science',
      `Official NCERT Exemplar practice problems and chapter PDFs for ${cls} Science.`,
      'Question Paper',
      OFFICIAL_NCERT_EXEMPLAR_URL,
      'NCERT Exemplar',
    ),
  ];

  // Classic rationalised editions widely referenced by schools alongside NEP updates
  if (historyPart && geoPart && civicsPart && engOld && hindiOld && sanskritOld) {
    list.push(
      makeEntry(
        `ncert-${num}-maths-classic`,
        `Mathematics (Rationalised Edition) — ${cls}`,
        cls,
        'Middle (6-8)',
        'Mathematics',
        `Standard rationalised NCERT ${cls} Mathematics PDF (English, Hindi & Urdu mediums).`,
      ),
      makeEntry(
        `ncert-${num}-science-classic`,
        `Science (Rationalised Edition) — ${cls}`,
        cls,
        'Middle (6-8)',
        'Science',
        `Standard rationalised NCERT ${cls} Science PDF (English, Hindi & Urdu mediums).`,
      ),
      makeEntry(
        `ncert-${num}-history`,
        `${historyPart} — History (${cls})`,
        cls,
        'Middle (6-8)',
        'History',
        `NCERT ${cls} History textbook PDF from the Social Science series.`,
      ),
      makeEntry(
        `ncert-${num}-geography`,
        `${geoPart} — Geography (${cls})`,
        cls,
        'Middle (6-8)',
        'Geography',
        `NCERT ${cls} Geography textbook PDF from the Social Science series.`,
      ),
      makeEntry(
        `ncert-${num}-civics`,
        `${civicsPart} — Civics (${cls})`,
        cls,
        'Middle (6-8)',
        'Political Science',
        `NCERT ${cls} Social & Political Life (Civics) textbook PDF.`,
      ),
      makeEntry(
        `ncert-${num}-english-classic`,
        `${engOld} — English (${cls})`,
        cls,
        'Middle (6-8)',
        'English',
        `Rationalised NCERT ${cls} English main and supplementary readers PDF.`,
      ),
      makeEntry(
        `ncert-${num}-hindi-classic`,
        `${hindiOld} — Hindi (${cls})`,
        cls,
        'Middle (6-8)',
        'Hindi',
        `Rationalised NCERT ${cls} Hindi main and supplementary readers PDF.`,
      ),
      makeEntry(
        `ncert-${num}-sanskrit-classic`,
        `${sanskritOld} — Sanskrit (${cls})`,
        cls,
        'Middle (6-8)',
        'Sanskrit',
        `Rationalised NCERT ${cls} Sanskrit reader PDF.`,
      ),
    );
  }

  return list;
}

export const NCERT_PDF_LIBRARY: StudyMaterial[] = [
  // Classes 6, 7 & 8 (Middle Stage — complete NEP + rationalised editions)
  ...makeMiddleClassBooks('Class 6', 6),
  ...makeMiddleClassBooks('Class 7', 7),
  ...makeMiddleClassBooks('Class 8', 8),

  // Class 9 (Secondary — every CBSE NCERT subject & language)
  makeEntry('ncert-9-maths', 'Mathematics — Class 9', 'Class 9', 'Secondary (9-10)', 'Mathematics', 'Official NCERT Class 9 Mathematics textbook PDF (Polynomials, Geometry, Circles, Mensuration, Statistics).'),
  makeEntry('ncert-9-science', 'Science — Class 9', 'Class 9', 'Secondary (9-10)', 'Science', 'Official NCERT Class 9 Science textbook PDF (Motion, Gravitation, Atoms & Molecules, Cells, Tissues).'),
  makeEntry('ncert-9-history', 'India and the Contemporary World I — History (Class 9)', 'Class 9', 'Secondary (9-10)', 'History', 'NCERT Class 9 History PDF covering the French Revolution, Russian Revolution, Nazism, and Forest Society.'),
  makeEntry('ncert-9-geo', 'Contemporary India I — Geography (Class 9)', 'Class 9', 'Secondary (9-10)', 'Geography', 'NCERT Class 9 Geography PDF covering Physical Features, Drainage, Climate, and Population of India.'),
  makeEntry('ncert-9-polity', 'Democratic Politics I — Political Science (Class 9)', 'Class 9', 'Secondary (9-10)', 'Political Science', 'NCERT Class 9 Civics PDF covering Democracy, Constitutional Design, Electoral Politics, and Rights.'),
  makeEntry('ncert-9-eco', 'Economics — Class 9', 'Class 9', 'Secondary (9-10)', 'Economics', 'NCERT Class 9 Economics PDF covering Palampur, People as Resource, Poverty, and Food Security.'),
  makeEntry('ncert-9-eng-beehive', 'Beehive — English Main Reader (Class 9)', 'Class 9', 'Secondary (9-10)', 'English', 'Official NCERT Class 9 English core prose and poetry textbook PDF.'),
  makeEntry('ncert-9-eng-moments', 'Moments — English Supplementary Reader (Class 9)', 'Class 9', 'Secondary (9-10)', 'English', 'Official NCERT Class 9 English supplementary stories textbook PDF.'),
  makeEntry('ncert-9-hindi-kshitij', 'Kshitij Bhag 1 — Hindi Course A (Class 9)', 'Class 9', 'Secondary (9-10)', 'Hindi', 'NCERT Class 9 Hindi Course A main reader PDF.'),
  makeEntry('ncert-9-hindi-kritika', 'Kritika Bhag 1 — Hindi Course A (Class 9)', 'Class 9', 'Secondary (9-10)', 'Hindi', 'NCERT Class 9 Hindi Course A supplementary reader PDF.'),
  makeEntry('ncert-9-hindi-sparsh', 'Sparsh Bhag 1 — Hindi Course B (Class 9)', 'Class 9', 'Secondary (9-10)', 'Hindi', 'NCERT Class 9 Hindi Course B main reader PDF.'),
  makeEntry('ncert-9-hindi-sanchayan', 'Sanchayan Bhag 1 — Hindi Course B (Class 9)', 'Class 9', 'Secondary (9-10)', 'Hindi', 'NCERT Class 9 Hindi Course B supplementary reader PDF.'),
  makeEntry('ncert-9-sanskrit-shemushi', 'Shemushi Pratham Bhaag — Sanskrit (Class 9)', 'Class 9', 'Secondary (9-10)', 'Sanskrit', 'Official NCERT Class 9 Sanskrit main textbook PDF.'),
  makeEntry('ncert-9-sanskrit-abhyaswaan', 'Abhyaswaan Bhav I — Sanskrit Workbook (Class 9)', 'Class 9', 'Secondary (9-10)', 'Sanskrit', 'Official NCERT Class 9 Sanskrit practice workbook PDF.'),
  makeEntry('ncert-9-sanskrit-vyakaran', 'Vyakaranavithi — Sanskrit Grammar (Classes 9 & 10)', 'Class 9', 'Secondary (9-10)', 'Sanskrit', 'Combined NCERT Sanskrit grammar textbook PDF for Classes 9 and 10.'),
  makeEntry('ncert-9-hpe', 'Health and Physical Education — Class 9', 'Class 9', 'Secondary (9-10)', 'Physical Education', 'Official NCERT Class 9 Health, Sports, Yoga & Physical Education textbook PDF.'),
  makeEntry('ncert-9-ict', 'Information and Communication Technology (ICT) — Class 9', 'Class 9', 'Secondary (9-10)', 'Computer Science', 'Official NCERT digital literacy, media tools, and cyber safety textbook PDF.'),
  makeEntry('ncert-9-ex-maths', 'NCERT Exemplar Problems — Mathematics (Class 9)', 'Class 9', 'Secondary (9-10)', 'Mathematics', 'Official NCERT Exemplar problem sets and MCQs for Class 9 Mathematics.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-9-ex-science', 'NCERT Exemplar Problems — Science (Class 9)', 'Class 9', 'Secondary (9-10)', 'Science', 'Official NCERT Exemplar problem sets and MCQs for Class 9 Science.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),

  // Class 10 (Secondary Board — every CBSE NCERT subject, language & Sample Papers)
  makeEntry('ncert-10-maths', 'Mathematics — Class 10', 'Class 10', 'Secondary (9-10)', 'Mathematics', 'Official NCERT Class 10 Board Mathematics PDF (Quadratic Eq., AP, Triangles, Trigonometry, Statistics, Probability).'),
  makeEntry('ncert-10-science', 'Science — Class 10', 'Class 10', 'Secondary (9-10)', 'Science', 'Official NCERT Class 10 Board Science PDF (Chemical Reactions, Carbon, Life Processes, Optics, Electricity).'),
  makeEntry('ncert-10-history', 'India and the Contemporary World II — History (Class 10)', 'Class 10', 'Secondary (9-10)', 'History', 'NCERT Class 10 History PDF (Nationalism in Europe & India, Global World, Industrialisation, Print Culture).'),
  makeEntry('ncert-10-geo', 'Contemporary India II — Geography (Class 10)', 'Class 10', 'Secondary (9-10)', 'Geography', 'NCERT Class 10 Geography PDF (Resources, Agriculture, Minerals, Manufacturing, Lifelines of Economy).'),
  makeEntry('ncert-10-polity', 'Democratic Politics II — Political Science (Class 10)', 'Class 10', 'Secondary (9-10)', 'Political Science', 'NCERT Class 10 Civics PDF (Power Sharing, Federalism, Political Parties, Outcomes of Democracy).'),
  makeEntry('ncert-10-eco', 'Understanding Economic Development — Economics (Class 10)', 'Class 10', 'Secondary (9-10)', 'Economics', 'NCERT Class 10 Economics PDF (Development, Sectors, Money & Credit, Globalisation, Consumer Rights).'),
  makeEntry('ncert-10-eng-firstflight', 'First Flight — English Main Reader (Class 10)', 'Class 10', 'Secondary (9-10)', 'English', 'Official NCERT Class 10 Board English prose and poetry textbook PDF.'),
  makeEntry('ncert-10-eng-footprints', 'Footprints Without Feet — English Supplementary (Class 10)', 'Class 10', 'Secondary (9-10)', 'English', 'Official NCERT Class 10 Board English supplementary reader PDF.'),
  makeEntry('ncert-10-hindi-kshitij', 'Kshitij Bhag 2 — Hindi Course A (Class 10)', 'Class 10', 'Secondary (9-10)', 'Hindi', 'NCERT Class 10 Hindi Course A main reader PDF.'),
  makeEntry('ncert-10-hindi-kritika', 'Kritika Bhag 2 — Hindi Course A (Class 10)', 'Class 10', 'Secondary (9-10)', 'Hindi', 'NCERT Class 10 Hindi Course A supplementary reader PDF.'),
  makeEntry('ncert-10-hindi-sparsh', 'Sparsh Bhag 2 — Hindi Course B (Class 10)', 'Class 10', 'Secondary (9-10)', 'Hindi', 'NCERT Class 10 Hindi Course B main reader PDF.'),
  makeEntry('ncert-10-hindi-sanchayan', 'Sanchayan Bhag 2 — Hindi Course B (Class 10)', 'Class 10', 'Secondary (9-10)', 'Hindi', 'NCERT Class 10 Hindi Course B supplementary reader PDF.'),
  makeEntry('ncert-10-sanskrit-shemushi', 'Shemushi Dwitiya Bhaag — Sanskrit (Class 10)', 'Class 10', 'Secondary (9-10)', 'Sanskrit', 'Official NCERT Class 10 Sanskrit main textbook PDF.'),
  makeEntry('ncert-10-sanskrit-abhyaswaan', 'Abhyaswaan Bhav II — Sanskrit Workbook (Class 10)', 'Class 10', 'Secondary (9-10)', 'Sanskrit', 'Official NCERT Class 10 Sanskrit practice workbook PDF.'),
  makeEntry('ncert-10-hpe', 'Health and Physical Education — Class 10', 'Class 10', 'Secondary (9-10)', 'Physical Education', 'Official NCERT Class 10 Health & Physical Education textbook PDF.'),
  makeEntry('ncert-10-ex-maths', 'NCERT Exemplar Problems — Mathematics (Class 10)', 'Class 10', 'Secondary (9-10)', 'Mathematics', 'Official NCERT Exemplar problem sets and Board-level MCQs for Class 10 Mathematics.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-10-ex-science', 'NCERT Exemplar Problems — Science (Class 10)', 'Class 10', 'Secondary (9-10)', 'Science', 'Official NCERT Exemplar problem sets and Board-level MCQs for Class 10 Science.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('cbse-10-sqp', 'CBSE Class 10 Sample Question Papers & Marking Schemes', 'Class 10', 'Secondary (9-10)', 'All Subjects', 'Official CBSE Academic archive of Class 10 Board Sample Question Papers and Marking Schemes across all subjects.', 'Sample Paper', OFFICIAL_CBSE_SQP_URL, 'Official CBSE'),

  // Class 11 Science (PCM & PCB)
  makeEntry('ncert-11-phy-1', 'Physics Part I — Class 11', 'Class 11', 'Science (PCM)', 'Physics', 'Units, Motion, Laws of Motion, Work-Energy, Rotational Motion, and Gravitation PDF.'),
  makeEntry('ncert-11-phy-2', 'Physics Part II — Class 11', 'Class 11', 'Science (PCM)', 'Physics', 'Mechanical Properties, Thermal Properties, Thermodynamics, Kinetic Theory, Oscillations & Waves PDF.'),
  makeEntry('ncert-11-chem-1', 'Chemistry Part I — Class 11', 'Class 11', 'Science (PCM)', 'Chemistry', 'Basic Concepts, Atomic Structure, Periodicity, Chemical Bonding, Thermodynamics & Equilibrium PDF.'),
  makeEntry('ncert-11-chem-2', 'Chemistry Part II — Class 11', 'Class 11', 'Science (PCM)', 'Chemistry', 'Redox Reactions, Organic Chemistry Principles & Techniques, and Hydrocarbons PDF.'),
  makeEntry('ncert-11-maths', 'Mathematics — Class 11', 'Class 11', 'Science (PCM)', 'Mathematics', 'Sets, Trigonometry, Complex Numbers, Permutations, Binomial, Straight Lines, Conics & Limits PDF.'),
  makeEntry('ncert-11-bio', 'Biology — Class 11', 'Class 11', 'Science (PCB)', 'Biology', 'Diversity, Structural Organisation, Cell Biology, Plant Physiology & Human Physiology PDF (NEET core).'),
  makeEntry('ncert-11-biotech', 'Biotechnology — Class 11', 'Class 11', 'Science (PCB)', 'Biotechnology', 'Official NCERT Class 11 Biotechnology elective textbook PDF.'),
  makeEntry('ncert-11-cs', 'Computer Science (Python & SQL) — Class 11', 'Class 11', 'Science (PCM)', 'Computer Science', 'Computer Systems, Boolean Logic, Python Programming, Flow Control, Lists, Tuples & Dictionaries PDF.'),
  makeEntry('ncert-11-ip', 'Informatics Practices — Class 11', 'Class 11', 'Science (PCM)', 'Informatics Practices', 'Official NCERT Class 11 Informatics Practices PDF covering Python, NumPy/Data basics & SQL.'),
  makeEntry('ncert-11-ex-maths', 'NCERT Exemplar — Mathematics (Class 11)', 'Class 11', 'Science (PCM)', 'Mathematics', 'Official NCERT Exemplar problems for Class 11 Maths & JEE foundation.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-11-ex-phy', 'NCERT Exemplar — Physics (Class 11)', 'Class 11', 'Science (PCM)', 'Physics', 'Official NCERT Exemplar conceptual problems for Class 11 Physics.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-11-ex-chem', 'NCERT Exemplar — Chemistry (Class 11)', 'Class 11', 'Science (PCM)', 'Chemistry', 'Official NCERT Exemplar problems for Class 11 Chemistry.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-11-ex-bio', 'NCERT Exemplar — Biology (Class 11)', 'Class 11', 'Science (PCB)', 'Biology', 'Official NCERT Exemplar NEET-aligned practice questions for Class 11 Biology.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),

  // Class 11 Commerce
  makeEntry('ncert-11-acc-1', 'Financial Accounting Part I — Class 11', 'Class 11', 'Commerce', 'Accountancy', 'Accounting Theory, Recording Transactions, Bank Reconciliation, Depreciation & Rectification PDF.'),
  makeEntry('ncert-11-acc-2', 'Financial Accounting Part II — Class 11', 'Class 11', 'Commerce', 'Accountancy', 'Financial Statements Part I & II and Accounts from Incomplete Records PDF.'),
  makeEntry('ncert-11-bst', 'Business Studies — Class 11', 'Class 11', 'Commerce', 'Business Studies', 'Nature of Business, Forms of Organisations, Private/Public Enterprises, Finance, MSMEs & Trade PDF.'),
  makeEntry('ncert-11-eco-stat', 'Statistics for Economics — Class 11', 'Class 11', 'Commerce', 'Economics', 'Collection, Organisation & Presentation of Data, Central Tendency, Dispersion, Correlation & Index Numbers PDF.'),
  makeEntry('ncert-11-eco-micro', 'Introductory Microeconomics — Class 11', 'Class 11', 'Commerce', 'Economics', 'Consumer Behaviour, Demand, Production & Costs, Theory of Firm & Market Equilibrium PDF.'),

  // Class 11 Humanities, Languages & Electives
  makeEntry('ncert-11-history', 'Themes in World History — Class 11', 'Class 11', 'Humanities', 'History', 'Mesopotamia, Roman Empire, Nomadic Empires, Three Orders, Changing Cultural Traditions & Modernisation PDF.'),
  makeEntry('ncert-11-pol-const', 'Indian Constitution at Work — Political Science (Class 11)', 'Class 11', 'Humanities', 'Political Science', 'Constitution, Rights, Election, Executive, Legislature, Judiciary, Federalism & Local Governments PDF.'),
  makeEntry('ncert-11-pol-theory', 'Political Theory — Political Science (Class 11)', 'Class 11', 'Humanities', 'Political Science', 'Freedom, Equality, Social Justice, Rights, Citizenship, Nationalism & Secularism PDF.'),
  makeEntry('ncert-11-geo-phys', 'Fundamentals of Physical Geography — Class 11', 'Class 11', 'Humanities', 'Geography', 'Origin of Earth, Landforms, Atmosphere, Climate, Water in Oceans & Life on Earth PDF.'),
  makeEntry('ncert-11-geo-india', 'India: Physical Environment — Geography (Class 11)', 'Class 11', 'Humanities', 'Geography', 'Physiography, Drainage, Climate, Natural Vegetation & Natural Hazards of India PDF.'),
  makeEntry('ncert-11-geo-prac', 'Practical Work in Geography Part I — Class 11', 'Class 11', 'Humanities', 'Geography', 'Maps, Projections, Topographical Sheets, Weather Instruments & Remote Sensing PDF.'),
  makeEntry('ncert-11-soc-1', 'Introducing Sociology — Class 11', 'Class 11', 'Humanities', 'Sociology', 'Sociology & Society, Social Terms, Institutions, Culture, Socialisation & Research Methods PDF.'),
  makeEntry('ncert-11-soc-2', 'Understanding Society — Class 11', 'Class 11', 'Humanities', 'Sociology', 'Social Structure, Social Change, Environment & Western/Indian Sociologists PDF.'),
  makeEntry('ncert-11-psy', 'Introduction to Psychology — Class 11', 'Class 11', 'Humanities', 'Psychology', 'Enquiry Methods, Human Development, Sensory Processes, Learning, Memory, Thinking & Emotion PDF.'),
  makeEntry('ncert-11-eng-hornbill', 'Hornbill — English Core (Class 11)', 'Class 11', 'Humanities', 'English', 'Prescribed NCERT Class 11 English Core prose and poetry textbook PDF (all streams).'),
  makeEntry('ncert-11-eng-snapshots', 'Snapshots — English Core Supplementary (Class 11)', 'Class 11', 'Humanities', 'English', 'Prescribed NCERT Class 11 English Core supplementary reader PDF (all streams).'),
  makeEntry('ncert-11-eng-woven', 'Woven Words — English Elective (Class 11)', 'Class 11', 'Humanities', 'English', 'Official NCERT Class 11 English Elective textbook PDF (stories, poems & essays).'),
  makeEntry('ncert-11-hindi-aroh', 'Aroh Bhag 1 — Hindi Core (Class 11)', 'Class 11', 'Humanities', 'Hindi', 'Official NCERT Class 11 Hindi Core main textbook PDF.'),
  makeEntry('ncert-11-hindi-vitan', 'Vitan Bhag 1 — Hindi Core (Class 11)', 'Class 11', 'Humanities', 'Hindi', 'Official NCERT Class 11 Hindi Core supplementary textbook PDF.'),
  makeEntry('ncert-11-hindi-antra', 'Antra Bhag 1 — Hindi Elective (Class 11)', 'Class 11', 'Humanities', 'Hindi', 'Official NCERT Class 11 Hindi Elective main textbook PDF.'),
  makeEntry('ncert-11-hindi-antral', 'Antral Bhag 1 — Hindi Elective (Class 11)', 'Class 11', 'Humanities', 'Hindi', 'Official NCERT Class 11 Hindi Elective supplementary textbook PDF.'),
  makeEntry('ncert-11-hindi-abhivyakti', 'Abhivyakti aur Madhyam — Hindi (Classes 11 & 12)', 'Class 11', 'Humanities', 'Hindi', 'Official NCERT Hindi media, journalism & creative writing textbook PDF for Classes 11 & 12.'),
  makeEntry('ncert-11-sanskrit-bhaswati', 'Bhaswati Prathamo Bhaag — Sanskrit Core (Class 11)', 'Class 11', 'Humanities', 'Sanskrit', 'Official NCERT Class 11 Sanskrit Core textbook PDF.'),
  makeEntry('ncert-11-sanskrit-shashwati', 'Shashwati Prathamo Bhaag — Sanskrit Elective (Class 11)', 'Class 11', 'Humanities', 'Sanskrit', 'Official NCERT Class 11 Sanskrit Elective textbook PDF.'),
  makeEntry('ncert-11-home-1', 'Human Ecology and Family Sciences Part I — Home Science (Class 11)', 'Class 11', 'Humanities', 'Home Science', 'Official NCERT Class 11 Home Science Part I textbook PDF.'),
  makeEntry('ncert-11-home-2', 'Human Ecology and Family Sciences Part II — Home Science (Class 11)', 'Class 11', 'Humanities', 'Home Science', 'Official NCERT Class 11 Home Science Part II textbook PDF.'),
  makeEntry('ncert-11-finearts-1', 'An Introduction to Indian Art Part I — Fine Arts (Class 11)', 'Class 11', 'Humanities', 'Fine Arts', 'Prehistoric Rock Paintings, Indus Valley, Mauryan, Ajanta, Temple Sculpture & Bronze Art PDF.'),
  makeEntry('ncert-11-finearts-crafts', 'Living Craft Traditions of India — Heritage Crafts (Class 11)', 'Class 11', 'Humanities', 'Fine Arts', 'Official NCERT Class 11 Heritage Crafts textbook PDF.'),
  makeEntry('ncert-11-graphic', 'The Story of Graphic Design — Class 11', 'Class 11', 'Humanities', 'Fine Arts', 'Official NCERT Class 11 Graphic Design textbook PDF.'),
  makeEntry('ncert-11-hpe', 'Health and Physical Education — Class 11', 'Class 11', 'Humanities', 'Physical Education', 'Official NCERT Class 11 Health & Physical Education textbook PDF (all streams).'),

  // Class 12 Science (PCM & PCB)
  makeEntry('ncert-12-phy-1', 'Physics Part I — Class 12', 'Class 12', 'Science (PCM)', 'Physics', 'Electrostatics, Current Electricity, Magnetism, Electromagnetic Induction, AC & EM Waves PDF.'),
  makeEntry('ncert-12-phy-2', 'Physics Part II — Class 12', 'Class 12', 'Science (PCM)', 'Physics', 'Ray Optics, Wave Optics, Dual Nature, Atoms, Nuclei & Semiconductor Electronics PDF.'),
  makeEntry('ncert-12-chem-1', 'Chemistry Part I — Class 12', 'Class 12', 'Science (PCM)', 'Chemistry', 'Solutions, Electrochemistry, Chemical Kinetics, d- & f-Block Elements & Coordination Compounds PDF.'),
  makeEntry('ncert-12-chem-2', 'Chemistry Part II — Class 12', 'Class 12', 'Science (PCM)', 'Chemistry', 'Haloalkanes, Alcohols/Phenols/Ethers, Aldehydes/Ketones, Amines & Biomolecules PDF.'),
  makeEntry('ncert-12-maths-1', 'Mathematics Part I — Class 12', 'Class 12', 'Science (PCM)', 'Mathematics', 'Relations & Functions, Inverse Trigonometry, Matrices, Determinants & Continuity/Differentiability PDF.'),
  makeEntry('ncert-12-maths-2', 'Mathematics Part II — Class 12', 'Class 12', 'Science (PCM)', 'Mathematics', 'Integrals, Differential Equations, Vector Algebra, 3D Geometry, Linear Programming & Probability PDF.'),
  makeEntry('ncert-12-bio', 'Biology — Class 12', 'Class 12', 'Science (PCB)', 'Biology', 'Reproduction, Genetics, Molecular Basis of Inheritance, Evolution, Biotechnology & Ecology PDF (NEET core).'),
  makeEntry('ncert-12-biotech', 'Biotechnology — Class 12', 'Class 12', 'Science (PCB)', 'Biotechnology', 'Official NCERT Class 12 Biotechnology elective textbook PDF.'),
  makeEntry('ncert-12-cs', 'Computer Science (Python & SQL) — Class 12', 'Class 12', 'Science (PCM)', 'Computer Science', 'Exception & File Handling, Stacks, Queues, Searching/Sorting, Networks & SQL Databases PDF.'),
  makeEntry('ncert-12-ip', 'Informatics Practices — Class 12', 'Class 12', 'Science (PCM)', 'Informatics Practices', 'Pandas DataFrames, Matplotlib Plotting, SQL Queries, Computer Networks & Societal Impacts PDF.'),
  makeEntry('ncert-12-ex-maths', 'NCERT Exemplar — Mathematics (Class 12)', 'Class 12', 'Science (PCM)', 'Mathematics', 'Official NCERT Exemplar problems for Class 12 Boards & JEE Main/Advanced.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-12-ex-phy', 'NCERT Exemplar — Physics (Class 12)', 'Class 12', 'Science (PCM)', 'Physics', 'Official NCERT Exemplar conceptual problems for Class 12 Physics.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-12-ex-chem', 'NCERT Exemplar — Chemistry (Class 12)', 'Class 12', 'Science (PCM)', 'Chemistry', 'Official NCERT Exemplar problems for Class 12 Chemistry.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),
  makeEntry('ncert-12-ex-bio', 'NCERT Exemplar — Biology (Class 12)', 'Class 12', 'Science (PCB)', 'Biology', 'Official NCERT Exemplar NEET-aligned practice questions for Class 12 Biology.', 'Question Paper', OFFICIAL_NCERT_EXEMPLAR_URL, 'NCERT Exemplar'),

  // Class 12 Commerce
  makeEntry('ncert-12-acc-1', 'Accountancy Part I — Class 12', 'Class 12', 'Commerce', 'Accountancy', 'Partnership Accounts: Fundamentals, Reconstitution, Admission, Retirement & Dissolution PDF.'),
  makeEntry('ncert-12-acc-2', 'Accountancy Part II — Class 12', 'Class 12', 'Commerce', 'Accountancy', 'Company Accounts: Share Capital, Debentures, Financial Statement Analysis, Ratios & Cash Flow PDF.'),
  makeEntry('ncert-12-bst-1', 'Business Studies Part I — Class 12', 'Class 12', 'Commerce', 'Business Studies', 'Principles & Functions of Management: Planning, Organising, Staffing, Directing & Controlling PDF.'),
  makeEntry('ncert-12-bst-2', 'Business Studies Part II — Class 12', 'Class 12', 'Commerce', 'Business Studies', 'Business Finance, Financial Markets, Marketing Management & Consumer Protection PDF.'),
  makeEntry('ncert-12-eco-macro', 'Introductory Macroeconomics — Class 12', 'Class 12', 'Commerce', 'Economics', 'National Income, Money & Banking, Income Determination, Government Budget & Balance of Payments PDF.'),
  makeEntry('ncert-12-eco-ied', 'Indian Economic Development — Class 12', 'Class 12', 'Commerce', 'Economics', 'Independence to 1991 Reforms, Poverty/Human Capital, Rural Dev., Employment & Comparative Dev. PDF.'),

  // Class 12 Humanities, Languages, Electives & Board Sample Papers
  makeEntry('ncert-12-hist-1', 'Themes in Indian History Part I — Class 12', 'Class 12', 'Humanities', 'History', 'Harappan Civilisation, Early States & Economies, Kinship/Caste/Class & Cultural Developments PDF.'),
  makeEntry('ncert-12-hist-2', 'Themes in Indian History Part II — Class 12', 'Class 12', 'Humanities', 'History', 'Travellers, Bhakti-Sufi Traditions, Vijayanagara Empire & Peasants/Zamindars/State PDF.'),
  makeEntry('ncert-12-hist-3', 'Themes in Indian History Part III — Class 12', 'Class 12', 'Humanities', 'History', 'Colonialism, 1857 Revolt, Mahatma Gandhi & National Movement, Partition & Framing the Constitution PDF.'),
  makeEntry('ncert-12-pol-world', 'Contemporary World Politics — Political Science (Class 12)', 'Class 12', 'Humanities', 'Political Science', 'End of Bipolarity, Contemporary Centres of Power, South Asia, UN, Security & Globalisation PDF.'),
  makeEntry('ncert-12-pol-india', 'Politics in India Since Independence — Class 12', 'Class 12', 'Humanities', 'Political Science', 'Nation Building, Planned Development, Emergency, Regional Aspirations & Coalition Politics PDF.'),
  makeEntry('ncert-12-geo-human', 'Fundamentals of Human Geography — Class 12', 'Class 12', 'Humanities', 'Geography', 'Population, Human Development, Primary/Secondary/Tertiary Activities & International Trade PDF.'),
  makeEntry('ncert-12-geo-india', 'India: People and Economy — Geography (Class 12)', 'Class 12', 'Humanities', 'Geography', 'Migration, Settlements, Land/Water Resources, Minerals, Planning, Transport & Trade PDF.'),
  makeEntry('ncert-12-geo-prac', 'Practical Work in Geography Part II — Class 12', 'Class 12', 'Humanities', 'Geography', 'Data Processing, Graphical Representation, Spatial IT & GIS Practical PDF.'),
  makeEntry('ncert-12-soc-1', 'Indian Society — Sociology (Class 12)', 'Class 12', 'Humanities', 'Sociology', 'Demographic Structure, Social Institutions, Inequality, Cultural Diversity & Research Projects PDF.'),
  makeEntry('ncert-12-soc-2', 'Social Change and Development in India — Sociology (Class 12)', 'Class 12', 'Humanities', 'Sociology', 'Structural & Cultural Change, Rural/Industrial Transformation, Mass Media & Social Movements PDF.'),
  makeEntry('ncert-12-psy', 'Psychology — Class 12', 'Class 12', 'Humanities', 'Psychology', 'Psychological Attributes, Self & Personality, Stress, Disorders, Therapy, Attitudes & Social Influence PDF.'),
  makeEntry('ncert-12-eng-flamingo', 'Flamingo — English Core (Class 12)', 'Class 12', 'Humanities', 'English', 'Prescribed NCERT Class 12 Board English Core prose and poetry textbook PDF (all streams).'),
  makeEntry('ncert-12-eng-vistas', 'Vistas — English Core Supplementary (Class 12)', 'Class 12', 'Humanities', 'English', 'Prescribed NCERT Class 12 Board English Core supplementary reader PDF (all streams).'),
  makeEntry('ncert-12-eng-kaleidoscope', 'Kaleidoscope — English Elective (Class 12)', 'Class 12', 'Humanities', 'English', 'Official NCERT Class 12 English Elective textbook PDF (Short Stories, Poems, Non-Fiction & Drama).'),
  makeEntry('ncert-12-hindi-aroh', 'Aroh Bhag 2 — Hindi Core (Class 12)', 'Class 12', 'Humanities', 'Hindi', 'Official NCERT Class 12 Hindi Core main textbook PDF.'),
  makeEntry('ncert-12-hindi-vitan', 'Vitan Bhag 2 — Hindi Core (Class 12)', 'Class 12', 'Humanities', 'Hindi', 'Official NCERT Class 12 Hindi Core supplementary textbook PDF.'),
  makeEntry('ncert-12-hindi-antra', 'Antra Bhag 2 — Hindi Elective (Class 12)', 'Class 12', 'Humanities', 'Hindi', 'Official NCERT Class 12 Hindi Elective main textbook PDF.'),
  makeEntry('ncert-12-hindi-antral', 'Antral Bhag 2 — Hindi Elective (Class 12)', 'Class 12', 'Humanities', 'Hindi', 'Official NCERT Class 12 Hindi Elective supplementary textbook PDF.'),
  makeEntry('ncert-12-sanskrit-bhaswati', 'Bhaswati Dvitiyo Bhaag — Sanskrit Core (Class 12)', 'Class 12', 'Humanities', 'Sanskrit', 'Official NCERT Class 12 Sanskrit Core textbook PDF.'),
  makeEntry('ncert-12-sanskrit-shashwati', 'Shashwati Dvitiyo Bhaag — Sanskrit Elective (Class 12)', 'Class 12', 'Humanities', 'Sanskrit', 'Official NCERT Class 12 Sanskrit Elective textbook PDF.'),
  makeEntry('ncert-12-home-1', 'Human Ecology and Family Sciences Part I — Home Science (Class 12)', 'Class 12', 'Humanities', 'Home Science', 'Official NCERT Class 12 Home Science Part I textbook PDF.'),
  makeEntry('ncert-12-home-2', 'Human Ecology and Family Sciences Part II — Home Science (Class 12)', 'Class 12', 'Humanities', 'Home Science', 'Official NCERT Class 12 Home Science Part II textbook PDF.'),
  makeEntry('ncert-12-finearts-2', 'An Introduction to Indian Art Part II — Fine Arts (Class 12)', 'Class 12', 'Humanities', 'Fine Arts', 'Rajasthani, Pahari, Mughal, Deccan, Bengal School & Modern Indian Art PDF.'),
  makeEntry('ncert-12-finearts-crafts', 'Craft Tradition of India — Heritage Crafts (Class 12)', 'Class 12', 'Humanities', 'Fine Arts', 'Official NCERT Class 12 Heritage Crafts textbook PDF.'),
  makeEntry('ncert-12-graphic', 'Towards a New Age of Graphic Design — Class 12', 'Class 12', 'Humanities', 'Fine Arts', 'Official NCERT Class 12 Graphic Design textbook PDF.'),
  makeEntry('ncert-12-hpe', 'Health and Physical Education — Class 12', 'Class 12', 'Humanities', 'Physical Education', 'Official NCERT Class 12 Health & Physical Education textbook PDF (all streams).'),
  makeEntry('cbse-12-sqp', 'CBSE Class 12 Sample Question Papers & Marking Schemes', 'Class 12', 'Science (PCM)', 'All Subjects', 'Official CBSE Academic archive of Class 12 Board Sample Question Papers and Marking Schemes across all streams.', 'Sample Paper', OFFICIAL_CBSE_SQP_URL, 'Official CBSE'),
];
