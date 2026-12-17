export type Category = 'agents' | 'security' | 'ml'
export type Link = { label: string; href: string }
export type ProjectLink = Link & { kind: 'github' | 'image' | 'video' }
type ProjectId = 'research-companion' | 'graph-rag' | 'masterplay' | 'federated-ids' | 'rag-platform' | 'interview-coach' | 'homeobuddy' | 'stock-prediction' | 'security-guide'
export type Project = {
  id: ProjectId
  title: string
  category: Category
  tags: string[]
  description: string
  pipeline: string[]
  tone: 'blue' | 'lilac' | 'mint' | 'amber'
  problem: string
  outcome: string
  link: ProjectLink
}
export type StepKind = 'plan' | 'tool' | 'check'
export type Destination = 'work' | 'now' | 'complyninjaz' | 'bilingual-rag' | 'auris' | 'skills' | 'proof' | 'records' | 'events' | 'evidence' | 'experience' | 'contact' | ProjectId
export type Replay = {
  id: string
  question: string
  steps: { kind: StepKind; call: string; result: string; ms: number }[]
  answer: string
  destination: Destination
  linkLabel: string
}

const github = 'https://github.com/avii2'
const company = 'SecNinjaz Technologies LLP'
const institute = 'IIT (ISM) Dhanbad'
const university = 'Central University of Rajasthan'
const product = { name: 'ComplyNinjaz', href: 'https://www.complyninjaz.com/' }
const grc = 'Governance, Risk, and Compliance (GRC)'
const rlhf = 'Reinforcement Learning from Human Feedback (RLHF)'
const bilingualEvaluation = 'In a 500-query evaluation, the assistant correctly declined 90% of the questions marked for refusal.'
const repo = (name: string): ProjectLink => ({ kind: 'github', label: 'GitHub', href: `${github}/${name}` })
const projectImage = (label: string, file: string): ProjectLink => ({ kind: 'image', label, href: `/media/projects/${file}.webp` })
const legacyEvidence = (file: string) => '/media/evidence/' + encodeURIComponent(file.replace(/\.[^.]+$/u, '.webp'))
const certificate = (label: string, file: string): Link => ({ label, href: legacyEvidence(file) })

