const express = require('express');
const router = express.Router();
const multer = require('multer');
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');
const resumeParser = require('../utils/resumeParser');
const openaiService = require('../utils/openai');

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, and TXT allowed'));
    }
  }
});

// Upload and parse resume
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Extract text from resume
    const resumeText = await resumeParser.extractText(req.file);

    // Parse resume using OpenAI
    const parsedData = await openaiService.parseResume(resumeText);

    // Analyze ATS compatibility
    const atsScore = await openaiService.analyzeATSCompatibility(resumeText);

    // Save to database
    const resume = new Resume({
      userId: req.userId,
      fileName: req.file.originalname,
      originalText: resumeText,
      parsedData,
      atsScore
    });

    await resume.save();

    res.status(201).json({
      message: 'Resume uploaded and parsed successfully',
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        parsedData: resume.parsedData,
        atsScore: resume.atsScore
      }
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: error.message || 'Failed to upload resume' });
  }
});

// Get all resumes for user
router.get('/', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.userId })
      .sort({ uploadedAt: -1 })
      .select('-originalText');

    res.json(resumes);
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
});

// Get specific resume
router.get('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json(resume);
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
});

// Re-analyze ATS score for specific job
router.post('/:id/analyze', auth, async (req, res) => {
  try {
    const { jobDescription } = req.body;

    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Re-analyze with job description
    const atsScore = await openaiService.analyzeATSCompatibility(
      resume.originalText,
      jobDescription
    );

    resume.atsScore = atsScore;
    await resume.save();

    res.json({
      message: 'ATS analysis updated',
      atsScore
    });
  } catch (error) {
    console.error('ATS analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze ATS compatibility' });
  }
});

// Delete resume
router.delete('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ error: 'Failed to delete resume' });
  }
});

module.exports = router;
