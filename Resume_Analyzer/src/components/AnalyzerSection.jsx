import { useRef, useState } from 'react';
import {
  FileTextIcon,
  BriefcaseIcon,
  UploadIcon,
  SparklesIcon,
  AlertTriangleIcon,
} from './Icons';

export default function AnalyzerSection({
  resume,
  setResume,
  jobDescription,
  setJobDescription,
  jobRole,
  setJobRole,
  companyName,
  setCompanyName,
  loading,
  slowLoading,
  error,
  onAnalyze,
  onClearError,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileNotice, setFileNotice] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  const handleFileRead = (file) => {
    if (!file) return;
    setFileNotice('');

    const isTextLike =
      file.type.startsWith('text/') || /\.(txt|md|rtf)$/i.test(file.name);

    if (!isTextLike) {
      setFileNotice(
        `"${file.name}" cannot be read directly in the browser. Please copy and paste your resume text below (or upload a .txt / .md file).`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = typeof event.target?.result === 'string' ? event.target.result : '';
      if (!content.trim()) {
        setFileNotice(`"${file.name}" appears to be empty.`);
        return;
      }
      setResume(content);
      setFileName(file.name);
      onClearError?.();
    };
    reader.onerror = () => {
      setFileNotice(`Could not read "${file.name}". Please paste your resume text directly.`);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileRead(file);
  };

  return (
    <section id="analyzer" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Workspace</span>
          <h2 className="section-title">Resume &amp; Job Match Analyzer</h2>
          <p className="section-description">
            Paste your resume and the target job description below to run an AI-powered ATS
            comparison and generate a tailored cover letter.
          </p>
        </div>

        <div className="analyzer-shell">
          <div className="analyzer-grid">
            {/* Resume Card */}
            <div className="surface-card input-card">
              <div className="card-header">
                <div className="card-title-group">
                  <span className="icon-pill icon-pill-purple">
                    <FileTextIcon size={17} />
                  </span>
                  <div>
                    <h3 className="card-title">Your Resume</h3>
                    <p className="card-subtitle">Paste your resume text or load a .txt / .md file</p>
                  </div>
                </div>
                <span className="char-badge">{resume.length.toLocaleString()} chars</span>
              </div>

              <div
                className={`dropzone ${isDragging ? 'dropzone-active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label="Upload a plain text resume file"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,text/plain,text/markdown"
                  className="sr-only"
                  onChange={(e) => {
                    handleFileRead(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <span className="dropzone-icon">
                  <UploadIcon size={16} />
                </span>
                <div className="dropzone-text">
                  <span className="dropzone-primary">
                    {fileName ? `Loaded: ${fileName}` : 'Drop a .txt / .md resume here, or click to browse'}
                  </span>
                  <span className="dropzone-secondary">
                    Or paste resume text directly into the editor below
                  </span>
                </div>
              </div>

              {fileNotice && (
                <div className="inline-notice" role="status">
                  <AlertTriangleIcon size={15} />
                  <span>{fileNotice}</span>
                </div>
              )}

              <label htmlFor="resume-input" className="field-label">
                Resume Content <span className="required-mark">*</span>
              </label>
              <textarea
                id="resume-input"
                className="textarea-field"
                value={resume}
                onChange={(e) => {
                  setResume(e.target.value);
                  onClearError?.();
                }}
                placeholder={`Paste your full resume here...\n\nExample:\nJane Doe — Senior Frontend Engineer\nExperience: 5+ years building React, TypeScript, and Node.js applications...`}
                rows={12}
              />
            </div>

            {/* Job Description Card */}
            <div className="surface-card input-card">
              <div className="card-header">
                <div className="card-title-group">
                  <span className="icon-pill icon-pill-blue">
                    <BriefcaseIcon size={17} />
                  </span>
                  <div>
                    <h3 className="card-title">Target Job Description</h3>
                    <p className="card-subtitle">Include role requirements and desired skills</p>
                  </div>
                </div>
                <span className="char-badge">{jobDescription.length.toLocaleString()} chars</span>
              </div>

              <div className="meta-inputs-row">
                <div className="meta-input-group">
                  <label htmlFor="job-role-input" className="field-label">
                    Job Role <span className="optional-mark">(Optional)</span>
                  </label>
                  <input
                    id="job-role-input"
                    type="text"
                    className="text-input"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                  />
                </div>
                <div className="meta-input-group">
                  <label htmlFor="company-name-input" className="field-label">
                    Company Name <span className="optional-mark">(Optional)</span>
                  </label>
                  <input
                    id="company-name-input"
                    type="text"
                    className="text-input"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Acme Corp"
                  />
                </div>
              </div>

              <label htmlFor="job-description-input" className="field-label">
                Job Posting Details <span className="required-mark">*</span>
              </label>
              <textarea
                id="job-description-input"
                className="textarea-field textarea-job"
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value);
                  onClearError?.();
                }}
                placeholder={`Paste the job description here...\n\nRequirements:\n- 3+ years of React & JavaScript experience\n- REST APIs, Node.js, CSS architecture...`}
                rows={12}
              />
            </div>
          </div>

          {error && (
            <div className="error-banner" role="alert">
              <AlertTriangleIcon size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="analyzer-footer">
            <p className="analyzer-hint">
              Your inputs are sent directly to the AI analysis pipeline and never stored permanently.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-analyze"
              onClick={onAnalyze}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>
                    {slowLoading
                      ? 'Waking up the server, this can take up to a minute...'
                      : 'Analyzing Resume & Generating Cover Letter...'}
                  </span>
                </>
              ) : (
                <>
                  <SparklesIcon size={17} />
                  <span>Analyze Resume</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

