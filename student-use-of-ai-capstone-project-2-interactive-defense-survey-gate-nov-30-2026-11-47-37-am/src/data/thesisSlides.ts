import { AiToolOption, LikertQuestion, ThesisSlide } from '../types/thesis';

export const SURVEY_GATE_OFFICIAL_URL =
  'https://ragesband1.github.io/November-27-2026-Survey-Student-Use-AI-But-Admin-Only-/';

export const MAX_RESPONDENTS = 100;

export const THESIS_SLIDES: ThesisSlide[] = [
  {
    id: 'introduction',
    order: 1,
    title: 'Introduction',
    fileName: 'introduction.png',
    imageSrc: '/src/assets/images/slide_introduction_1796010175393.jpg',
    subtitle: 'Artificial Intelligence Integration in Contemporary Higher Education',
    keyTakeaway:
      'Generative and assistive AI systems have rapidly transitioned from experimental utilities into daily academic companions across research, writing, and software prototyping.',
    bulletPoints: [
      'Examines how college and senior high school students integrate AI platforms into daily study workflows, literature synthesis, and technical problem-solving.',
      'Investigates the shift from passive information retrieval to interactive co-authoring and scaffolded learning.',
      'Establishes baseline usage patterns across academic tracks while preserving human critical reasoning.',
    ],
    academicNotes:
      'Capstone Project 2 focuses on empirical measurement across 100 verified student respondents, ensuring transparent documentation of AI tool preferences and ethical boundaries.',
    metrics: [
      { label: 'Target Sample', value: '100 Respondents' },
      { label: 'Core Focus', value: 'Academic AI Adoption' },
      { label: 'Gate Sequence', value: 'Slide 1 of 5' },
    ],
  },
  {
    id: 'rationale',
    order: 2,
    title: 'Rationale',
    fileName: 'rationale.png',
    imageSrc: '/src/assets/images/slide_rationale_1796010175044.jpg',
    subtitle: 'Balancing Accelerated Productivity with Academic Integrity',
    keyTakeaway:
      'Without clear empirical data on student AI usage and ranking preferences, institutions risk enacting policies that either stifle innovation or fail to curb over-reliance.',
    bulletPoints: [
      'Addresses the growing gap between rapid student AI adoption and lagging institutional academic integrity guidelines.',
      'Evaluates both constructive learning gains (speed, clarity, debugging) and cognitive risks (over-dependency, hallucination trust).',
      'Provides evidence-based grounding so faculty and administrators can design calibrated AI literacy frameworks.',
    ],
    academicNotes:
      'The rationale bridges real-world student practices with measurable integrity indicators, prioritizing honest, non-manipulated survey participation.',
    metrics: [
      { label: 'Primary Tension', value: 'Speed vs. Integrity' },
      { label: 'Policy Gap', value: 'Ethical AI Literacy' },
      { label: 'Gate Sequence', value: 'Slide 2 of 5' },
    ],
  },
  {
    id: 'objectives',
    order: 3,
    title: 'Objectives',
    fileName: 'objectives.png',
    imageSrc: '/src/assets/images/slide_objectives_1796010175297.jpg',
    subtitle: 'Research Questions, Analytical Targets, and Scope',
    keyTakeaway:
      'Quantify demographic usage patterns, identify the top five preferred AI tools (Section 2.5), and rank frequency hierarchy from most to least utilized (Section 2.6).',
    bulletPoints: [
      'Determine respondent demographic profiles including age, academic program, daily AI exposure, and primary hardware access.',
      'Measure perceived usefulness, ease of use, verification habits, and critical thinking impact using a structured 5-point Likert scale (Sections 2.1–2.4).',
      'Map selected AI tools (2.5) directly into an invariant frequency ranking from Rank 1 (Most Used) to Rank 5 (Least Used) in Section 2.6.',
    ],
    academicNotes:
      'Strict sequential slide completion ensures every respondent understands the scope and ethical intent of the study before accessing the survey gate.',
    metrics: [
      { label: 'Likert Domains', value: 'Sections 2.1 – 2.4' },
      { label: 'Preference Lock', value: '2.5 → 2.6 Ranking' },
      { label: 'Gate Sequence', value: 'Slide 3 of 5' },
    ],
  },
  {
    id: 'theoretical-framework',
    order: 4,
    title: 'Theoretical Framework',
    fileName: 'theoretical framework.png',
    imageSrc: '/src/assets/images/slide_theoretical_framework_1796010175337.jpg',
    subtitle: 'Technology Acceptance Model (TAM) & Constructivist Learning Theory',
    keyTakeaway:
      'Student AI adoption is governed jointly by Perceived Usefulness and Ease of Use (Davis, 1989) alongside active cognitive scaffolding (Vygotsky & Piaget).',
    bulletPoints: [
      'Technology Acceptance Model (TAM): Explains how perceived productivity gains and intuitive interfaces drive behavioral intention to adopt AI.',
      'Constructivist Learning Theory: Evaluates whether AI acts as a cognitive scaffold that strengthens reflection or bypasses active knowledge construction.',
      'Integrates ethical self-regulation as a moderating variable between behavioral intention and actual academic use.',
    ],
    academicNotes:
      'Combining TAM with Constructivism prevents one-dimensional measurement, capturing both technical adoption and educational depth.',
    metrics: [
      { label: 'Core Theory 1', value: 'Davis TAM (1989)' },
      { label: 'Core Theory 2', value: 'Constructivism' },
      { label: 'Gate Sequence', value: 'Slide 4 of 5' },
    ],
  },
  {
    id: 'conceptual-framework',
    order: 5,
    title: 'Conceptual Framework',
    fileName: 'conceptual framework.png',
    imageSrc: '/src/assets/images/slide_conceptual_framework_1796010174993.jpg',
    subtitle: 'Input – Process – Output (IPO) Research Paradigm',
    keyTakeaway:
      'Synthesizes student profiles and AI tool selections (Input), gated verification and statistical ranking (Process), and actionable academic policy archives (Output).',
    bulletPoints: [
      'INPUT: Student demographics, daily AI exposure, Likert perception metrics (2.1–2.4), and 5 chosen AI preferences (2.5).',
      'PROCESS: Sequential anti-skip orientation, AI Detective name verification, invariant 2.5→2.6 preference ranking, and final answer locking.',
      'OUTPUT: Verified offline-archived respondent datasets (.xlsx, .docx, .html) supporting evidence-based institutional AI guidelines.',
    ],
    academicNotes:
      'Viewing this final slide unlocks the protected Survey Gate directly below on the main page for verified respondents.',
    metrics: [
      { label: 'Paradigm', value: 'IPO Architecture' },
      { label: 'Archive Formats', value: 'XLSX · DOCX · HTML' },
      { label: 'Gate Sequence', value: 'Slide 5 of 5' },
    ],
  },
];

