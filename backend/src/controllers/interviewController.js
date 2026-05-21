import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import InterviewReport from '../models/InterviewReport.js';
import { generateInterviewReport, generateResume } from '../services/aiService.js';

// @desc    Generate interview report
// @route   POST /api/interview
// @access  Private
export const generateReport = async (req, res, next) => {
  try {
    const { jobDescription } = req.body;

    if (!jobDescription) {
      return res.status(400).json({ success: false, message: 'Job description is required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Resume PDF is required' });
    }

    // Extract text from PDF
    let resumeText;
    try {
      const parser = new pdfParse.PDFParse({ data: req.file.buffer });
      const textResult = await parser.getText();
      resumeText = textResult.text;

      if (!resumeText || resumeText.trim().length < 50) {
        return res.status(400).json({ 
          success: false,
          message: 'Could not extract sufficient text from PDF. Please ensure the PDF contains selectable text.' 
        });
      }
    } catch (error) {
      console.error('PDF Parse Error:', error);
      return res.status(400).json({ 
        success: false, 
        message: 'Failed to parse PDF. Please upload a valid PDF file.' 
      });
    }

    // Generate AI report
    const aiReport = await generateInterviewReport(resumeText, jobDescription);

    // Save to database
    const report = await InterviewReport.create({
      user: req.user.id,
      jobDescription,
      resume: resumeText,
      title: aiReport.title,
      matchScore: aiReport.matchScore,
      skillGaps: aiReport.skillGaps,
      technicalQuestions: aiReport.technicalQuestions,
      behavioralQuestions: aiReport.behavioralQuestions,
      preparationPlan: aiReport.preparationPlan
    });

    res.status(201).json({
      success: true,
      message: 'Interview report generated successfully',
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate improved resume
// @route   POST /api/interview/:id/resume
// @access  Private
export const generateImprovedResume = async (req, res, next) => {
  try {
    const report = await InterviewReport.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const aiResume = await generateResume(
      report.resume,
      report.skillGaps,
      report.jobDescription
    );

    report.generatedResume = aiResume.summary;
    report.resumeMarkdown = aiResume.resumeMarkdown;
    await report.save();

    res.json({
      success: true,
      message: 'Resume generated successfully',
      resumeMarkdown: aiResume.resumeMarkdown,
      summary: aiResume.summary,
      keyAdditions: aiResume.keyAdditions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reports for user
// @route   GET /api/interview
// @access  Private
export const getReports = async (req, res, next) => {
  try {
    const reports = await InterviewReport.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select('-resume -jobDescription');

    res.json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single report
// @route   GET /api/interview/:id
// @access  Private
export const getReport = async (req, res, next) => {
  try {
    const report = await InterviewReport.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({
      success: true,
      report
    });
  } catch (error) {
    next(error);
  }
};
