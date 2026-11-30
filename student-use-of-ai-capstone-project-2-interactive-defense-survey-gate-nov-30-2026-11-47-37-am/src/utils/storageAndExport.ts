import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import { AI_TOOLS_LIST, LIKERT_QUESTIONS, MAX_RESPONDENTS } from '../data/thesisSlides';
import { ExportFormat, HistoryRecord, SurveyResponse } from '../types/thesis';

export const ADMIN_PASSWORD = 'codegeas';
const DRAFT_KEY = 'thesis_capstone2_survey_draft_v1';
const HISTORY_KEY = 'thesis_capstone2_history_archive_v1';
const SLIDES_KEY = 'thesis_capstone2_completed_slides_v1';

const IDB_NAME = 'ThesisCapstoneOfflineDB';
const IDB_STORE = 'archiveRecords';

function openOfflineDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export async function syncHistoryToIndexedDb(records: HistoryRecord[]): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.clear();
    records.forEach((rec) => {
      store.put(rec);
    });
  } catch {
    // Fallback remains intact in localStorage
  }
}

export async function loadHistoryArchive(): Promise<HistoryRecord[]> {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HistoryRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Try IndexedDB fallback
  }

  const db = await openOfflineDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const res = (req.result as HistoryRecord[]) || [];
        localStorage.setItem(HISTORY_KEY, JSON.stringify(res));
        resolve(res);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export function saveHistoryArchive(records: HistoryRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
  void syncHistoryToIndexedDb(records);
}

export function getUniqueRespondentCount(records: HistoryRecord[]): number {
  const uniqueIds = new Set<string>();
  records.forEach((r) => {
    if (r.responseSnapshot?.id) {
      uniqueIds.add(r.responseSnapshot.id);
    }
  });
  return uniqueIds.size;
}

export function isRespondentCapReached(records: HistoryRecord[]): boolean {
  return getUniqueRespondentCount(records) >= MAX_RESPONDENTS;
}

export function loadDraftResponse(): SurveyResponse | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SurveyResponse;
  } catch {
    return null;
  }
}

