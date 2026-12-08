import {
  DEPARTMENTS,
  ISSUE_PLAYBOOKS,
  getCategoryLabel,
  getFallbackDepartment,
} from './campusData';
import type {
  ClassificationCandidate,
  ClassificationResult,
  Department,
  IssueCategoryId,
  IssuePlaybook,
  UrgencyLevel,
  ValidationResult,
} from '../types/campus';

const MIN_LENGTH = 10;
const MAX_LENGTH = 1200;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'has', 'had',
  'not', 'are', 'was', 'were', 'been', 'being', 'will', 'would', 'could',
  'should', 'can', 'cannot', 'cant', 'dont', 'does', 'did', 'into', 'onto',
  'about', 'because', 'please', 'help', 'need', 'want', 'just', 'very',
  'some', 'what', 'when', 'where', 'which', 'who', 'how', 'why', 'there',
  'their', 'they', 'them', 'your', 'our', 'his', 'her', 'its', 'but', 'all',
  'any', 'out', 'off', 'too', 'still', 'also', 'after', 'before', 'today',
  'yesterday', 'tomorrow', 'week', 'month', 'really', 'issue', 'problem',
  'question', 'campus', 'college', 'university', 'student', 'school',
]);

const EMERGENCY_TERMS: Array<{ term: string; category: 'safety' | 'health' }> = [
  { term: 'active shooter', category: 'safety' },
  { term: 'gun', category: 'safety' },
  { term: 'weapon', category: 'safety' },
  { term: 'knife', category: 'safety' },
  { term: 'gas leak', category: 'safety' },
  { term: 'fire alarm', category: 'safety' },
  { term: 'building on fire', category: 'safety' },
  { term: 'smoke in building', category: 'safety' },
  { term: 'assault', category: 'safety' },
  { term: 'attacked', category: 'safety' },
  { term: 'immediate danger', category: 'safety' },
  { term: 'unconscious', category: 'health' },
  { term: 'chest pain', category: 'health' },
  { term: 'cant breathe', category: 'health' },
  { term: 'cannot breathe', category: 'health' },
  { term: 'severe bleeding', category: 'health' },
  { term: 'overdose', category: 'health' },
  { term: 'suicide', category: 'health' },
  { term: 'suicidal', category: 'health' },
  { term: 'kill myself', category: 'health' },
  { term: 'self harm', category: 'health' },
  { term: 'hurt myself', category: 'health' },
  { term: 'end my life', category: 'health' },
];

const SYNONYM_MAP: Record<string, string[]> = {
  // Academic
  prof: ['advisor', 'course'],
  professor: ['course', 'grade'],
  timetable: ['schedule', 'course'],
  semester: ['course', 'enrollment'],
  backlog: ['grade', 'exam'],
  revaluation: ['grade', 'marks'],
  recheck: ['grade', 'marks'],
  // Financial
  dues: ['balance', 'fees'],
  challan: ['invoice', 'payment'],
  cheque: ['refund', 'payment'],
  money: ['tuition', 'aid'],
  expensive: ['afford', 'aid'],
  // IT
  signin: ['login'],
  logout: ['login'],
  passcode: ['password'],
  reset: ['password'],
  broadband: ['internet', 'wifi'],
  hotspot: ['wifi'],
  lan: ['ethernet'],
  blackboard: ['lms', 'canvas'],
  brightspace: ['lms', 'canvas'],
  // Housing
  warden: ['ra', 'hostel'],
  flatmate: ['roommate'],
  canteen: ['dining', 'cafeteria'],
  tap: ['sink', 'plumbing'],
  faucet: ['sink', 'plumbing'],
  fan: ['ac', 'repair'],
  cockroaches: ['cockroach', 'pest'],
  mice: ['pest'],
  bedbugs: ['pest'],
  // Health
  headache: ['sick', 'health'],
  cough: ['sick', 'health'],
  stomach: ['sick', 'health'],
  sad: ['counseling', 'stress'],
  crying: ['counseling', 'stress'],
  exhausted: ['burnout', 'stress'],
  mental: ['counseling', 'wellness'],
  // Safety
  robbery: ['robbed', 'theft'],
  missing: ['lost'],
  harassed: ['harassment'],
  bullied: ['harassment'],
  bullying: ['harassment'],
  // Library
  ebook: ['book', 'library'],
  paper: ['article', 'research'],
  paywall: ['journal', 'database'],
  xerox: ['printing', 'printer'],
  // Career
  placements: ['placement', 'career'],
  hired: ['job', 'career'],
  recruiting: ['recruiter', 'career'],
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized: string): string[] {
  return normalized
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function lightStem(word: string): string {
  if (word.length <= 4) return word;
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 4) {
    return word.slice(0, -1);
  }
  return word;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsPhrase(normalizedText: string, phrase: string): boolean {
  const cleanPhrase = normalizeText(phrase);
  if (!cleanPhrase) return false;
  const pattern = new RegExp(`(^|\\s)${escapeRegex(cleanPhrase)}($|\\s)`);
  return pattern.test(normalizedText);
}

export function validateProblemInput(rawText: string): ValidationResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Please describe your campus issue before requesting guidance.',
    };
  }
  if (trimmed.length < MIN_LENGTH) {
    return {
      valid: false,
      error: `Please provide at least ${MIN_LENGTH} characters so we can identify the right department.`,
    };
  }
  if (trimmed.length > MAX_LENGTH) {
    return {
      valid: false,
      error: `Description is too long (${trimmed.length}/${MAX_LENGTH} characters). Please summarize the key details.`,
    };
  }

  const alphaOnly = trimmed.replace(/[^a-zA-Z]/g, '');
  if (alphaOnly.length < 6) {
    return {
      valid: false,
      error: 'Please include words describing your issue rather than only numbers or symbols.',
    };
  }

  const words = tokenize(normalizeText(trimmed));
  if (words.length < 2) {
    return {
      valid: false,
      error: 'Please write at least a short phrase (2 or more words) describing what happened.',
    };
  }

  return { valid: true, error: null };
}

