import { createContext, useState, useContext } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true
})

const InterviewContext = createContext()

export const InterviewProvider = ({ children }) => {
  const [report, setReport] = useState(null)
  const [reports, setReports] = useState([])
  const [generating, setGenerating] = useState(false)
  const [generatingResume, setGeneratingResume] = useState(false)

  const generateReport = async (file, jobDescription) => {
    setGenerating(true)
    try {
      const formData = new FormData()
      formData.append('resume', file)
      formData.append('jobDescription', jobDescription)

      const { data } = await api.post('/interview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (data.success) {
        setReport(data.report)
        toast.success('Interview report generated!')
        return { success: true, report: data.report }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate report'
      toast.error(message)
      return { success: false, message }
    } finally {
      setGenerating(false)
    }
  }

  const generateImprovedResume = async (reportId) => {
    setGeneratingResume(true)
    try {
      const { data } = await api.post(`/interview/${reportId}/resume`)
      if (data.success) {
        setReport(prev => prev ? { ...prev, generatedResume: data.summary, resumeMarkdown: data.resumeMarkdown } : null)
        toast.success('Improved resume generated!')
        return { success: true, data }
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate resume'
      toast.error(message)
      return { success: false, message }
    } finally {
      setGeneratingResume(false)
    }
  }

  const fetchReports = async () => {
    try {
      const { data } = await api.get('/interview')
      if (data.success) {
        setReports(data.reports)
      }
    } catch (error) {
      toast.error('Failed to load reports')
    }
  }

  const fetchReport = async (id) => {
    try {
      const { data } = await api.get(`/interview/${id}`)
      if (data.success) {
        setReport(data.report)
        return data.report
      }
    } catch (error) {
      toast.error('Failed to load report')
    }
  }

  const clearReport = () => setReport(null)

  return (
    <InterviewContext.Provider value={{
      report,
      reports,
      generating,
      generatingResume,
      generateReport,
      generateImprovedResume,
      fetchReports,
      fetchReport,
      clearReport,
      setReport
    }}>
      {children}
    </InterviewContext.Provider>
  )
}

export const useInterview = () => {
  const context = useContext(InterviewContext)
  if (!context) throw new Error('useInterview must be used within InterviewProvider')
  return context
}

export default InterviewContext
