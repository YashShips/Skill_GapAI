import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { 
  ArrowLeft, 
  Target, 
  Brain, 
  MessageSquare, 
  Calendar, 
  FileText,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Download,
  Copy,
  Check,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Code2
} from 'lucide-react'
import { useInterview } from '../context/InterviewContext'
import './Report.scss'

const Report = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { report, reports, fetchReport, generateImprovedResume, generatingResume, setReport } = useInterview()
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedQuestion, setExpandedQuestion] = useState(null)
  const [expandedDay, setExpandedDay] = useState(0)
  const [copied, setCopied] = useState(false)
  const [showResume, setShowResume] = useState(false)

  useEffect(() => {
    if (id) {
      fetchReport(id)
    } else if (report) {
      // Report already in context
    }
    return () => {
      if (!id) setReport(null)
    }
  }, [id])

  const currentReport = id ? report : report

  if (!currentReport) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p style={{ marginTop: 16, color: 'var(--text-secondary)' }}>Loading report...</p>
      </div>
    )
  }

  const getScoreColor = (score) => {
    if (score >= 75) return '#10b981'
    if (score >= 50) return '#f59e0b'
    return '#ef4444'
  }

  const getScoreLabel = (score) => {
    if (score >= 75) return 'Strong Match'
    if (score >= 50) return 'Moderate Match'
    return 'Weak Match'
  }

  const handleCopyResume = () => {
    navigator.clipboard.writeText(currentReport.resumeMarkdown || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleGenerateResume = async () => {
    await generateImprovedResume(currentReport._id)
    setShowResume(true)
    setActiveTab('resume')
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Target },
    { id: 'gaps', label: 'Skill Gaps', icon: AlertTriangle },
    { id: 'technical', label: 'Technical Q&A', icon: Code2 },
    { id: 'behavioral', label: 'Behavioral Q&A', icon: MessageSquare },
    { id: 'plan', label: 'Prep Plan', icon: Calendar },
  ]

  if (currentReport.resumeMarkdown) {
    tabs.push({ id: 'resume', label: 'Improved Resume', icon: FileText })
  }

  return (
    <div className="report">
      <div className="report__container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="report__header"
        >
          <button onClick={() => navigate('/dashboard')} className="report__back">
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="report__title-section">
            <h1 className="report__title">{currentReport.title}</h1>
            <div className="report__meta">
              <span className="report__date">
                {new Date(currentReport.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="report__score-card"
        >
          <div className="report__score-main">
            <div 
              className="report__score-ring"
              style={{ '--score-color': getScoreColor(currentReport.matchScore) }}
            >
              <svg viewBox="0 0 120 120">
                <circle className="report__score-ring-bg" cx="60" cy="60" r="52" />
                <circle 
                  className="report__score-ring-fill" 
                  cx="60" 
                  cy="60" 
                  r="52"
                  style={{
                    strokeDasharray: `${2 * Math.PI * 52}`,
                    strokeDashoffset: `${2 * Math.PI * 52 * (1 - currentReport.matchScore / 100)}`
                  }}
                />
              </svg>
              <div className="report__score-value">
                <span>{currentReport.matchScore}</span>
                <small>%</small>
              </div>
            </div>
            <div className="report__score-info">
              <h2 className="report__score-label">{getScoreLabel(currentReport.matchScore)}</h2>
              <p className="report__score-desc">
                {currentReport.matchScore >= 75 
                  ? 'Your resume aligns well with this role. Focus on refining specific skills.'
                  : currentReport.matchScore >= 50
                  ? 'You have a solid foundation. Address the identified gaps to improve your chances.'
                  : 'Significant gaps detected. Use the preparation plan to build missing skills.'
                }
              </p>
              {!currentReport.resumeMarkdown && (
                <button 
                  onClick={handleGenerateResume}
                  className="btn-primary report__generate-btn"
                  disabled={generatingResume}
                >
                  {generatingResume ? (
                    <><div className="spinner" /> Generating...</>
                  ) : (
                    <><Sparkles size={16} /> Generate Improved Resume</>
                  )}
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="report__tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`report__tab ${activeTab === tab.id ? 'active' : ''}`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="report__content"
            >
              <div className="report__overview-grid">
                <div className="report__overview-card">
                  <div className="report__overview-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171' }}>
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <span className="report__overview-value">{currentReport.skillGaps?.length || 0}</span>
                    <span className="report__overview-label">Skill Gaps Identified</span>
                  </div>
                </div>
                <div className="report__overview-card">
                  <div className="report__overview-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa' }}>
                    <Code2 size={20} />
                  </div>
                  <div>
                    <span className="report__overview-value">{currentReport.technicalQuestions?.length || 0}</span>
                    <span className="report__overview-label">Technical Questions</span>
                  </div>
                </div>
                <div className="report__overview-card">
                  <div className="report__overview-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#a78bfa' }}>
                    <MessageSquare size={20} />
                  </div>
                  <div>
                    <span className="report__overview-value">{currentReport.behavioralQuestions?.length || 0}</span>
                    <span className="report__overview-label">Behavioral Questions</span>
                  </div>
                </div>
                <div className="report__overview-card">
                  <div className="report__overview-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399' }}>
                    <Calendar size={20} />
                  </div>
                  <div>
                    <span className="report__overview-value">{currentReport.preparationPlan?.length || 0}</span>
                    <span className="report__overview-label">Day Prep Plan</span>
                  </div>
                </div>
              </div>

              {/* Top Gaps Preview */}
              <div className="report__section">
                <h3 className="report__section-title">
                  <AlertTriangle size={18} />
                  Top Skill Gaps
                </h3>
                <div className="report__gaps-list">
                  {currentReport.skillGaps?.slice(0, 4).map((gap, i) => (
                    <div key={i} className="report__gap-item">
                      <div className="report__gap-header">
                        <span className="report__gap-name">{gap.skill}</span>
                        <span className={`badge badge--${gap.severity.toLowerCase()}`}>
                          {gap.severity}
                        </span>
                      </div>
                      <p className="report__gap-desc">{gap.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* SKILL GAPS TAB */}
          {activeTab === 'gaps' && (
            <motion.div
              key="gaps"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="report__content"
            >
              <div className="report__section">
                <h3 className="report__section-title">
                  <AlertTriangle size={18} />
                  Identified Skill Gaps
                </h3>
                <p className="report__section-desc">
                  These are the skills and knowledge areas where your resume doesn't fully align with the job requirements.
                </p>
                <div className="report__gaps-full">
                  {currentReport.skillGaps?.map((gap, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="report__gap-card"
                    >
                      <div className="report__gap-card-header">
                        <div className="report__gap-card-num">{String(i + 1).padStart(2, '0')}</div>
                        <div className="report__gap-card-info">
                          <h4 className="report__gap-card-name">{gap.skill}</h4>
                          <span className={`badge badge--${gap.severity.toLowerCase()}`}>
                            {gap.severity} Priority
                          </span>
                        </div>
                      </div>
                      <p className="report__gap-card-desc">{gap.description}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TECHNICAL Q&A TAB */}
          {activeTab === 'technical' && (
            <motion.div
              key="technical"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="report__content"
            >
              <div className="report__section">
                <h3 className="report__section-title">
                  <Code2 size={18} />
                  Technical Interview Questions
                </h3>
                <p className="report__section-desc">
                  Practice these questions tailored to your experience level and the role requirements.
                </p>
                <div className="report__questions">
                  {currentReport.technicalQuestions?.map((q, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="report__question"
                    >
                      <button
                        onClick={() => setExpandedQuestion(expandedQuestion === i ? null : i)}
                        className="report__question-header"
                      >
                        <div className="report__question-main">
                          <span className="report__question-num">{String(i + 1).padStart(2, '0')}</span>
                          <span className="report__question-text">{q.question}</span>
                        </div>
                        <div className="report__question-badges">
                          <span className={`difficulty difficulty--${q.difficulty?.toLowerCase() || 'medium'}`}>
                            {q.difficulty || 'Medium'}
                          </span>
                          {expandedQuestion === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </button>

                      <AnimatePresence>
                        {expandedQuestion === i && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="report__question-body"
                          >
                            <div className="report__question-block">
                              <div className="report__question-block-header">
                                <Lightbulb size={14} />
                                <span>Why they ask this</span>
                              </div>
                              <p>{q.intention}</p>
                            </div>
                            <div className="report__question-block report__question-block--answer">
                              <div className="report__question-block-header">
                                <BookOpen size={14} />
                                <span>Suggested Answer</span>
                              </div>
                              <p>{q.answer}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* BEHAVIORAL Q&A TAB */}
          {activeTab === 'behavioral' && (
            <motion.div
              key="behavioral"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="report__content"
            >
              <div className="report__section">
                <h3 className="report__section-title">
                  <MessageSquare size={18} />
                  Behavioral Interview Questions
                </h3>
                <p className="report__section-desc">
                  Use the STAR method (Situation, Task, Action, Result) when answering these questions.
                </p>
                <div className="report__questions">
                  {currentReport.behavioralQuestions?.map((q, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="report__question"
                    >
                      <button
                        onClick={() => setExpandedQuestion(`b${i}` === expandedQuestion ? null : `b${i}`)}
                        className="report__question-header"
                      >
                        <div className="report__question-main">
                          <span className="report__question-num">{String(i + 1).padStart(2, '0')}</span>
                          <span className="report__question-text">{q.question}</span>
                        </div>
                        {`b${i}` === expandedQuestion ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>

                      <AnimatePresence>
                        {`b${i}` === expandedQuestion && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="report__question-body"
                          >
                            <div className="report__question-block">
                              <div className="report__question-block-header">
                                <Lightbulb size={14} />
                                <span>What they're assessing</span>
                              </div>
                              <p>{q.intention}</p>
                            </div>
                            <div className="report__question-block report__question-block--answer">
                              <div className="report__question-block-header">
                                <BookOpen size={14} />
                                <span>Suggested Response</span>
                              </div>
                              <p>{q.answer}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* PREP PLAN TAB */}
          {activeTab === 'plan' && (
            <motion.div
              key="plan"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="report__content"
            >
              <div className="report__section">
                <h3 className="report__section-title">
                  <Calendar size={18} />
                  7-Day Preparation Roadmap
                </h3>
                <p className="report__section-desc">
                  Follow this day-by-day plan to systematically address your skill gaps and prepare for the interview.
                </p>
                <div className="report__plan">
                  {currentReport.preparationPlan?.map((day, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className={`report__day ${expandedDay === i ? 'active' : ''}`}
                    >
                      <button
                        onClick={() => setExpandedDay(expandedDay === i ? -1 : i)}
                        className="report__day-header"
                      >
                        <div className="report__day-badge">Day {day.day}</div>
                        <span className="report__day-focus">{day.focus}</span>
                        {expandedDay === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>

                      <AnimatePresence>
                        {expandedDay === i && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="report__day-body"
                          >
                            <div className="report__day-section">
                              <h4 className="report__day-section-title">Tasks</h4>
                              <ul className="report__day-tasks">
                                {day.tasks?.map((task, j) => (
                                  <li key={j} className="report__day-task">
                                    <Check size={14} className="report__day-task-icon" />
                                    {task}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            {day.resources?.length > 0 && (
                              <div className="report__day-section">
                                <h4 className="report__day-section-title">Resources</h4>
                                <ul className="report__day-resources">
                                  {day.resources?.map((resource, j) => (
                                    <li key={j} className="report__day-resource">
                                      <BookOpen size={14} />
                                      {resource}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* RESUME TAB */}
          {activeTab === 'resume' && currentReport.resumeMarkdown && (
            <motion.div
              key="resume"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="report__content"
            >
              <div className="report__section">
                <div className="report__section-header-row">
                  <h3 className="report__section-title">
                    <FileText size={18} />
                    Your Improved Resume
                  </h3>
                  <div className="report__resume-actions">
                    <button onClick={handleCopyResume} className="btn-secondary report__resume-btn">
                      {copied ? <><Check size={16} /> Copied!</> : <><Copy size={16} /> Copy</>}
                    </button>
                  </div>
                </div>

                {currentReport.generatedResume && (
                  <div className="report__resume-summary">
                    <Sparkles size={16} />
                    <p>{currentReport.generatedResume}</p>
                  </div>
                )}

                <div className="report__resume-content">
                  <ReactMarkdown>{currentReport.resumeMarkdown}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Report