export const AI_TOOLS_LIST: AiToolOption[] = [
  { id: 'chatgpt', name: 'ChatGPT (OpenAI)', category: 'Conversational LLM' },
  { id: 'gemini', name: 'Google Gemini', category: 'Multimodal Assistant' },
  { id: 'copilot', name: 'Microsoft Copilot', category: 'Productivity AI' },
  { id: 'claude', name: 'Anthropic Claude', category: 'Reasoning & Writing' },
  { id: 'perplexity', name: 'Perplexity AI', category: 'Cited Research Search' },
  { id: 'grammarly', name: 'Grammarly AI', category: 'Grammar & Tone Editor' },
  { id: 'quillbot', name: 'QuillBot', category: 'Paraphrasing & Citation' },
  { id: 'github_copilot', name: 'GitHub Copilot', category: 'Code Generation' },
  { id: 'canva_ai', name: 'Canva Magic Studio', category: 'Presentation & Design' },
  { id: 'notion_ai', name: 'Notion AI', category: 'Notes & Summarization' },
];

export const LIKERT_QUESTIONS: LikertQuestion[] = [
  // 2.1 Frequency & Academic Integration
  {
    id: 'q21_1',
    section: '2.1',
    sectionTitle: '2.1 Frequency & Academic Integration',
    prompt: 'I regularly use AI tools to brainstorm outlines and structure academic papers or capstone proposals.',
  },
  {
    id: 'q21_2',
    section: '2.1',
    sectionTitle: '2.1 Frequency & Academic Integration',
    prompt: 'I rely on AI assistants to explain difficult concepts, formulas, or programming logic outside class hours.',
  },
  {
    id: 'q21_3',
    section: '2.1',
    sectionTitle: '2.1 Frequency & Academic Integration',
    prompt: 'AI tools help me summarize lengthy journal articles and organize review of related literature faster.',
  },
  {
    id: 'q21_4',
    section: '2.1',
    sectionTitle: '2.1 Frequency & Academic Integration',
    prompt: 'I use AI tools at least several times per week for coursework preparation or technical debugging.',
  },
  // 2.2 Perceived Usefulness & Ease of Use (TAM)
  {
    id: 'q22_1',
    section: '2.2',
    sectionTitle: '2.2 Perceived Usefulness & Ease of Use',
    prompt: 'Using AI platforms noticeably improves my academic turnaround time and task efficiency.',
  },
  {
    id: 'q22_2',
    section: '2.2',
    sectionTitle: '2.2 Perceived Usefulness & Ease of Use',
    prompt: 'Modern AI interfaces are intuitive and require minimal technical training to prompt effectively.',
  },
  {
    id: 'q22_3',
    section: '2.2',
    sectionTitle: '2.2 Perceived Usefulness & Ease of Use',
    prompt: 'AI feedback helps me polish grammar, clarity, and technical formatting in my written outputs.',
  },
  {
    id: 'q22_4',
    section: '2.2',
    sectionTitle: '2.2 Perceived Usefulness & Ease of Use',
    prompt: 'Access to AI tools makes complex research and coding tasks feel more manageable.',
  },
  // 2.3 Critical Thinking & Dependency Risks
  {
    id: 'q23_1',
    section: '2.3',
    sectionTitle: '2.3 Critical Thinking & Dependency Risks',
    prompt: 'I double-check AI-generated claims, citations, and statistics against primary academic sources.',
  },
  {
    id: 'q23_2',
    section: '2.3',
    sectionTitle: '2.3 Critical Thinking & Dependency Risks',
    prompt: 'Excessive reliance on AI can reduce my independent problem-solving persistence when tools are unavailable.',
  },
  {
    id: 'q23_3',
    section: '2.3',
    sectionTitle: '2.3 Critical Thinking & Dependency Risks',
    prompt: 'I actively rewrite and synthesize AI suggestions in my own words rather than copying outputs verbatim.',
  },
  {
    id: 'q23_4',
    section: '2.3',
    sectionTitle: '2.3 Critical Thinking & Dependency Risks',
    prompt: 'I have encountered inaccurate, fabricated, or outdated information ("hallucinations") from AI tools.',
  },
  // 2.4 Ethical Awareness & Institutional Readiness
  {
    id: 'q24_1',
    section: '2.4',
    sectionTitle: '2.4 Ethical Awareness & Institutional Readiness',
    prompt: 'I understand my institution’s guidelines on disclosing AI assistance in graded submissions.',
  },
  {
    id: 'q24_2',
    section: '2.4',
    sectionTitle: '2.4 Ethical Awareness & Institutional Readiness',
    prompt: 'Submitting unedited AI-generated work as entirely one’s own compromises academic honesty.',
  },
  {
    id: 'q24_3',
    section: '2.4',
    sectionTitle: '2.4 Ethical Awareness & Institutional Readiness',
    prompt: 'Universities should provide structured workshops on ethical prompting and AI source verification.',
  },
  {
    id: 'q24_4',
    section: '2.4',
    sectionTitle: '2.4 Ethical Awareness & Institutional Readiness',
    prompt: 'Transparent AI citation standards are fairer and more effective than blanket bans on AI tools.',
  },
];

export const LIKERT_LABELS: { value: number; short: string; label: string }[] = [
  { value: 1, short: '1', label: 'Strongly Disagree' },
  { value: 2, short: '2', label: 'Disagree' },
  { value: 3, short: '3', label: 'Neutral' },
  { value: 4, short: '4', label: 'Agree' },
  { value: 5, short: '5', label: 'Strongly Agree' },
];