const projects: Project[] = [
  {
    id: 'graph-rag', title: 'Knowledge Graph RAG Engine', category: 'agents',
    tags: ['Graph RAG', 'LangChain'],
    problem: 'A question about one entity needs a precise lookup. A question about a recurring theme needs evidence from several documents.',
    description: 'I built a knowledge graph with LangChain and added separate retrieval paths for entities and themes.',
    pipeline: ['Docs', 'Entities', 'Graph', 'Vector', 'Answer'], tone: 'blue',
    outcome: 'Users can trace one entity’s relationships or explore a theme across the same collection.',
    link: repo('LangChain_Graph_RAG'),
  },
  {
    id: 'masterplay', title: 'MasterPlay', category: 'agents',
    tags: ['Research agent', 'ChromaDB'],
    problem: 'Game manuals go out of date when publishers release patches.',
    description: 'I built a Python research agent that keeps session context, checks ChromaDB results and calls Tavily when local evidence is weak.',
    pipeline: ['Query', 'Retrieve', 'Check', 'Report'], tone: 'lilac',
    outcome: 'In project tests, web fallback expanded query coverage by 55% and confidence scoring improved retrieval accuracy by 28%.',
    link: { kind: 'github', label: 'GitHub profile', href: github },
  },
  {
    id: 'federated-ids', title: 'Blockchain & Federated IDS', category: 'security',
    tags: ['Federated learning', 'Intrusion detection'],
    problem: 'Industrial clients hold different kinds of data and need to keep their raw records local.',
    description: 'I built a simulation with three independent training clusters. Each cluster uses fixed sub-clusters, and only the main heads write metadata to the ledger.',
    pipeline: ['Clients', 'Clusters', 'Ledger'], tone: 'mint',
    outcome: 'The simulation keeps raw data on each client and model weights out of the ledger. Each cluster trains independently.',
    link: repo('CFL-With-Hyperledger-Fabric-BlockChain'),
  },
  {
    id: 'rag-platform', title: 'RAG Chatbot Platform', category: 'agents',
    tags: ['FastAPI', 'Ollama'],
    problem: 'How can a team switch between local and hosted models without rebuilding its document pipeline?',
    description: 'I built a FastAPI service for document ingestion, embedding and vector search, then connected local and hosted inference.',
    pipeline: ['Upload', 'Embed', 'Retrieve', 'Respond'], tone: 'blue',
    outcome: 'The same document pipeline supports Ollama and API-based models.',
    link: repo('RAG-AND-FAST-API-BASED-ChatBOT'),
  },
  {
    id: 'research-companion', title: 'Research Companion', category: 'agents',
    tags: ['Streamlit', 'LangChain', 'OpenAI'],
    problem: 'A literature review needs comparable notes across papers, but the level of detail depends on who will read them.',
    description: 'I built a Streamlit app that extracts text from PDFs and plain text files. I separated the prompt template from the app so I could change how it summarizes papers without rewriting the interface.',
    pipeline: ['Paper', 'Extract', 'Prompt', 'Brief'], tone: 'blue',
    outcome: 'Readers can choose a short brief or a detailed explanation and tailor it to a technical or general audience.',
    link: repo('Research-Companion'),
  },
  {
    id: 'interview-coach', title: 'Interview Coaching Bot', category: 'agents',
    tags: ['Conversational AI', 'Coaching'],
    problem: 'Candidates need feedback that relates to the answer they just gave.',
    description: 'I built a conversational coach that gives feedback on each answer before moving to the next question.',
    pipeline: ['Prompt', 'Answer', 'Feedback'], tone: 'lilac',
    outcome: 'Candidates can review the question, their answer and the feedback together.',
    link: projectImage('Project illustration', 'interview-coach'),
  },
  {
    id: 'homeobuddy', title: 'HomeoBuddy', category: 'agents',
    tags: ['Llama 2', 'Chat with PDFs'],
    problem: 'Manual grading slowed down comparisons between versions of a document assistant.',
    description: 'I built a homeopathy information prototype with Llama 2 for chat and Mistral 7B for PDFs, then automated grading with GPT-3.5.',
    pipeline: ['Question', 'Retrieve', 'Respond'], tone: 'mint',
    outcome: 'Automating the assessments reduced grading time by 70% in project tests.',
    link: repo('Medical_Chatbot'),
  },
  {
    id: 'stock-prediction', title: 'Stock Price Prediction', category: 'ml',
    tags: ['Time series', 'LSTM'],
    problem: 'Six companies had different price histories. I wanted to compare forecasts over the same time horizon.',
    description: 'I trained a separate LSTM on each company’s closing prices using a common input window.',
    pipeline: ['Close prices', 'LSTM', 'Forecast'], tone: 'amber',
    outcome: 'Each model uses 150 closing prices to forecast the next 96 observations.',
    link: repo('stock-price-prediction'),
  },
  {
    id: 'security-guide', title: 'Personal Security Guide', category: 'security',
    tags: ['Security education', 'Web'],
    problem: 'General security advice can leave people unsure which account settings to change.',
    description: 'I organized common account risks into a practical web guide with a suggested action for each one.',
    pipeline: ['Risk', 'Guidance', 'Action'], tone: 'blue',
    outcome: 'Readers can start with a risk and go directly to the relevant account protection steps.',
    link: projectImage('Project illustration', 'personal-security-guide'),
  },
]

