export interface RegexCheckResult {
  blocked: boolean;
  reasons: string[];
  flaggedPhrases: string[];
  containsPersonalInfo: boolean;
  selfHarm: boolean;
}

const PHONE_REGEX = /(?:\+91[\s\-]?)?(?:0)?[6-9]\d{4}[\s\-]?\d{5}|\b\d{3}[\s\-.]\d{3}[\s\-.]\d{4}\b|\b\d{10,12}\b/g;
const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
const HANDLE_REGEX = /(?:^|\s)(@[a-zA-Z0-9._]{3,30})/g;
const URL_REGEX = /(?:https?:\/\/|www\.)\S+|\b[a-zA-Z0-9\-]+\.(?:com|in|org|net|co|io|me|ly|app|gg)\b/gi;
const ROLL_NUMBER_REGEX = /\b(?:SU|AG|20\d{2}|2[1-9])(?:[A-Z]{2,5}|[\-\/])[0-9A-Z\-\/]{3,12}\b|\b(?:roll\s*(?:no|number)?[\s:#\-]*\d{3,10})\b/gi;
const SELF_HARM_REGEX = /\b(kill(?:ing)?\s+myself|end(?:ing)?\s+my\s+life|take\s+my\s+(?:own\s+)?life|want\s+to\s+die|wanna\s+die|suicid(?:e|al)|self[\s\-]?harm|cut(?:ting)?\s+myself|harm(?:ing)?\s+myself|hurt(?:ing)?\s+myself|don'?t\s+want\s+to\s+live|no\s+reason\s+to\s+live|not\s+worth\s+living|better\s+off\s+dead|wish\s+i\s+(?:was|were)\s+dead|hang(?:ing)?\s+myself|overdos(?:e|ing)|mar\s+ja(?:na|un|unga|ungi)|jeena\s+nahi|khatam\s+kar\s+lu(?:nga|ngi)?)\b/gi;

export function runRegexAndKeywordScreening(
  text: string,
  bannedWords: string[] = []
): RegexCheckResult {
  const reasons: string[] = [];
  const flaggedPhrases: string[] = [];
  let containsPersonalInfo = false;
  let selfHarm = false;

  const selfHarmMatches = text.match(SELF_HARM_REGEX);
  if (selfHarmMatches && selfHarmMatches.length > 0) {
    selfHarm = true;
    reasons.push('Possible distress or self-harm language detected.');
    flaggedPhrases.push(...selfHarmMatches.slice(0, 3));
  }

  const phoneMatches = text.match(PHONE_REGEX);
  if (phoneMatches && phoneMatches.length > 0) {
    containsPersonalInfo = true;
    reasons.push('Phone numbers are not allowed. Please remove any number.');
    flaggedPhrases.push(...phoneMatches.slice(0, 3));
  }

  const emailMatches = text.match(EMAIL_REGEX);
  if (emailMatches && emailMatches.length > 0) {
    containsPersonalInfo = true;
    reasons.push('Email addresses are not allowed. Please remove them.');
    flaggedPhrases.push(...emailMatches.slice(0, 3));
  }

  const handleMatches: string[] = [];
  let m: RegExpExecArray | null;
  const hRegex = new RegExp(HANDLE_REGEX.source, 'g');
  while ((m = hRegex.exec(text)) !== null) {
    if (m[1]) handleMatches.push(m[1]);
  }
  if (handleMatches.length > 0) {
    containsPersonalInfo = true;
    reasons.push('Social media @handles are not allowed.');
    flaggedPhrases.push(...handleMatches.slice(0, 3));
  }

  const urlMatches = text.match(URL_REGEX);
  if (urlMatches && urlMatches.length > 0) {
    containsPersonalInfo = true;
    reasons.push('Links and URLs are not allowed.');
    flaggedPhrases.push(...urlMatches.slice(0, 3));
  }

  const rollMatches = text.match(ROLL_NUMBER_REGEX);
  if (rollMatches && rollMatches.length > 0) {
    containsPersonalInfo = true;
    reasons.push('Roll numbers or student IDs are not allowed.');
    flaggedPhrases.push(...rollMatches.slice(0, 3));
  }

  const lower = text.toLowerCase();
  const matchedBanned: string[] = [];
  for (const raw of bannedWords) {
    const word = raw.trim().toLowerCase();
    if (word.length < 3 || word === 'slur_placeholder') continue;
    if (lower.includes(word)) {
      matchedBanned.push(raw.trim());
    }
  }
  if (matchedBanned.length > 0) {
    reasons.push('Contains blocked or abusive language. Please rephrase kindly.');
    flaggedPhrases.push(...matchedBanned.slice(0, 5));
  }

  return {
    blocked: containsPersonalInfo || matchedBanned.length > 0,
    reasons: Array.from(new Set(reasons)),
    flaggedPhrases: Array.from(new Set(flaggedPhrases)).slice(0, 10),
    containsPersonalInfo,
    selfHarm,
  };
}

export function sanitizeExternalUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
