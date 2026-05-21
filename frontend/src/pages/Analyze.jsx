import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import { 
  Upload, 
  FileText, 
  X, 
  Sparkles, 
  ArrowRight,
  Briefcase,
  AlertCircle
} from 'lucide-react'
import { useInterview } from '../context/InterviewContext'
import './Analyze.scss'

const Analyze = () => {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const { generateReport, generating } = useInterview()
  const navigate = useNavigate()

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !jobDescription.trim()) return

    const result = await generateReport(file, jobDescription)
    if (result.success && result.report?._id) {
      navigate(`/report/${result.report._id}`)
    }
  }

  const removeFile = () => setFile(null)

  const sampleJD = `We are looking for a Senior Full Stack Engineer to join our growing team. 

Requirements:
- 5+ years of experience with React, Node.js, and TypeScript
- Strong understanding of system design and microservices architecture
- Experience with cloud platforms (AWS/GCP/Azure)
- Proficiency in database design (PostgreSQL, MongoDB, Redis)
- Experience with CI/CD pipelines and Docker/Kubernetes
- Strong problem-solving skills and ability to work in agile environments
- Excellent communication and leadership skills

Nice to have:
- Experience with GraphQL and Apollo
- Knowledge of machine learning fundamentals
- Open source contributions
- Experience mentoring junior developers`

  const fillSample = () => setJobDescription(sampleJD)

  return (
    <div className="analyze">
      <div className="analyze__container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="analyze__header"
        >
          <div className="analyze__badge">
            <Sparkles size={14} />
            <span>AI-Powered Analysis</span>
          </div>
          <h1 className="analyze__title">Analyze Your Resume</h1>
          <p className="analyze__subtitle">
            Upload your resume and paste a job description to get a complete interview strategy.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          onSubmit={handleSubmit}
          className="analyze__form"
        >
          {/* File Upload */}
          <div className="analyze__section">
            <label className="analyze__label">
              <Upload size={16} />
              Upload Resume (PDF)
            </label>

            {!file ? (
              <div
                {...getRootProps()}
                className={`analyze__dropzone ${isDragActive ? 'active' : ''}`}
              >
                <input {...getInputProps()} />
                <div className="analyze__dropzone-icon">
                  <FileText size={32} />
                </div>
                <p className="analyze__dropzone-text">
                  {isDragActive 
                    ? 'Drop your resume here...' 
                    : 'Drag & drop your PDF resume, or click to browse'
                  }
                </p>
                <span className="analyze__dropzone-hint">Maximum file size: 5MB</span>
              </div>
            ) : (
              <div className="analyze__file">
                <div className="analyze__file-info">
                  <FileText size={20} className="analyze__file-icon" />
                  <div>
                    <span className="analyze__file-name">{file.name}</span>
                    <span className="analyze__file-size">
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
                <button type="button" onClick={removeFile} className="analyze__file-remove">
                  <X size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Job Description */}
          <div className="analyze__section">
            <div className="analyze__label-row">
              <label className="analyze__label">
                <Briefcase size={16} />
                Job Description
              </label>
              <button type="button" onClick={fillSample} className="analyze__sample-btn">
                Use Sample
              </button>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              className="analyze__textarea"
              rows={10}
              required
            />
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            className="btn-primary analyze__submit"
            disabled={!file || !jobDescription.trim() || generating}
          >
            {generating ? (
              <>
                <div className="spinner" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Interview Report
                <ArrowRight size={18} />
              </>
            )}
          </button>

          {generating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="analyze__loading"
            >
              <AlertCircle size={16} />
              <span>This may take 15-30 seconds. Our AI is carefully analyzing your resume against the job description.</span>
            </motion.div>
          )}
        </motion.form>
      </div>
    </div>
  )
}

export default Analyze
