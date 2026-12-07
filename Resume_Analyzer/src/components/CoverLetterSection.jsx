import { useState } from 'react';
import { CopyIcon, CheckIcon, DownloadIcon, FileTextIcon, SparklesIcon } from './Icons';

export default function CoverLetterSection({ coverLetter, loading, jobRole, companyName }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!coverLetter) return;
    await navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!coverLetter) return;
    const blob = new Blob([coverLetter], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeCompany = companyName?.trim()
      ? `-${companyName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      : '';
    link.href = url;
    link.download = `cover-letter${safeCompany}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="cover-letter" className="section cover-letter-section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Cover Letter Studio</span>
          <h2 className="section-title">Tailored Cover Letter</h2>
          <p className="section-description">
            Generated from your actual resume strengths and job requirements—ready to copy or download.
          </p>
        </div>

        {loading ? (
          <div className="surface-card document-card">
            <div className="skeleton skeleton-line skeleton-line-md" />
            <div className="skeleton skeleton-line skeleton-line-full" />
            <div className="skeleton skeleton-line skeleton-line-full" />
            <div className="skeleton skeleton-line skeleton-line-lg" />
            <div className="skeleton skeleton-line skeleton-line-full" />
          </div>
        ) : coverLetter ? (
          <div className="surface-card document-card">
            <div className="document-toolbar">
              <div className="document-meta">
                <span className="icon-pill icon-pill-blue">
                  <FileTextIcon size={17} />
                </span>
                <div>
                  <h3 className="card-title">
                    {jobRole?.trim() || 'Tailored Cover Letter'}
                    {companyName?.trim() ? ` — ${companyName.trim()}` : ''}
                  </h3>
                  <p className="card-subtitle">
                    {coverLetter.trim().split(/\s+/).filter(Boolean).length} words
                  </p>
                </div>
              </div>

              <div className="document-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
                  {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload}>
                  <DownloadIcon size={15} />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <div className="document-paper">
              <pre className="document-text">{coverLetter}</pre>
            </div>
          </div>
        ) : (
          <div className="surface-card empty-cover-card">
            <span className="icon-pill icon-pill-purple">
              <SparklesIcon size={18} />
            </span>
            <h3>Your Cover Letter Will Appear Here</h3>
            <p>
              Paste your resume and job description in the{' '}
              <a href="#analyzer" className="inline-link">
                Resume Analyzer
              </a>{' '}
              above and click <strong>Analyze Resume</strong> to generate both your ATS match report
              and a customized cover letter.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

