const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');
const openaiService = require('../utils/openai');

// Get all jobs
router.get('/', auth, async (req, res) => {
  try {
    const { type, location, search } = req.query;
    
    const query = { isActive: true };
    
    if (type) query.type = type;
    if (location) query.location = new RegExp(location, 'i');
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const jobs = await Job.find(query).sort({ postedDate: -1 });
    console.log(`Found ${jobs.length} jobs`);
    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// Get job by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// Match jobs to user's resume
router.post('/match', auth, async (req, res) => {
  try {
    const { resumeId } = req.body;

    console.log('Matching jobs for resume:', resumeId);

    // Get user's resume
    const resume = await Resume.findOne({
      _id: resumeId,
      userId: req.userId
    });

    if (!resume) {
      console.log('Resume not found');
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Get all active jobs
    const jobs = await Job.find({ isActive: true }).limit(20);

    console.log(`Found ${jobs.length} jobs for matching`);

    if (jobs.length === 0) {
      return res.json({ matches: [] });
    }

    // Extract user skills
    const userSkills = resume.parsedData?.skills || [];
    
    console.log('User skills:', userSkills);

    if (userSkills.length === 0) {
      // If no skills extracted, return all jobs with basic info
      return res.json({
        matches: jobs.map(job => ({
          job: job,
          matchScore: 50,
          matchedSkills: [],
          missingSkills: job.skills || [],
          reasoning: 'Upload a resume with skills to get better matches'
        }))
      });
    }

    // Match jobs using AI service (with fallback)
    const jobsData = jobs.map(job => ({
      id: job._id.toString(),
      title: job.title,
      company: job.company,
      skills: job.skills || [],
      requirements: job.requirements || [],
      description: job.description
    }));

    console.log('Calling AI matching service...');
    const matches = await openaiService.matchJobs(userSkills, jobsData);

    console.log(`AI returned ${matches.length} matches`);

    // Enhance matches with full job data
    const enrichedMatches = matches.map(match => {
      const job = jobs.find(j => j._id.toString() === match.jobId.toString());
      
      if (!job) {
        console.log('Warning: Could not find job for match:', match.jobId);
        return null;
      }

      return {
        matchScore: match.matchScore || 0,
        matchedSkills: match.matchedSkills || [],
        missingSkills: match.missingSkills || [],
        reasoning: match.reasoning || '',
        job: job
      };
    }).filter(match => match !== null)
      .sort((a, b) => b.matchScore - a.matchScore);

    console.log(`Returning ${enrichedMatches.length} enriched matches`);

    res.json({ matches: enrichedMatches });
  } catch (error) {
    console.error('Job matching error:', error);
    res.status(500).json({ error: 'Failed to match jobs', message: error.message });
  }
});

// Create job (admin/demo functionality)
router.post('/', auth, async (req, res) => {
  try {
    const job = new Job(req.body);
    await job.save();
    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

module.exports = router;
