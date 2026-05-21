import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  FileSearch, 
  Clock, 
  ArrowRight, 
  TrendingUp,
  BarChart3,
  Sparkles
} from 'lucide-react'
import { useInterview } from '../context/InterviewContext'
import './Dashboard.scss'

const Dashboard = () => {
  const { reports, fetchReports } = useInterview()

  useEffect(() => {
    fetchReports()
  }, [])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getScoreColor = (score) => {
    if (score >= 75) return '#10b981'
    if (score >= 50) return '#f59e0b'
    return '#ef4444'
  }

  return (
    <div className="dashboard">
      <div className="dashboard__container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="dashboard__header"
        >
          <div>
            <h1 className="dashboard__title">Dashboard</h1>
            <p className="dashboard__subtitle">
              {reports.length > 0 
                ? `You have ${reports.length} interview analysis${reports.length > 1 ? 'es' : ''}`
                : 'Start by analyzing your first resume'
              }
            </p>
          </div>
          <Link to="/analyze" className="btn-primary">
            <FileSearch size={18} />
            New Analysis
          </Link>
        </motion.div>

        {/* Stats */}
        {reports.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="dashboard__stats"
          >
            <div className="dashboard__stat">
              <div className="dashboard__stat-icon">
                <BarChart3 size={20} />
              </div>
              <div>
                <span className="dashboard__stat-value">{reports.length}</span>
                <span className="dashboard__stat-label">Total Analyses</span>
              </div>
            </div>
            <div className="dashboard__stat">
              <div className="dashboard__stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399' }}>
                <TrendingUp size={20} />
              </div>
              <div>
                <span className="dashboard__stat-value">
                  {Math.round(reports.reduce((acc, r) => acc + r.matchScore, 0) / reports.length)}%
                </span>
                <span className="dashboard__stat-label">Avg Match Score</span>
              </div>
            </div>
            <div className="dashboard__stat">
              <div className="dashboard__stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24' }}>
                <Sparkles size={20} />
              </div>
              <div>
                <span className="dashboard__stat-value">
                  {reports.filter(r => r.generatedResume).length}
                </span>
                <span className="dashboard__stat-label">Resumes Built</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Reports Grid */}
        {reports.length > 0 ? (
          <div className="dashboard__grid">
            {reports.map((report, i) => (
              <motion.div
                key={report._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <Link to={`/report/${report._id}`} className="dashboard__card">
                  <div className="dashboard__card-top">
                    <h3 className="dashboard__card-title">{report.title}</h3>
                    <div 
                      className="dashboard__card-score"
                      style={{ color: getScoreColor(report.matchScore) }}
                    >
                      {report.matchScore}%
                    </div>
                  </div>

                  <div className="dashboard__card-meta">
                    <span className="dashboard__card-date">
                      <Clock size={14} />
                      {formatDate(report.createdAt)}
                    </span>
                    <span className="dashboard__card-gaps">
                      {report.skillGaps?.length || 0} skill gaps
                    </span>
                  </div>

                  <div className="dashboard__card-footer">
                    <span className="dashboard__card-action">
                      View Report <ArrowRight size={14} />
                    </span>
                    {report.generatedResume && (
                      <span className="dashboard__card-badge">Resume Ready</span>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="dashboard__empty"
          >
            <div className="dashboard__empty-icon">
              <FileSearch size={40} />
            </div>
            <h3 className="dashboard__empty-title">No analyses yet</h3>
            <p className="dashboard__empty-desc">
              Upload your resume and a job description to get your first AI-powered interview report.
            </p>
            <Link to="/analyze" className="btn-primary">
              <Sparkles size={18} />
              Start Your First Analysis
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
