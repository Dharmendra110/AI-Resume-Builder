import { extractKnownSkills, matchKeywords } from "../../utils/ats/keywordUtils.js";

export function analyzeExternalDocument({ text, jobDescription = "" }) {
  const hasHeading = (pattern) => text.split(/\r?\n/).some((line) => pattern.test(line.trim()));
  const words = text.trim().split(/\s+/u).length;
  const checks = [
    { label: "Email address", points: 15, passed: /\b[^\s@]+@[^\s@]+\.[a-z]{2,}\b/i.test(text), advice: "Include a readable professional email address." },
    { label: "Phone number", points: 10, passed: /(?:^|[^\d])(?:\+?\d[\d ().-]{7,16}\d)(?!\d)/m.test(text), advice: "Include a readable contact number." },
    { label: "Skills heading", points: 20, passed: hasHeading(/^(?:technical |core |professional )?skills\s*:?$/i), advice: "Use a standard Skills heading." },
    { label: "Experience or projects heading", points: 20, passed: hasHeading(/^(?:(?:work|professional|relevant) experience|experience|employment|(?:academic |personal |professional )?projects|internships)\s*:?$/i), advice: "Use a standard Experience or Projects heading." },
    { label: "Education heading", points: 15, passed: hasHeading(/^(?:education|academic qualifications|academic background)\s*:?$/i), advice: "Use a standard Education heading when relevant." },
    { label: "Substantive text", points: 20, passed: words >= 100, advice: "Include relevant, specific accomplishments and evidence." },
  ];
  const structureScore = checks.reduce((sum, check) => sum + (check.passed ? check.points : 0), 0);
  const keywords = matchKeywords(text, extractKnownSkills(jobDescription));
  const keywordScore = keywords.total ? Math.round(keywords.matched.length / keywords.total * 100) : null;
  return {
    structureScore,
    keywordScore,
    score: keywordScore === null ? structureScore : Math.round(structureScore * 0.6 + keywordScore * 0.4),
    checks,
    keywords,
    wordCount: words,
    disclaimer: "Text-based estimate only. This cannot verify visual layout, reading order, hidden text, actual qualifications, or an employer's ATS.",
  };
}