function detectEmergency(normalized: string): {
  triggered: boolean;
  matchedTerms: string[];
  preferredCategory: 'safety' | 'health';
} {
  const matched: Array<{ term: string; category: 'safety' | 'health' }> = [];
  for (const item of EMERGENCY_TERMS) {
    if (containsPhrase(normalized, item.term)) {
      matched.push(item);
    }
  }
  if (matched.length === 0) {
    return { triggered: false, matchedTerms: [], preferredCategory: 'safety' };
  }
  const hasHealth = matched.some((m) => m.category === 'health');
  const hasSafety = matched.some((m) => m.category === 'safety');
  return {
    triggered: true,
    matchedTerms: matched.map((m) => m.term),
    preferredCategory: hasSafety ? 'safety' : hasHealth ? 'health' : 'safety',
  };
}

function scorePlaybook(
  playbook: IssuePlaybook,
  department: Department,
  normalized: string,
  meaningfulTokens: string[],
  stemmedTokens: Set<string>,
  expandedTokens: Set<string>,
  selectedCategory: IssueCategoryId
): ClassificationCandidate {
  let score = 0;
  const matchedPhrases: string[] = [];
  const matchedKeywords: string[] = [];

  // 1. Exact phrase matching (strongest signal)
  for (const phrase of playbook.phrases) {
    if (containsPhrase(normalized, phrase)) {
      score += 4.5;
      matchedPhrases.push(phrase);
    }
  }

  // 2. Direct token & stem keyword matching
  const tokenSet = new Set(meaningfulTokens);
  for (const keyword of playbook.keywords) {
    const cleanKw = normalizeText(keyword);
    if (!cleanKw) continue;

    if (cleanKw.includes(' ')) {
      if (containsPhrase(normalized, cleanKw) && !matchedPhrases.includes(keyword)) {
        score += 3.0;
        matchedKeywords.push(keyword);
      }
      continue;
    }

    if (tokenSet.has(cleanKw)) {
      score += 2.0;
      matchedKeywords.push(keyword);
    } else if (stemmedTokens.has(lightStem(cleanKw))) {
      score += 1.4;
      matchedKeywords.push(keyword);
    } else if (expandedTokens.has(cleanKw)) {
      score += 1.1;
      matchedKeywords.push(keyword);
    }
  }

  // 3. Negative keyword penalties (disambiguate overlapping terms like "loan", "locked", "hold")
  for (const neg of playbook.negativeKeywords) {
    if (containsPhrase(normalized, neg)) {
      score -= 1.8;
    }
  }

  const hasTextSignal = matchedPhrases.length > 0 || matchedKeywords.length > 0;
  let categoryHintApplied = false;

  // 4. Category hint boosts only when consistent with user intent
  if (selectedCategory !== 'auto' && playbook.category === selectedCategory) {
    categoryHintApplied = true;
    score += hasTextSignal ? 2.4 : 1.0;
  }

  const finalScore = Math.max(0, Number(score.toFixed(2)));
  const uniqueKeywords = Array.from(new Set(matchedKeywords)).slice(0, 6);
  const uniquePhrases = Array.from(new Set(matchedPhrases)).slice(0, 4);

  let confidence: 'High' | 'Medium' | 'Low' = 'Low';
  if (finalScore >= 7.5 || (uniquePhrases.length >= 1 && uniqueKeywords.length >= 2)) {
    confidence = 'High';
  } else if (finalScore >= 3.8) {
    confidence = 'Medium';
  }

  const explanation = buildExplanation(
    department,
    uniquePhrases,
    uniqueKeywords,
    categoryHintApplied,
    selectedCategory
  );

  return {
    department,
    playbook,
    score: finalScore,
    confidence,
    matchedPhrases: uniquePhrases,
    matchedKeywords: uniqueKeywords,
    categoryHintApplied,
    explanation,
  };
}

