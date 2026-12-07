import { useMemo, useState } from 'react';
import { parseAnalysisReport } from '../utils/parseAnalysis';
import {
  CheckCircleIcon,
  AlertTriangleIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  LightbulbIcon,
  FileTextIcon,
} from './Icons';

function getScoreTier(score) {
  if (score === null) return { label: 'Analyzed', color: 'var(--accent-purple)' };
  if (score >= 80) return { label: 'Strong Match', color: '#10b981' };
  if (score >= 60) return { label: 'Good Potential', color: '#6366f1' };
  if (score >= 40) return { label: 'Moderate Match', color: '#f59e0b' };
  return { label: 'Needs Tailoring', color: '#f43f5e' };
}

function CircularScoreGauge({ score }) {
  const displayScore = score ?? 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;
  const tier = getScoreTier(score);

  return (
    <div className="gauge-wrapper">
      <svg className="gauge-svg" viewBox="0 0 160 160" role="img" aria-label={`ATS Match Score ${score ?? 'N/A'} out of 100`}>
        <defs>
          <linearGradient id="score-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle className="gauge-track" cx="80" cy="80" r={radius} />
        <circle
          className="gauge-progress"
          cx="80"
          cy="80"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          stroke="url(#score-ring-gradient)"
        />
      </svg>
      <div className="gauge-center">
        <span className="gauge-value">{score !== null ? score : '--'}</span>
        <span className="gauge-unit">/ 100</span>
      </div>
      <span className="gauge-tier" style={{ color: tier.color }}>
        {tier.label}
      </span>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <section className="section results-section" aria-label="Loading analysis results">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Processing</span>
          <h2 className="section-title">Evaluating Your Resume Against the Role...</h2>
        </div>
        <div className="results-top-grid">
          <div className="surface-card skeleton-card skeleton-gauge">
            <div className="skeleton skeleton-circle" />
            <div className="skeleton skeleton-line skeleton-line-sm" />
          </div>
          <div className="surface-card skeleton-card">
            <div className="skeleton skeleton-line skeleton-line-md" />
            <div className="skeleton skeleton-line skeleton-line-full" />
            <div className="skeleton skeleton-line skeleton-line-lg" />
            <div className="skeleton skeleton-line skeleton-line-md" />
          </div>
        </div>
        <div className="results-cards-grid">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="surface-card skeleton-card">
              <div className="skeleton skeleton-line skeleton-line-md" />
              <div className="skeleton skeleton-line skeleton-line-full" />
              <div className="skeleton skeleton-line skeleton-line-lg" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ResultsSection({ analysis, loading }) {
  const [showRaw, setShowRaw] = useState(false);

  const parsed = useMemo(() => parseAnalysisReport(analysis), [analysis]);

  if (loading) {
    return <ResultsSkeleton />;
  }

  if (!analysis) {
    return null;
  }

  const totalSkills = parsed.matchingSkills.length + parsed.missingSkills.length;
  const skillCoverage =
    totalSkills > 0 ? Math.round((parsed.matchingSkills.length / totalSkills) * 100) : null;

  return (
    <section id="results" className="section results-section">
      <div className="container">
        <div className="section-header results-header-row">
          <div>
            <span className="section-eyebrow">AI Evaluation</span>
            <h2 className="section-title">ATS Match Analysis</h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setShowRaw((prev) => !prev)}
          >
            <FileTextIcon size={15} />
            <span>{showRaw ? 'Hide Raw Report' : 'View Raw Report'}</span>
          </button>
        </div>

        {/* Top Summary Row: Score Gauge + Strengths Overview */}
        <div className="results-top-grid">
          <div className="surface-card score-card">
            <div className="card-header-compact">
              <h3 className="card-title">ATS Match Score</h3>
              <span className="card-subtitle">Overall alignment</span>
            </div>
            <CircularScoreGauge score={parsed.score} />
          </div>

          <div className="surface-card strengths-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="icon-pill icon-pill-emerald">
                  <ShieldCheckIcon size={17} />
                </span>
                <div>
                  <h3 className="card-title">Strengths &amp; Skill Coverage</h3>
                  <p className="card-subtitle">Verified alignment from your resume</p>
                </div>
              </div>
              {skillCoverage !== null && (
                <span className="metric-highlight">{skillCoverage}% Skill Coverage</span>
              )}
            </div>

            {skillCoverage !== null && (
              <div className="coverage-block">
                <div className="coverage-bar-track" aria-hidden="true">
                  <div
                    className="coverage-bar-fill"
                    style={{ width: `${skillCoverage}%` }}
                  />
                </div>
                <div className="coverage-legend">
                  <span>{parsed.matchingSkills.length} matching skills detected</span>
                  <span>{parsed.missingSkills.length} missing skills detected</span>
                </div>
              </div>
            )}

            {parsed.matchingSkills.length > 0 ? (
              <ul className="strength-list">
                {parsed.matchingSkills.slice(0, 5).map((skill, idx) => (
                  <li key={`${skill}-${idx}`} className="strength-item">
                    <CheckCircleIcon size={15} />
                    <span>Verified match in <strong>{skill}</strong></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-card-note">
                No distinct matching skills list was parsed from the report. Use &ldquo;View Raw Report&rdquo; above to inspect the full text.
              </p>
            )}
          </div>
        </div>

        {/* Detailed Breakdown Grid */}
        <div className="results-cards-grid">
          {/* Matching Skills */}
          <div className="surface-card detail-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="icon-pill icon-pill-emerald">
                  <CheckCircleIcon size={17} />
                </span>
                <div>
                  <h3 className="card-title">Matching Skills</h3>
                  <p className="card-subtitle">Present in both resume &amp; job post</p>
                </div>
              </div>
              <span className="count-pill count-pill-emerald">{parsed.matchingSkills.length}</span>
            </div>

            {parsed.matchingSkills.length > 0 ? (
              <div className="skills-badge-wrap">
                {parsed.matchingSkills.map((skill, idx) => (
                  <span key={`${skill}-${idx}`} className="skill-chip skill-chip-match">
                    <span className="skill-dot skill-dot-match" />
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="empty-card-note">No matching skills listed in this analysis.</p>
            )}
          </div>

          {/* Missing Skills */}
          <div className="surface-card detail-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="icon-pill icon-pill-rose">
                  <AlertTriangleIcon size={17} />
                </span>
                <div>
                  <h3 className="card-title">Missing Skills</h3>
                  <p className="card-subtitle">Requested in job post, not found</p>
                </div>
              </div>
              <span className="count-pill count-pill-rose">{parsed.missingSkills.length}</span>
            </div>

            {parsed.missingSkills.length > 0 ? (
              <div className="skills-badge-wrap">
                {parsed.missingSkills.map((skill, idx) => (
                  <span key={`${skill}-${idx}`} className="skill-chip skill-chip-missing">
                    <span className="skill-dot skill-dot-missing" />
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="empty-card-note">No missing skills flagged for this job description.</p>
            )}
          </div>

          {/* Areas for Improvement */}
          <div className="surface-card detail-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="icon-pill icon-pill-amber">
                  <TrendingUpIcon size={17} />
                </span>
                <div>
                  <h3 className="card-title">Areas for Improvement</h3>
                  <p className="card-subtitle">Priority gaps to address</p>
                </div>
              </div>
            </div>

            {parsed.missingSkills.length > 0 || parsed.improvementTips.length > 0 ? (
              <ul className="structured-list">
                {parsed.missingSkills.slice(0, 3).map((gap, idx) => (
                  <li key={`gap-${idx}`} className="structured-list-item">
                    <span className="bullet-indicator bullet-amber" />
                    <span>
                      Address missing requirement: <strong>{gap}</strong> (add relevant projects or coursework if applicable).
                    </span>
                  </li>
                ))}
                {parsed.missingSkills.length === 0 &&
                  parsed.improvementTips.slice(0, 1).map((tip, idx) => (
                    <li key={`focus-${idx}`} className="structured-list-item">
                      <span className="bullet-indicator bullet-amber" />
                      <span>{tip}</span>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="empty-card-note">No specific gaps were highlighted.</p>
            )}
          </div>

          {/* Recommendations */}
          <div className="surface-card detail-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="icon-pill icon-pill-purple">
                  <LightbulbIcon size={17} />
                </span>
                <div>
                  <h3 className="card-title">Recommendations</h3>
                  <p className="card-subtitle">AI-suggested resume updates</p>
                </div>
              </div>
            </div>

            {parsed.improvementTips.length > 0 ? (
              <ol className="recommendations-list">
                {parsed.improvementTips.map((tip, idx) => (
                  <li key={`tip-${idx}`} className="recommendation-item">
                    <span className="step-number">{idx + 1}</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty-card-note">
                See the raw report below for full details.
              </p>
            )}
          </div>
        </div>

        {showRaw && (
          <div className="surface-card raw-report-card">
            <h3 className="card-title">Full AI Analysis Output</h3>
            <pre className="raw-report-pre">{parsed.raw}</pre>
          </div>
        )}
      </div>
    </section>
  );
}

