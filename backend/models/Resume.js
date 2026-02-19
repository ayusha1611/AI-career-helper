const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  originalText: {
    type: String,
    required: true
  },
  parsedData: {
    contactInfo: {
      name: String,
      email: String,
      phone: String,
      location: String,
      linkedIn: String,
      github: String
    },
    summary: String,
    skills: [String],
    experience: [{
      title: String,
      company: String,
      location: String,
      startDate: String,
      endDate: String,
      description: String,
      achievements: [String]
    }],
    education: [{
      degree: String,
      institution: String,
      location: String,
      graduationDate: String,
      gpa: String
    }],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      link: String
    }],
    certifications: [{
      name: String,
      issuer: String,
      date: String
    }]
  },
  atsScore: {
    score: Number,
    suggestions: [String],
    strengths: [String],
    weaknesses: [String]
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Resume', resumeSchema);
