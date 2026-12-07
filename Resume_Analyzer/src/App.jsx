import { useRef, useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AnalyzerSection from './components/AnalyzerSection';
import ResultsSection from './components/ResultsSection';
import CoverLetterSection from './components/CoverLetterSection';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export default function App() {
  const [resume, setResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const isSubmittingRef = useRef(false);

  const handleAnalyze = async () => {
    if (isSubmittingRef.current || loading) return;

    if (!resume.trim() && !jobDescription.trim()) {
      setError('Please provide both your resume and the target job description before analyzing.');
      return;
    }
    if (!resume.trim()) {
      setError('Please paste or upload your resume before analyzing.');
      return;
    }
    if (!jobDescription.trim()) {
      setError('Please paste the target job description before analyzing.');
      return;
    }

    if (!API_URL) {
      setError('API URL is not configured (VITE_API_URL is missing).');
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setSlowLoading(false);
    setError('');
    setResult(null);

    const coldStartTimer = setTimeout(() => {
      setSlowLoading(true);
    }, 6000);

    const contextHeader = [
      jobRole.trim() ? `Target Role: ${jobRole.trim()}` : '',
      companyName.trim() ? `Company: ${companyName.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const fullJobDescription = contextHeader
      ? `${contextHeader}\n\n${jobDescription.trim()}`
      : jobDescription.trim();

    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume: resume.trim(),
          jobDescription: fullJobDescription,
        }),
      });

      const raw = await response.text();
      let data = {};
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          if (!response.ok) {
            throw new Error(`Server error (${response.status}). Please try again.`);
          }
          throw new Error('Server returned an invalid JSON response.');
        }
      }

      if (!response.ok) {
        const serverMsg = typeof data?.error === 'string' && data.error.trim()
          ? data.error.trim()
          : `Server error (${response.status}). Please try again.`;
        throw new Error(serverMsg);
      }

      if (!raw) throw new Error('Server returned an empty response.');

      setResult(data); // { analysis, coverLetter }
    } catch (err) {
      const isNetworkError =
        err?.name === 'TypeError' ||
        /failed to fetch|networkerror|load failed/i.test(err?.message || '');
      setError(
        isNetworkError
          ? 'The server may be waking up, please try again in a minute.'
          : err?.message || 'The server may be waking up, please try again in a minute.'
      );
    } finally {
      clearTimeout(coldStartTimer);
      isSubmittingRef.current = false;
      setSlowLoading(false);
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar hasResult={Boolean(result?.coverLetter)} />

      <main>
        <HeroSection />

        <AnalyzerSection
          resume={resume}
          setResume={setResume}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          jobRole={jobRole}
          setJobRole={setJobRole}
          companyName={companyName}
          setCompanyName={setCompanyName}
          loading={loading}
          slowLoading={slowLoading}
          error={error}
          onAnalyze={handleAnalyze}
          onClearError={() => error && setError('')}
        />

        <ResultsSection analysis={result?.analysis} loading={loading} />

        <CoverLetterSection
          coverLetter={result?.coverLetter}
          loading={loading}
          jobRole={jobRole}
          companyName={companyName}
        />
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>ResumeAI — AI-Powered Resume Match &amp; Cover Letter Workspace</span>
          <span>Powered by Google ADK &amp; Gemini</span>
        </div>
      </footer>
    </div>
  );
}
