const express = require('express');
const router = express.Router();
const InterviewSession = require('../models/InterviewSession');
const auth = require('../middleware/auth');
const openaiService = require('../utils/openai');

// Start new interview session
router.post('/start', auth, async (req, res) => {
  try {
    const { jobRole, difficulty } = req.body;

    if (!jobRole) {
      return res.status(400).json({ error: 'Job role is required' });
    }

    // Generate interview questions
    const questions = await openaiService.generateInterviewQuestions(
      jobRole,
      difficulty || 'Medium',
      5
    );

    // Create new session
    const session = new InterviewSession({
      userId: req.userId,
      jobRole,
      difficulty: difficulty || 'Medium',
      questions: questions.map(q => ({ question: q }))
    });

    await session.save();

    res.status(201).json({
      sessionId: session._id,
      jobRole: session.jobRole,
      difficulty: session.difficulty,
      questions: session.questions.map(q => ({ question: q.question }))
    });
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ error: 'Failed to start interview session' });
  }
});

// Submit answer for a question
router.post('/answer', auth, async (req, res) => {
  try {
    const { sessionId, questionIndex, answer } = req.body;

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: req.userId
    });

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found' });
    }

    if (questionIndex >= session.questions.length) {
      return res.status(400).json({ error: 'Invalid question index' });
    }

    // Evaluate answer using OpenAI
    const evaluation = await openaiService.evaluateAnswer(
      session.questions[questionIndex].question,
      answer,
      session.jobRole
    );

    // Update question with answer and feedback
    session.questions[questionIndex].userAnswer = answer;
    session.questions[questionIndex].feedback = evaluation.feedback;
    session.questions[questionIndex].score = evaluation.score;

    await session.save();

    res.json({
      questionIndex,
      evaluation: {
        score: evaluation.score,
        feedback: evaluation.feedback,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements
      }
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: 'Failed to submit answer' });
  }
});

// Complete interview session
router.post('/complete', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: req.userId
    });

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found' });
    }

    // Calculate overall score
    const answeredQuestions = session.questions.filter(q => q.score !== undefined);
    const overallScore = answeredQuestions.length > 0
      ? answeredQuestions.reduce((sum, q) => sum + q.score, 0) / answeredQuestions.length
      : 0;

    // Generate overall feedback
    let overallFeedback = '';
    if (overallScore >= 8) {
      overallFeedback = 'Excellent performance! You demonstrated strong knowledge and communication skills.';
    } else if (overallScore >= 6) {
      overallFeedback = 'Good performance! There are some areas for improvement, but you showed solid understanding.';
    } else if (overallScore >= 4) {
      overallFeedback = 'Fair performance. Focus on providing more detailed answers and demonstrating deeper knowledge.';
    } else {
      overallFeedback = 'Needs improvement. Review the feedback for each question and practice more.';
    }

    session.overallScore = overallScore;
    session.overallFeedback = overallFeedback;
    session.completedAt = new Date();

    await session.save();

    res.json({
      overallScore,
      overallFeedback,
      questions: session.questions
    });
  } catch (error) {
    console.error('Complete interview error:', error);
    res.status(500).json({ error: 'Failed to complete interview' });
  }
});

// Get all interview sessions for user
router.get('/sessions', auth, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.userId })
      .sort({ startedAt: -1 })
      .select('-questions.userAnswer -questions.feedback');

    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch interview sessions' });
  }
});

// Get specific interview session
router.get('/sessions/:id', auth, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found' });
    }

    res.json(session);
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Failed to fetch interview session' });
  }
});

module.exports = router;