export function saveDraftResponse(draft: SurveyResponse): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearDraftResponse(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function loadCompletedSlides(): string[] {
  try {
    const raw = localStorage.getItem(SLIDES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedSlides(slideIds: string[]): void {
  try {
    localStorage.setItem(SLIDES_KEY, JSON.stringify(slideIds));
  } catch {
    // Ignore
  }
}

export function createEmptyDraft(nextNumber: number): SurveyResponse {
  const now = new Date().toISOString();
  return {
    id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    respondentNumber: nextNumber,
    fullName: '',
    detectedGender: 'male',
    detectionReason: 'Awaiting respondent name input',
    confirmedGender: 'male',
    age: '',
    programAndYear: '',
    dailyAiHours: '',
    primaryDevice: '',
    likertAnswers: {},
    selectedAiTools25: [],
    rankedAiTools26: {},
    ethicsVerificationHabit: '',
    institutionalPolicySupport: '',
    openRecommendation: '',
    confirmedLocked: false,
    submittedAt: '',
    updatedAt: now,
  };
}

export function createHistoryEntry(
  response: SurveyResponse,
  format: ExportFormat,
  fileName: string
): HistoryRecord {
  return {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    respondentNumber: response.respondentNumber,
    respondentName: response.fullName || `Respondent #${response.respondentNumber}`,
    gender: response.confirmedGender,
    format,
    fileName,
    timestamp: new Date().toISOString(),
    responseSnapshot: JSON.parse(JSON.stringify(response)) as SurveyResponse,
  };
}

function getToolName(id: string): string {
  return AI_TOOLS_LIST.find((t) => t.id === id)?.name || id;
}

function safeFileNameBase(response: SurveyResponse): string {
  const cleanName = (response.fullName || 'Respondent')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `Capstone2_AI_Survey_R${String(response.respondentNumber).padStart(3, '0')}_${cleanName}`;
}

export function exportToExcel(response: SurveyResponse): string {
  const wb = XLSX.utils.book_new();

  const profileRows = [
    { Field: 'Respondent Number', Value: `#${response.respondentNumber} / ${MAX_RESPONDENTS}` },
    { Field: 'Full Name', Value: response.fullName },
    { Field: 'AI Detective Gender', Value: response.detectedGender.toUpperCase() },
    { Field: 'Confirmed Gender', Value: response.confirmedGender.toUpperCase() },
    { Field: 'Age', Value: response.age },
    { Field: 'Program & Year Level', Value: response.programAndYear },
    { Field: 'Daily AI Usage', Value: response.dailyAiHours },
    { Field: 'Primary Device', Value: response.primaryDevice },
    { Field: 'Verification Habit', Value: response.ethicsVerificationHabit },
    { Field: 'Institutional Policy View', Value: response.institutionalPolicySupport },
    { Field: 'Open Recommendation', Value: response.openRecommendation || 'None' },
    { Field: 'Final Answer Locked', Value: response.confirmedLocked ? 'YES (Final)' : 'DRAFT' },
    { Field: 'Submitted Timestamp', Value: response.submittedAt || response.updatedAt },
  ];
  const wsProfile = XLSX.utils.json_to_sheet(profileRows);
  XLSX.utils.book_append_sheet(wb, wsProfile, 'Respondent Profile');

  const likertRows = LIKERT_QUESTIONS.map((q) => ({
    Section: q.section,
    Domain: q.sectionTitle,
    Statement: q.prompt,
    Rating_1_to_5: response.likertAnswers[q.id] ?? '',
  }));
  const wsLikert = XLSX.utils.json_to_sheet(likertRows);
  XLSX.utils.book_append_sheet(wb, wsLikert, 'Sections 2.1-2.4');

  const rankingRows = response.selectedAiTools25
    .map((toolId) => ({
      Tool_ID: toolId,
      Selected_In_2_5: getToolName(toolId),
      Rank_In_2_6_1Most_5Least: response.rankedAiTools26[toolId] ?? '',
    }))
    .sort((a, b) => Number(a.Rank_In_2_6_1Most_5Least) - Number(b.Rank_In_2_6_1Most_5Least));

  const wsRanking = XLSX.utils.json_to_sheet(rankingRows);
  XLSX.utils.book_append_sheet(wb, wsRanking, 'Sections 2.5 & 2.6');

  const fileName = `${safeFileNameBase(response)}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function docxParagraph(text: string, bold = false): string {
  const runPr = bold ? '<w:rPr><w:b/></w:rPr>' : '';
  return `<w:p><w:r>${runPr}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

export async function exportToDocx(response: SurveyResponse): Promise<string> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  zip.folder('_rels')?.file(
    '.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  const sorted26 = [...response.selectedAiTools25].sort(
    (a, b) => (response.rankedAiTools26[a] || 99) - (response.rankedAiTools26[b] || 99)
  );

  const paragraphs: string[] = [
    docxParagraph('THESIS CAPSTONE PROJECT 2 — STUDENT USE OF AI SURVEY ANSWER SHEET', true),
    docxParagraph(`Respondent #${response.respondentNumber} of ${MAX_RESPONDENTS} | Submitted: ${response.submittedAt || response.updatedAt}`),
    docxParagraph(''),
    docxParagraph('SECTION 1: RESPONDENT PROFILE & AI DETECTIVE VERIFICATION', true),
    docxParagraph(`Full Name: ${response.fullName}`),
    docxParagraph(`AI Detective Gender: ${response.detectedGender.toUpperCase()} (${response.detectionReason})`),
    docxParagraph(`Confirmed Gender: ${response.confirmedGender.toUpperCase()}`),
    docxParagraph(`Age: ${response.age} | Program & Year: ${response.programAndYear}`),
    docxParagraph(`Daily AI Usage: ${response.dailyAiHours} | Primary Device: ${response.primaryDevice}`),
    docxParagraph(''),
    docxParagraph('SECTIONS 2.1 – 2.4: ACADEMIC AI INTEGRATION & PERCEPTION RATINGS (1–5)', true),
    ...LIKERT_QUESTIONS.map((q) =>
      docxParagraph(`[${q.section}] Rating: ${response.likertAnswers[q.id] ?? '-'} / 5 — ${q.prompt}`)
    ),
    docxParagraph(''),
    docxParagraph('SECTIONS 2.5 & 2.6: SELECTED AI PREFERENCES (LOCKED) & RANKING (1=MOST, 5=LEAST)', true),
    ...sorted26.map((toolId) =>
      docxParagraph(`Rank ${response.rankedAiTools26[toolId] ?? '-'}: ${getToolName(toolId)} (Selected in 2.5)`)
    ),
    docxParagraph(''),
    docxParagraph('SECTION 3: ETHICAL GUIDELINES & RECOMMENDATIONS', true),
    docxParagraph(`Verification Habit: ${response.ethicsVerificationHabit}`),
    docxParagraph(`Institutional Policy View: ${response.institutionalPolicySupport}`),
    docxParagraph(`Open Recommendation: ${response.openRecommendation || 'None provided'}`),
  ];

  zip.folder('word')?.file(
    'document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphs.join('\n    ')}
    <w:sectPr/>
  </w:body>
</w:document>`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const fileName = `${safeFileNameBase(response)}.docx`;
  triggerBlobDownload(blob, fileName);
  return fileName;
}

export function exportToHtml(response: SurveyResponse): string {
  const sorted26 = [...response.selectedAiTools25].sort(
    (a, b) => (response.rankedAiTools26[a] || 99) - (response.rankedAiTools26[b] || 99)
  );

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Survey Answer Sheet - ${escapeXml(response.fullName)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 880px; margin: 32px auto; padding: 0 20px; color: #0f172a; line-height: 1.55; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 24px; border-bottom: 1px solid #cbd5e1; padding-bottom: 12px; }
    h2 { font-size: 16px; margin-top: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; color: #0369a1; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f8fafc; font-weight: 600; }
  </style>
</head>
<body>
  <h1>Student Use of AI — Capstone Project 2 Answer Sheet</h1>
  <div class="meta">Respondent #${response.respondentNumber} of ${MAX_RESPONDENTS} · Status: ${response.confirmedLocked ? 'Final Locked' : 'Draft'} · Timestamp: ${escapeXml(response.submittedAt || response.updatedAt)}</div>

  <h2>Section 1: Respondent Profile & AI Detective Verification</h2>
  <table>
    <tr><th>Full Name</th><td>${escapeXml(response.fullName)}</td></tr>
    <tr><th>AI Detective Gender</th><td>${escapeXml(response.confirmedGender.toUpperCase())} (${escapeXml(response.detectionReason)})</td></tr>
    <tr><th>Age / Program & Year</th><td>${escapeXml(response.age)} · ${escapeXml(response.programAndYear)}</td></tr>
    <tr><th>Daily AI Usage / Device</th><td>${escapeXml(response.dailyAiHours)} · ${escapeXml(response.primaryDevice)}</td></tr>
  </table>

  <h2>Sections 2.1 – 2.4: Academic AI Likert Evaluation (1–5)</h2>
  <table>
    <thead><tr><th>Section</th><th>Statement</th><th>Score</th></tr></thead>
    <tbody>
      ${LIKERT_QUESTIONS.map(
        (q) =>
          `<tr><td>${escapeXml(q.section)}</td><td>${escapeXml(q.prompt)}</td><td><strong>${response.likertAnswers[q.id] ?? '-'} / 5</strong></td></tr>`
      ).join('')}
    </tbody>
  </table>

  <h2>Sections 2.5 & 2.6: AI Preferences (Same Set Locked) & Ranking (1=Most, 5=Least)</h2>
  <table>
    <thead><tr><th>Rank (2.6)</th><th>AI Tool Selected in 2.5</th></tr></thead>
    <tbody>
      ${sorted26
        .map(
          (id) =>
            `<tr><td><strong>Rank #${response.rankedAiTools26[id] ?? '-'}</strong></td><td>${escapeXml(getToolName(id))}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>

  <h2>Section 3: Ethical Guidelines & Recommendations</h2>
  <table>
    <tr><th>Verification Habit</th><td>${escapeXml(response.ethicsVerificationHabit)}</td></tr>
    <tr><th>Policy Support</th><td>${escapeXml(response.institutionalPolicySupport)}</td></tr>
    <tr><th>Open Recommendation</th><td>${escapeXml(response.openRecommendation || 'None')}</td></tr>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const fileName = `${safeFileNameBase(response)}.html`;
  triggerBlobDownload(blob, fileName);
  return fileName;
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
