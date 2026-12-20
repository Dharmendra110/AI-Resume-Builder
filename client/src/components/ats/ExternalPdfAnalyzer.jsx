import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Button from "../common/Button.jsx";
import { extractPdfText } from "../../utils/pdfText.js";
import { analyzeExternalDocumentAPI } from "../../services/atsService.js";
import { getExpectedAccount } from "../../services/authSession.js";

export default function ExternalPdfAnalyzer() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const operation = useRef(null);

  useEffect(() => () => operation.current?.abort(), []);

  function cancel() {
    operation.current?.abort();
    operation.current = null;
    setLoading(false);
  }

  async function analyze(event) {
    event.preventDefault();
    if (!file || operation.current) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(45000)]);
    const expectedAccountId = getExpectedAccount();
    operation.current = controller;
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const { text, pageCount } = await extractPdfText(file, { signal });
      if (!expectedAccountId || expectedAccountId !== getExpectedAccount()) throw new Error("Account changed. Sign in again.");
      const analysis = await analyzeExternalDocumentAPI({ text, jobDescription }, { signal, expectedAccountId });
      signal.throwIfAborted();
      if (operation.current === controller && expectedAccountId === getExpectedAccount()) {
        setResult({ ...analysis, pageCount });
      }
    } catch (error) {
      if (operation.current === controller && !controller.signal.aborted) {
        setError(signal.aborted ? "PDF analysis timed out. Try a smaller document." : error.message || "Unable to analyze PDF.");
      }
    } finally {
      if (operation.current === controller) {
        operation.current = null;
        setLoading(false);
      }
    }
  }

  return (
    <main className="min-h-dvh bg-slate-50 p-5 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link to="/ats" className="text-sm font-medium text-indigo-600">Back to saved resumes</Link>
        <h1 className="text-2xl font-bold text-slate-900">Analyze an external PDF</h1>
        <form onSubmit={analyze} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <label className="block text-sm font-medium">
            Resume PDF
            <input type="file" accept=".pdf,application/pdf" required disabled={loading}
              className="mt-2 block w-full rounded-lg border border-slate-300 p-3 text-sm"
              onChange={(event) => { setFile(event.target.files?.[0] ?? null); setResult(null); setError(""); }} />
          </label>
          <p className="text-sm text-slate-600">Text-based PDFs only, up to 5 MB and 10 pages. Password-protected and scanned PDFs are not supported. The file stays in your browser; extracted text and the optional job description are sent to our API for temporary analysis, not saved or sent to AI providers.</p>
          <label className="block text-sm font-medium">
            Job Description (Optional)
            <textarea rows={6} maxLength={15000} value={jobDescription} disabled={loading}
              onChange={(event) => { setJobDescription(event.target.value); setResult(null); }}
              className="mt-2 block w-full rounded-lg border border-slate-300 p-3 text-sm" />
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={!file || loading} loading={loading}>Analyze PDF</Button>
            {loading && <Button type="button" variant="outline" onClick={cancel}>Cancel</Button>}
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </form>
        {result && (
          <section aria-label="PDF analysis results" aria-live="polite" className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="break-all text-lg font-bold">{file.name}</h2>
            <p className="text-3xl font-bold text-indigo-700">{result.score}/100</p>
            <p className="text-sm text-slate-600">Estimated PDF text compatibility · {result.pageCount} pages · {result.wordCount} words</p>
            <p className="text-sm">Text structure: {result.structureScore}/100 · Keyword match: {result.keywordScore === null ? "Not assessed" : result.keywordScore + "/100"}</p>
            <p className="text-sm text-slate-600">{result.keywordScore === null ? "No recognized skill keywords in the supplied job description. Score uses text structure only." : "Score weights: text structure 60%, recognized skill keywords 40%."}</p>
            <h3 className="font-semibold">Text checks</h3>
            <ul className="space-y-2 text-sm">
              {result.checks.map((check) => <li key={check.label}><span className={check.passed ? "font-medium text-emerald-700" : "font-medium text-amber-800"}>{check.passed ? "Found" : "Review"}: {check.label} ({check.passed ? check.points : 0}/{check.points})</span>{!check.passed && <p className="text-slate-600">{check.advice}</p>}</li>)}
            </ul>
            {result.keywords.total > 0 && <>
              <h3 className="font-semibold">Recognized job keywords</h3>
              <p className="break-words text-sm">Matched: {result.keywords.matched.join(", ") || "None"}</p>
              <p className="break-words text-sm">Missing: {result.keywords.missing.join(", ") || "None"}</p>
            </>}
            <p className="text-xs text-slate-600">{result.disclaimer} This score is not directly comparable with saved resume scores. Add only skills you actually have.</p>
          </section>
        )}
      </div>
    </main>
  );
}
