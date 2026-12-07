/**
 * Parses the structured markdown/text report returned by the backend analyzer agent.
 * Returns only data extracted from the actual backend response (no fabricated defaults).
 */
export function parseAnalysisReport(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return {
      score: null,
      matchingSkills: [],
      missingSkills: [],
      improvementTips: [],
      raw: '',
    };
  }

  const lines = rawText.split(/\r?\n/);

  let score = null;
  const matchingSkills = [];
  const missingSkills = [];
  const improvementTips = [];

  let currentSection = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match "Match Score: 85/100" or "**Match Score:** 85/100"
    const scoreMatch = line.match(/match\s*score\s*:?\s*\*?\*?\s*(\d{1,3})\s*(?:\/\s*100|%)?/i);
    if (scoreMatch) {
      const parsed = Number.parseInt(scoreMatch[1], 10);
      if (!Number.isNaN(parsed)) {
        score = Math.min(100, Math.max(0, parsed));
      }
      continue;
    }

    if (/^#{0,3}\s*\*?\*?matching\s+skills\s*:?\*?\*?$/i.test(line)) {
      currentSection = 'matching';
      continue;
    }
    if (/^#{0,3}\s*\*?\*?missing\s+skills\s*:?\*?\*?$/i.test(line)) {
      currentSection = 'missing';
      continue;
    }
    if (/^#{0,3}\s*\*?\*?(?:improvement\s+tips|areas\s+for\s+improvement|recommendations)\s*:?\*?\*?$/i.test(line)) {
      currentSection = 'tips';
      continue;
    }

    // Strip bullet / numbered prefixes cleanly
    const cleaned = line
      .replace(/^[-*•]\s+/, '')
      .replace(/^\d+[.)]\s+/, '')
      .replace(/^\*\*(.+?)\*\*:?/, '$1:')
      .trim();

    if (!cleaned) continue;

    if (currentSection === 'matching') {
      if (!/^none$/i.test(cleaned)) matchingSkills.push(cleaned);
    } else if (currentSection === 'missing') {
      if (!/^none$/i.test(cleaned)) missingSkills.push(cleaned);
    } else if (currentSection === 'tips') {
      improvementTips.push(cleaned);
    }
  }

  return {
    score,
    matchingSkills,
    missingSkills,
    improvementTips,
    raw: rawText,
  };
}