const replays: Replay[] = [
  {
    id: 'builds', question: 'What does Anil build?',
    steps: [
      { kind: 'plan', call: 'read_profile()', result: 'AI/ML engineer and product lead at SecNinjaz', ms: 210 },
      { kind: 'tool', call: 'find_projects()', result: 'ComplyNinjaz, bilingual RAG and AURIS', ms: 430 },
      { kind: 'check', call: 'verify_claims()', result: 'Matched to portfolio projects', ms: 180 },
    ],
    answer: 'Anil is the product lead for ComplyNinjaz, a multi-agent SaaS platform for enterprise GRC. His work also includes a private bilingual RAG assistant and AURIS, an acoustic ML proof of concept.',
    destination: 'work', linkLabel: 'Read the case studies',
  },
  {
    id: 'on-prem', question: 'Can he deploy LLMs on-prem?',
    steps: [
      { kind: 'plan', call: 'read_deployment_context()', result: 'Private infrastructure requirement identified', ms: 240 },
      { kind: 'tool', call: 'find_on_prem_work()', result: 'Sovereign AI proof of concept for Hindi and English', ms: 470 },
      { kind: 'check', call: 'verify_scope()', result: 'Refusal rate measured across a 500-query evaluation', ms: 150 },
    ],
    answer: `Yes. He deployed a bilingual assistant on private infrastructure. An Indic LLM answers questions using the organization’s own data. ${bilingualEvaluation}`,
    destination: 'bilingual-rag', linkLabel: 'See the deployment evaluation',
  },
  {
    id: 'rag', question: 'Show me his RAG work',
    steps: [
      { kind: 'plan', call: 'identify_retrieval_work()', result: 'Document retrieval and evaluation selected', ms: 190 },
      { kind: 'tool', call: 'read_project_index()', result: 'Graph RAG Engine and chatbot platform found', ms: 510 },
      { kind: 'check', call: 'verify_project_links()', result: 'Project links matched to portfolio', ms: 180 },
    ],
    answer: 'He deployed a bilingual assistant on private infrastructure. His Graph RAG engine separates entity lookups from thematic questions, and his FastAPI backend supports both local and hosted models.',
    destination: 'graph-rag', linkLabel: 'See the Graph RAG engine',
  },
  {
    id: 'ml', question: 'What ML work has he done?',
    steps: [
      { kind: 'plan', call: 'find_ml_work()', result: 'Acoustic classification and forecasting', ms: 170 },
      { kind: 'tool', call: 'read_case_study()', result: 'AURIS proof of concept', ms: 380 },
      { kind: 'check', call: 'read_evaluation()', result: 'F1 and latency measured on the prototype', ms: 220 },
    ],
    answer: 'Anil explored several drone industry applications and delivered AURIS, an acoustic ML proof of concept for counter-UAV systems. It achieved an F1 score of 0.85 with alert latency under 500 ms.',
    destination: 'auris', linkLabel: 'See the AURIS evaluation',
  },
  {
    id: 'fundamentals', question: 'How strong are his fundamentals?',
    steps: [
      { kind: 'plan', call: 'read_education()', result: 'M.Tech in Computer Science at IIT (ISM)', ms: 170 },
      { kind: 'tool', call: 'find_results()', result: 'GATE CS, SRMC and contest results found', ms: 380 },
      { kind: 'check', call: 'verify_evidence()', result: 'Academic and competition records matched', ms: 220 },
    ],
    answer: 'Anil earned a 7.92 CGPA in his M.Tech, scored in the 96th percentile in GATE CS, and ranked AIR 2 in SRMC 2025 Round 1.',
    destination: 'records', linkLabel: 'See education and results',
  },
]