function buildExplanation(
  department: Department,
  phrases: string[],
  keywords: string[],
  categoryHintApplied: boolean,
  selectedCategory: IssueCategoryId
): string {
  const parts: string[] = [];

  if (phrases.length > 0) {
    const listed = phrases.slice(0, 3).map((p) => `"${p}"`).join(', ');
    parts.push(`Matched specific phrase${phrases.length > 1 ? 's' : ''} ${listed}`);
  }

  if (keywords.length > 0) {
    const listed = keywords.slice(0, 4).map((k) => `"${k}"`).join(', ');
    parts.push(
      phrases.length > 0
        ? `along with related terms ${listed}`
        : `Matched domain terms ${listed}`
    );
  }

  if (categoryHintApplied && selectedCategory !== 'auto') {
    parts.push(
      parts.length > 0
        ? `and aligns with your selected category (${getCategoryLabel(selectedCategory)})`
        : `Aligned with your selected category (${getCategoryLabel(selectedCategory)}), though few specific keywords appeared in your text`
    );
  }

  if (parts.length === 0) {
    return `${department.name} is suggested as a general starting point.`;
  }

  return `${parts.join(' ')}, which fall under ${department.name}'s core responsibilities.`;
}

function generateId(): string {
  return `CA-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export function classifyProblem(
  rawQuery: string,
  selectedCategory: IssueCategoryId = 'auto',
  urgency: UrgencyLevel = 'standard'
): ClassificationResult {
  const trimmed = rawQuery.trim();
  const normalized = normalizeText(trimmed);
  const tokens = tokenize(normalized);
  const meaningfulTokens = tokens.filter((t) => !STOPWORDS.has(t));
  const stemmedTokens = new Set(meaningfulTokens.map(lightStem));
  const expandedTokens = new Set<string>();

  for (const token of meaningfulTokens) {
    const syns = SYNONYM_MAP[token];
    if (syns) {
      for (const s of syns) expandedTokens.add(s);
    }
  }

  const departmentMap = new Map(DEPARTMENTS.map((d) => [d.id, d]));
  const fallbackDepartment = getFallbackDepartment();

  const emergency = detectEmergency(normalized);

  const scored: ClassificationCandidate[] = ISSUE_PLAYBOOKS.map((playbook) => {
    const dept = departmentMap.get(playbook.departmentId) ?? fallbackDepartment;
    return scorePlaybook(
      playbook,
      dept,
      normalized,
      meaningfulTokens,
      stemmedTokens,
      expandedTokens,
      selectedCategory
    );
  }).sort((a, b) => b.score - a.score);

  // Deduplicate alternatives by department (keeping highest-scoring playbook per dept first)
  const bestPerDept: ClassificationCandidate[] = [];
  const seenDepts = new Set<string>();
  for (const candidate of scored) {
    if (!seenDepts.has(candidate.department.id)) {
      bestPerDept.push(candidate);
      seenDepts.add(candidate.department.id);
    }
  }

  const top = bestPerDept[0];
  const second = bestPerDept[1];
  const third = bestPerDept[2];

  // Emergency override
  if (emergency.triggered) {
    const preferredDeptId =
      emergency.preferredCategory === 'health' ? 'health-counseling' : 'campus-safety';
    const emergencyCandidate =
      bestPerDept.find((c) => c.department.id === preferredDeptId) ?? top;
    const secondary = bestPerDept
      .filter((c) => c.department.id !== emergencyCandidate.department.id && c.score >= 2.0)
      .slice(0, 2);

    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      query: trimmed,
      selectedCategory,
      urgency: 'urgent',
      status: 'emergency',
      primaryMatch: emergencyCandidate,
      alternatives: secondary,
      fallbackDepartment,
      safetyAlert: {
        triggered: true,
        matchedTerms: emergency.matchedTerms,
        message:
          'Your message contains terms that may indicate an immediate safety or medical crisis. Do not wait for an email or online ticket—contact local emergency services (such as 911 or 112) or a 24/7 crisis hotline right away.',
      },
      summaryReason:
        'Flagged for immediate priority review because urgent safety or health crisis keywords were detected.',
      suggestions: [],
    };
  }

  // Unsupported / out-of-scope check
  const topHasTextSignal =
    top && (top.matchedPhrases.length > 0 || top.matchedKeywords.length > 0);
  if (!top || top.score < 2.2 || !topHasTextSignal) {
    const gentleAlternatives =
      selectedCategory !== 'auto'
        ? bestPerDept.filter((c) => c.department.category === selectedCategory).slice(0, 1)
        : [];

    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      query: trimmed,
      selectedCategory,
      urgency,
      status: 'unsupported',
      primaryMatch: null,
      alternatives: gentleAlternatives,
      fallbackDepartment,
      safetyAlert: null,
      summaryReason:
        'We could not reliably match your description to a specific campus department. This may be outside campus support scope or missing concrete keywords.',
      suggestions: [
        'Mention the specific system, document, or location involved (e.g., "eduroam Wi-Fi", "official transcript", "dorm sink", "tuition bill").',
        'Select a category hint above if you know the broad area.',
        'If your question is non-campus or unusual, contact the General Student Services Desk for human routing.',
      ],
    };
  }

  // Ambiguous / cross-department check
  const closeRunnerUp =
    second &&
    second.score >= 3.2 &&
    (top.score - second.score <= 2.4 || second.score / top.score >= 0.72);

  const meaningfulAlternatives = [second, third]
    .filter((c): c is ClassificationCandidate => Boolean(c && c.score >= 2.5));

  if (closeRunnerUp && second) {
    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      query: trimmed,
      selectedCategory,
      urgency,
      status: 'ambiguous',
      primaryMatch: {
        ...top,
        confidence: top.confidence === 'High' ? 'Medium' : top.confidence,
      },
      alternatives: meaningfulAlternatives,
      fallbackDepartment,
      safetyAlert: null,
      summaryReason: `Your description touches both ${top.department.shortName} and ${second.department.shortName}. Review the explanation below and switch between recommended offices if needed.`,
      suggestions: [
        'If one office holds a block on another (for example, a financial hold blocking registration), resolve the hold with the issuing office first.',
        'You can switch the active playbook below to inspect steps and documents for each matched department.',
      ],
    };
  }

  return {
    id: generateId(),
    timestamp: new Date().toISOString(),
    query: trimmed,
    selectedCategory,
    urgency,
    status: 'matched',
    primaryMatch: top,
    alternatives: meaningfulAlternatives,
    fallbackDepartment,
    safetyAlert: null,
    summaryReason: `Routed to ${top.department.name} based on strongest keyword and context match.`,
    suggestions: [],
  };
}

export function buildEmailDraft(
  department: Department,
  playbook: IssuePlaybook | null,
  query: string,
  urgency: UrgencyLevel
): { to: string; subject: string; body: string } {
  const urgencyLabel =
    urgency === 'urgent'
      ? 'Urgent'
      : urgency === 'time_sensitive'
        ? 'Time-sensitive'
        : 'Standard';

  const subject = playbook
    ? playbook.emailSubjectTemplate
    : `Student Support Inquiry — [Student ID]`;

  const docsNote =
    playbook && playbook.requiredDocuments.length > 0
      ? `\nPrepared details / attachments:\n${playbook.requiredDocuments
          .map((d) => `- ${d.name}${d.required ? ' (required)' : ' (if applicable)'}`)
          .join('\n')}\n`
      : '';

  const privacyReminder =
    department.id === 'health-counseling'
      ? '\n[Note: Please omit sensitive medical diagnoses or records from plain email and submit them through your official patient portal.]\n'
      : '';

  const body = `Hello ${department.name} team,

I am writing to request assistance with the following issue (${urgencyLabel} priority):

"${query.trim()}"${privacyReminder}${docsNote}
Could you please confirm the next steps or let me know if any additional documentation is required?

Thank you,
[Your Full Name]
Student ID: [Your Student ID]
Program / Year: [Major / Year]
Phone (optional): [Your Phone Number]`;

  return {
    to: department.email,
    subject,
    body,
  };
}
