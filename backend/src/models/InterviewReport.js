import mongoose from 'mongoose';

const interviewReportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  resume: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  matchScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  skillGaps: [{
    skill: { type: String, required: true },
    severity: { type: String, enum: ['High', 'Medium', 'Low'], required: true },
    description: { type: String, default: '' }
  }],
  technicalQuestions: [{
    question: { type: String, required: true },
    intention: { type: String, required: true },
    answer: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' }
  }],
  behavioralQuestions: [{
    question: { type: String, required: true },
    intention: { type: String, required: true },
    answer: { type: String, required: true }
  }],
  preparationPlan: [{
    day: { type: Number, required: true },
    focus: { type: String, required: true },
    tasks: [{ type: String }],
    resources: [{ type: String }]
  }],
  generatedResume: {
    type: String,
    default: null
  },
  resumeMarkdown: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
interviewReportSchema.index({ user: 1, createdAt: -1 });

const InterviewReport = mongoose.model('InterviewReport', interviewReportSchema);
export default InterviewReport;