export const content = {
  person: {
    name: 'Anil Kumar',
    role: 'AI/ML Engineer',
    company,
    location: 'Pune, India',
    phone: '+919289591406',
    phoneDisplay: '+91 92895 91406',
    product,
    email: 'anilkumar.iitism@gmail.com',
    portrait: '/media/anil-profile.webp',
    logo: '/media/shield-logo-180.png',
    icon: '/media/shield-logo-64.png',
    resume: '/Anil-Kumar-AI-ML-Engineer.pdf',
    alumni: ['Indian Institute of Technology (ISM) Dhanbad', university],
    specialties: ['Agentic AI', 'Retrieval-augmented generation', 'On-prem LLMs', 'Federated learning'],
    social: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/anilkbarupal/' },
      { label: 'GitHub', href: github },
      { label: 'X', href: 'https://x.com/crazyiitian_avi' },
    ],
  },
  seo: {
    url: 'https://avii2.github.io',
    title: 'Anil Kumar | Agentic AI & ML Engineer in Pune | ComplyNinjaz',
    description: 'Anil Kumar is an AI/ML engineer in Pune and product lead for ComplyNinjaz at SecNinjaz. Explore enterprise GRC, sovereign AI and applied machine learning.',
    image: '/media/og-anil.jpg',
    imageAlt: 'Anil Kumar, Agentic AI and ML Engineer, with a sculpted particle profile',
  },
  nav: [
    { label: 'Work', id: 'work' }, { label: 'Skills', id: 'skills' },
    { label: 'Experience', id: 'experience' }, { label: 'Certifications', id: 'proof' },
    { label: 'Records', id: 'records' }, { label: 'Events', id: 'events' },
    { label: 'Contact', id: 'contact' },
  ],
  hero: {
    availability: 'Open to opportunities',
    role: 'Agentic AI & ML Engineer',
    grc,
    summary: `At SecNinjaz, I’m the product lead for ${product.name}, a multi-agent SaaS platform for enterprise ${grc}. I deployed a bilingual RAG assistant on private infrastructure and built AURIS, an acoustic ML proof of concept for drone detection.`,
    primary: 'Explore work',
    secondary: 'Ask my agent',
  },
  console: {
    title: 'Ask about Anil', caption: 'Suggested questions replay examples. Your searches run locally.', idle: 'Idle', running: 'Running',
    done: 'Done in {seconds} s', error: 'Replay unavailable', traceLabel: 'Run trace', complete: 'Complete',
    answerLabel: 'Answer', kinds: { plan: 'Plan', tool: 'Tool', check: 'Check' }, replays,
  },
  now: {
    label: 'Enterprise AI and applied ML',
    heading: 'Product case studies',
    notes: [
      {
        id: 'complyninjaz', title: product.name, scope: 'Enterprise GRC · Multi-agent SaaS',
        problem: 'How can in-house GRC teams spend less time gathering evidence without losing control of approvals?',
        description: 'ComplyNinjaz agents organize evidence for review. The business owner decides what to approve.',
        outcome: 'ComplyNinjaz automates 60% of the ISO 9001 and DPDP tasks in scope.',
        exampleLabel: 'Explore a review', value: 0.6, figure: '60%', metric: 'of tasks automated', link: product,
        tags: ['LangGraph', 'RAG', 'Multi-agent systems', rlhf],
        keywords: 'governance risk compliance agents human review product lead GRC platform',
      },
      {
        id: 'bilingual-rag', title: 'Bilingual RAG', scope: 'Sovereign AI · On-premises PoC',
        problem: 'Teams want to ask questions in Hindi or English without sending private records to an external service.',
        description: 'An Indic language model runs on private infrastructure. The assistant retrieves passages from internal documents and cites them in its answers.',
        outcome: bilingualEvaluation,
        exampleLabel: 'Try a sample question', value: 0.9, figure: '90%', metric: 'correct refusal rate',
        tags: ['Indic LLM', 'Private data', 'Bilingual RAG'],
        keywords: 'Hindi English multilingual sovereign AI private LLM on-prem deployment inference retrieval evaluation',
      },
      {
        id: 'auris', title: 'AURIS', scope: 'Counter-UAV systems · Acoustic ML',
        problem: 'Can a system distinguish drones from background noise and issue an alert in under half a second?',
        description: 'AURIS classifies audio to detect drone sounds. The evaluation measured both detection quality and the delay before an alert.',
        outcome: 'The prototype achieved an F1 score of 0.85 with alert latency under 500 ms.',
        exampleLabel: 'Explore the metrics', value: 0.85, figure: '0.85', metric: 'F1 score',
        tags: ['Audio classification', 'F1 score', 'Latency'],
        keywords: 'machine learning acoustic audio signal processing ML classification latency F1 PoC drone counter UAV',
      },
    ],
  },
  work: {
    label: 'Research and independent projects',
    heading: 'Project index',
    filterLabel: 'Filter projects', projectCount: '{count} projects displayed',
    filters: [
      { id: 'all', label: 'All' }, { id: 'agents', label: 'Agents and RAG' },
      { id: 'security', label: 'Security' }, { id: 'ml', label: 'Machine learning' },
    ] as const,
    projects,
    moreHeading: 'Earlier web projects',
    more: [
      { title: 'Shared Wishlist App', description: 'I built a shared wishlist that collaborators can edit.', link: repo('shared_wishlist_app') },
      { title: 'Property Listing Site', description: 'I built the listing and browsing flows for a property marketplace.', link: repo('PropertyListingSite') },
      { title: 'HectoClash', description: 'I recorded a walkthrough of the application.', link: { kind: 'video', label: 'Watch demo', href: 'https://youtu.be/qNSalS1NX8c' } },
      { title: 'First portfolio', description: 'I designed and built my first personal site.', link: projectImage('View screenshot', 'first-portfolio') },
    ],
  },
  skills: {
    toolboxHeading: 'Technical skills',
    toolbox: [
      { title: 'Agents and orchestration', tools: ['Agentic AI', 'Multi-Agent Systems', 'Agent Orchestration', 'LangGraph', 'LangChain', 'Tool Calling', 'Function Calling', 'Agent Memory'] },
      { title: 'Language models', tools: ['NLP', 'Generative AI', 'Prompt Engineering', 'LLM Pipelines', 'Hugging Face Transformers', 'Sarvam-30B', 'Llama 2', 'Mistral 7B', 'GPT-3.5'] },
      { title: 'Retrieval and data', tools: ['RAG', 'Vector Databases', 'Hybrid Search', 'Reranking', 'BGE-M3', 'PostgreSQL', 'pgvector', 'FAISS', 'ChromaDB', 'Tavily'] },
      { title: 'Evaluation and reliability', tools: ['LLM Evaluation', 'Agent Observability', rlhf, 'Guardrails', 'Human-in-the-loop review'] },
      { title: 'Machine learning', tools: ['PyTorch', 'Federated learning', 'LSTM', 'MLP', 'FFT', 'MFCC'] },
      { title: 'Backend and infrastructure', tools: ['FastAPI', 'Docker', 'Git', 'Linux', 'Streamlit', 'Ollama', 'NVIDIA DGX Spark'] },
      { title: 'Languages', tools: ['Python', 'C++', 'SQL', 'C'] },
    ],
  },
  experience: {
    label: 'Career and research', heading: 'Experience',
    roles: [
      { title: 'AI/ML Engineer', date: 'Mar 2026–now', organization: company,
        description: 'I lead a four-person team building ComplyNinjaz alongside GRC specialists. I also developed and evaluated prototypes for bilingual document search and acoustic drone detection.' },
      { title: 'Postgraduate Researcher', date: 'Jul 2025–May 2026', organization: institute,
        description: 'I designed a federated intrusion detection simulation for industrial data. Three clusters train independently, raw data stays with each client and the ledger stores only metadata.' },
      { title: 'Teaching Assistant, Advanced Databases', date: 'Jul–Dec 2025', organization: institute,
        description: 'I prepared database exercises, guided more than 180 undergraduates through them and assessed their work.' },
      { title: 'Vice President, CSE Society', date: 'Feb 2025–Feb 2026', organization: institute,
        description: 'I coordinated seven events for more than 500 participants, including Yaadein, Udbhav and Agglomeration 2.0.' },
    ],
  },
  proof: {
    label: 'Featured credentials', heading: 'Certifications',
    recordsLabel: 'Education and results', recordsHeading: 'Records',
    panels: [
      {
        title: 'Education',
        items: [
          { label: 'M.Tech, Computer Science and Engineering', detail: `${institute} · Jul 2024–May 2026 · 7.92/10 CGPA` },
          { label: 'B.Tech, Computer Science and Engineering', detail: `${university} · Jul 2019–May 2023 · 7.1/10 CGPA` },
        ],
      },
      {
        title: 'Results',
        items: [
          { label: '96th percentile', detail: 'GATE CS 2024' },
          { label: 'AIR 2', detail: 'SRMC 2025 Round 1 · Qualified for the final round', href: legacyEvidence('srmc.png') },
          { label: '1st in my challenge track', detail: 'Agglomeration 1.0 · 5th of 77 overall', href: 'https://drive.google.com/file/d/1N_KRh0dVqIJvnMObOLaJ_PMGClC6JR7X/view?usp=sharing' },
          { label: 'Amazon ML Summer School 2025', detail: 'Selected among the top 3,000 applicants in India', href: legacyEvidence('ML Summer School .png') },
          { label: '92.23 percentile', detail: 'JEE Main 2019' },
          { label: 'Qualified', detail: 'GATE Data Science and Artificial Intelligence 2024' },
        ],
      },
      {
        title: 'Competitive programming',
        items: [
          { label: 'Global rank 747', detail: 'TCS CodeVita Season 12' },
          { label: 'Codeforces Specialist', href: 'https://codeforces.com/profile/mr_barupal' },
          { label: 'CodeChef 4★', href: 'https://www.codechef.com/users/mr_barupal' },
          { label: 'LeetCode Knight' },
          { label: 'IIT Delhi Winter School', detail: 'Formal verification and program synthesis', href: 'https://drive.google.com/file/d/1VJFI4CEfcR9zgH70lkMT6_D4o_pl0Pf6/view?usp=sharing' },
        ],
      },
    ] as { title: string; items: { label: string; detail?: string; href?: string }[] }[],
    certificateHeading: 'More certificates and records',
    featured: [
      { title: 'AI Engineer for Data Scientists Associate', issuer: 'DataCamp', kind: 'Certification', href: legacyEvidence('AI ENGINEER.png') },
      { title: 'CodeVita Season 12', issuer: 'TCS', kind: 'Global rank 747', href: legacyEvidence('changelog.png') },
      { title: 'Srinivasa Ramanujan Mathematics Competition', issuer: 'IIT Madras & IIT Bombay math clubs', kind: '2025 finalist', href: legacyEvidence('srmc.png') },
    ],
    certificates: [
      certificate('Vice President, CSE Society', 'certificate_vp.jpeg'),
      certificate('AI Engineer for Data Scientists Associate', 'AI ENGINEER.png'),
      certificate('TATA Crucible Campus Quiz', 'TATA Crucible Campus Quiz.jpg'),
      certificate('Meta Hacker Cup 2025', 'meta25.png'),
      certificate('Meta Hacker Cup 2024', 'meta24.png'),
      certificate('Adobe India Hackathon', 'Adobe India Hackathon.jpg'),
      certificate('TCS HackQuest Season 10 · Round 2 notice', 'TCSHackFest.png'),
      certificate('Code for Bharat Season 2', 'Code For Bharat Season 2 Hackathon.jpg'),
      certificate('TVS Credit EPIC 7', 'TVS_Credit_EPIC_7.jpg'),
      certificate('Generative AI', 'Generative Al.jpg'),
      certificate('C-DAC', 'cdac.png'),
      certificate('TCS CodeVita Season 12 · Rank certificate', 'changelog.png'),
      certificate('SRMC 2025 · Final round qualification', 'srmc.png'),
      certificate('CodeClash August', 'aug_CodeClash.jpg'),
      certificate('CodeClash, Lets Code Community', 'CodeClash_Lets_code_community.jpg'),
      certificate('Coding Engiverse', 'Coding_Engiversee..jpg'),
      certificate('AlgoQuiz', 'AlgoQuiz.jpg'),
      certificate('Amazon ML Summer School 2025 selection', 'ML Summer School .png'),
    ],
    eventsLabel: 'Hackathons and campus leadership', eventsHeading: 'Events',
    events: [
      { title: 'IIT Delhi Winter School', description: 'Selected for a program on formal verification, constraint solvers, and program synthesis.', image: legacyEvidence('winter-school-iit-delhi.png'), alt: 'Anil outside IIT Delhi during the winter school', href: 'https://drive.google.com/file/d/1VJFI4CEfcR9zgH70lkMT6_D4o_pl0Pf6/view?usp=sharing' },
      { title: 'Organizing CSE Society events', description: 'Coordinated Yaadein ’25, Udbhav ’25, and Agglomeration 2.0 for 500+ participants.', image: legacyEvidence('organiser-udbhav.jpg'), alt: 'Anil at the podium during Udbhav 2025', href: 'https://drive.google.com/file/d/1QrKnw44rWQxpaTAO9PsP35Da_SMeozK0/view?usp=sharing' },
      { title: 'Agglomeration 1.0 Hackathon', description: 'Won the problem statement track and placed 5th of 77 teams overall.', image: legacyEvidence('Hackathon1.png'), alt: 'Team at the Agglomeration 1.0 hackathon', href: 'https://drive.google.com/file/d/1N_KRh0dVqIJvnMObOLaJ_PMGClC6JR7X/view?usp=sharing' },
      { title: 'M.Tech CSE class representative', description: 'Represented 50+ students and coordinated meetings and faculty communications from July 2024 to June 2025.', image: legacyEvidence('class-representative-batch-26.jpg'), alt: 'M.Tech class representative recognition', href: legacyEvidence('class-representative-batch-26.jpg') },
      { title: 'CSE Society recognition', description: 'The society recognized my work as vice president organizing student events.', image: legacyEvidence('vp_awarded.jpeg'), alt: 'Anil receiving recognition from the CSE Society', href: 'https://drive.google.com/drive/folders/1R6vVRRwmQTkBNcxADIoQn5KivVkXhlut?usp=sharing' },
      {
        title: 'CDSCO–IndiaAI Health Innovation Acceleration Hackathon',
        description: 'I independently designed and submitted an AI solution to help CDSCO streamline regulatory reviews.',
        image: '/media/evidence/cdsco-indiaai.webp', alt: 'A blood sample and digital health icons from the IndiaAI hackathon banner',
        bannerDetail: true,
        href: 'https://indiaai.gov.in/article/cdsco-indiaai-health-innovation-acceleration-hackathon',
        linkLabel: 'View hackathon details',
      },
    ],
  },
  contact: {
    label: 'Contact', heading: 'Let’s talk.', introduction: 'I’m based in Pune and open to AI/ML roles. I’m especially interested in teams building agents, private language models and retrieval systems.',
    copy: 'Copy email', copied: 'Email copied', copyError: 'Couldn’t copy. Select the email address to copy it.',
  },
  ui: {
    home: 'Back to top', resume: 'Resume', skip: 'Skip to main content', navigation: 'Main navigation',
    themeDark: 'Use dark theme', themeLight: 'Use light theme', menuOpen: 'Open menu', menuClose: 'Close menu',
    pipeline: 'Pipeline', evidence: 'View evidence', agentSummary: 'Agent-readable summary',
  },
} as const

export const additionalCertificates = content.proof.certificates.filter(
  item => !content.proof.featured.some(feature => feature.href === item.href),
)
