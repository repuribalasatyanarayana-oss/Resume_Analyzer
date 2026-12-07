import { useState } from 'react';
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
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!resume.trim() || !jobDescription.trim()) {
      setError('Please provide both your resume and the target job description before analyzing.');
      return;
    }

    if (!API_URL) {
      setError('API URL is not configured (VITE_API_URL is missing).');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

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
          throw new Error('Server returned an invalid JSON response.');
        }
      }
      if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
      if (!raw) throw new Error('Server returned an empty response.');

      setResult(data); // { analysis, coverLetter }
    } catch (err) {
      setError(err.message || 'Could not reach the server.');
    } finally {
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
