import { SparklesIcon, ArrowRightIcon } from './Icons';

export default function HeroSection() {
  return (
    <section id="home" className="hero-section">
      <div className="hero-glow hero-glow-left" aria-hidden="true" />
      <div className="hero-glow hero-glow-right" aria-hidden="true" />

      <div className="container hero-content">
        <div className="hero-badge">
          <SparklesIcon size={14} />
          <span>AI-Powered Career Assistant</span>
        </div>

        <h1 className="hero-title">
          Land Your Dream Job With{' '}
          <span className="hero-title-gradient">
            AI-Powered Resume Intelligence.
          </span>
        </h1>

        <p className="hero-subtitle">
          Compare your resume against any job description in seconds. Uncover ATS match scores,
          pinpoint skill gaps, get actionable improvements, and generate a tailored cover letter
          grounded strictly in your real experience.
        </p>

        <div className="hero-actions">
          <a href="#analyzer" className="btn btn-primary hero-btn">
            <span>Start Free Analysis</span>
            <ArrowRightIcon size={16} />
          </a>
          <a href="#cover-letter" className="btn btn-secondary hero-btn">
            <span>Cover Letter Studio</span>
          </a>
        </div>
      </div>
    </section>
  );
}

