import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Sparkles, 
  FileText, 
  Brain, 
  Target, 
  TrendingUp, 
  Shield, 
  Zap,
  ArrowRight,
  CheckCircle2
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Home.scss'

const features = [
  {
    icon: FileText,
    title: 'Smart Resume Analysis',
    description: 'Upload your resume and get instant AI-powered insights on how well it matches any job description.'
  },
  {
    icon: Brain,
    title: 'AI Interview Questions',
    description: 'Get personalized technical and behavioral questions tailored to your experience and the role.'
  },
  {
    icon: Target,
    title: 'Skill Gap Analysis',
    description: 'Identify exactly what skills you are missing and get a prioritized roadmap to close those gaps.'
  },
  {
    icon: TrendingUp,
    title: 'Match Score',
    description: 'Receive an honest 0-100% match score with detailed breakdown of strengths and weaknesses.'
  },
  {
    icon: Shield,
    title: 'Resume Builder',
    description: 'Generate an improved, ATS-optimized resume based on your gaps and the target job requirements.'
  },
  {
    icon: Zap,
    title: '7-Day Prep Plan',
    description: 'Get a day-by-day action plan with specific tasks and resources to maximize your interview readiness.'
  }
]

const steps = [
  { num: '01', title: 'Upload Resume', desc: 'Drag & drop your PDF resume' },
  { num: '02', title: 'Paste Job Description', desc: 'Copy the JD from any job posting' },
  { num: '03', title: 'Get AI Insights', desc: 'Receive your full analysis in seconds' },
]

const Home = () => {
  const { user } = useAuth()

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="home__hero">
        <div className="home__hero-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="home__badge"
          >
            <Sparkles size={14} />
            <span>Powered by Llama 3.3 70B</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="home__title"
          >
            Ace Your Next Interview with{' '}
            <span className="gradient-text">AI-Powered</span> Preparation
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="home__subtitle"
          >
            Upload your resume, paste any job description, and get a complete interview 
            strategy — skill gaps, practice questions, and a custom preparation roadmap.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="home__cta"
          >
            {user ? (
              <Link to="/analyze" className="btn-primary home__cta-btn">
                Start Analyzing
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary home__cta-btn">
                  Get Started Free
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn-secondary">
                  Already have an account?
                </Link>
              </>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="home__trust"
          >
            <CheckCircle2 size={14} />
            <span>Free to use. No credit card required.</span>
          </motion.div>
        </div>

        {/* Hero Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="home__hero-visual"
        >
          <div className="home__card-stack">
            <div className="home__card home__card--back">
              <div className="home__card-header">
                <div className="home__card-dot" />
                <span>Technical Questions</span>
              </div>
              <div className="home__card-line" />
              <div className="home__card-line home__card-line--short" />
            </div>
            <div className="home__card home__card--middle">
              <div className="home__card-score">
                <span className="home__card-score-value">87%</span>
                <span className="home__card-score-label">Match Score</span>
              </div>
            </div>
            <div className="home__card home__card--front">
              <div className="home__card-header">
                <Target size={16} />
                <span>Skill Gap Analysis</span>
              </div>
              <div className="home__card-badges">
                <span className="home__card-badge home__card-badge--high">System Design</span>
                <span className="home__card-badge home__card-badge--medium">GraphQL</span>
                <span className="home__card-badge home__card-badge--low">Docker</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="home__section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="home__section-header"
        >
          <span className="home__section-label">How It Works</span>
          <h2 className="home__section-title">Three Steps to Interview Success</h2>
        </motion.div>

        <div className="home__steps">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="home__step"
            >
              <span className="home__step-num">{step.num}</span>
              <h3 className="home__step-title">{step.title}</h3>
              <p className="home__step-desc">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="home__section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="home__section-header"
        >
          <span className="home__section-label">Features</span>
          <h2 className="home__section-title">Everything You Need to Land the Job</h2>
        </motion.div>

        <div className="home__features">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="home__feature"
            >
              <div className="home__feature-icon">
                <feature.icon size={22} />
              </div>
              <h3 className="home__feature-title">{feature.title}</h3>
              <p className="home__feature-desc">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="home__cta-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="home__cta-card"
        >
          <h2 className="home__cta-title">Ready to Land Your Dream Job?</h2>
          <p className="home__cta-desc">
            Join thousands of candidates who have used ResumeCoder to prepare for interviews 
            at top tech companies.
          </p>
          <Link to={user ? "/analyze" : "/register"} className="btn-primary">
            {user ? 'Start Analyzing' : 'Get Started Free'}
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="home__footer">
        <div className="home__footer-brand">
          <div className="home__footer-logo">
            <Sparkles size={18} />
          </div>
          <span>ResumeCoder</span>
        </div>
        <p className="home__footer-copy">
          © 2026 ResumeCoder. Built with Llama 3.3 70B via Groq.
        </p>
      </footer>
    </div>
  )
}

export default Home
