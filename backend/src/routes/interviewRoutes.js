import express from 'express';
import multer from 'multer';
import { protect } from '../middlewares/authMiddleware.js';
import { 
  generateReport, 
  getReports, 
  getReport, 
  generateImprovedResume 
} from '../controllers/interviewController.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

router.post('/', protect, upload.single('resume'), generateReport);
router.get('/', protect, getReports);
router.get('/:id', protect, getReport);
router.post('/:id/resume', protect, generateImprovedResume);

export default router;
