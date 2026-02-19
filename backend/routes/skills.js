const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Resume = require('../models/Resume');

// Get user's extracted skills from all resumes
router.get('/my-skills', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.userId });
    
    // Aggregate all skills
    const allSkills = new Set();
    resumes.forEach(resume => {
      if (resume.parsedData && resume.parsedData.skills) {
        resume.parsedData.skills.forEach(skill => allSkills.add(skill));
      }
    });

    res.json({ skills: Array.from(allSkills) });
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
});

module.exports = router;
