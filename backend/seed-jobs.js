#!/usr/bin/env node

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const Job = require('./models/Job');

const sampleJobs = [
  {
    title: 'Senior Full Stack Developer',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    type: 'Full-time',
    description: 'We are looking for an experienced Full Stack Developer to join our growing team.',
    requirements: [
      '5+ years of experience in web development',
      'Strong knowledge of JavaScript, React, and Node.js',
      'Experience with MongoDB or other NoSQL databases'
    ],
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express.js', 'AWS', 'TypeScript'],
    salary: { min: 120000, max: 180000, currency: 'USD' },
    isActive: true
  },
  {
    title: 'Frontend Developer',
    company: 'Digital Solutions Ltd',
    location: 'Remote',
    type: 'Remote',
    description: 'Join our team to build beautiful and responsive user interfaces.',
    requirements: [
      '3+ years of frontend development',
      'Expert in React and Next.js',
      'Strong CSS skills'
    ],
    skills: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'Tailwind', 'HTML', 'CSS'],
    salary: { min: 80000, max: 130000, currency: 'USD' },
    isActive: true
  },
  {
    title: 'Backend Engineer',
    company: 'CloudBase Systems',
    location: 'New York, NY',
    type: 'Full-time',
    description: 'Build scalable backend systems and APIs.',
    requirements: [
      '4+ years of backend development',
      'Proficiency in Node.js and Express.js',
      'Database design experience'
    ],
    skills: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Docker', 'REST API'],
    salary: { min: 110000, max: 160000, currency: 'USD' },
    isActive: true
  },
  {
    title: 'Machine Learning Engineer',
    company: 'AI Innovations',
    location: 'Boston, MA',
    type: 'Full-time',
    description: 'Develop and deploy machine learning models.',
    requirements: [
      'Strong Python programming',
      'Experience with TensorFlow or PyTorch',
      'Understanding of ML algorithms'
    ],
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'AWS'],
    salary: { min: 130000, max: 200000, currency: 'USD' },
    isActive: true
  },
  {
    title: 'DevOps Engineer',
    company: 'Infrastructure Pro',
    location: 'Austin, TX',
    type: 'Full-time',
    description: 'Manage and optimize cloud infrastructure.',
    requirements: [
      'Experience with AWS/Azure/GCP',
      'Strong knowledge of CI/CD',
      'Container orchestration'
    ],
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'Linux', 'Git'],
    salary: { min: 115000, max: 170000, currency: 'USD' },
    isActive: true
  }
];

async function seedJobs() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-career-assistant');
    console.log('✅ MongoDB Connected\n');

    // Clear existing jobs
    console.log('🗑️  Clearing existing jobs...');
    const deleteResult = await Job.deleteMany({});
    console.log(`   Deleted ${deleteResult.deletedCount} jobs\n`);

    // Insert sample jobs
    console.log('📝 Inserting sample jobs...');
    const insertedJobs = await Job.insertMany(sampleJobs);
    console.log(`✅ Inserted ${insertedJobs.length} jobs:\n`);

    insertedJobs.forEach((job, index) => {
      console.log(`   ${index + 1}. ${job.title} at ${job.company}`);
    });

    // Verify jobs were inserted
    console.log('\n🔍 Verifying jobs in database...');
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ isActive: true });
    
    console.log(`   Total jobs: ${totalJobs}`);
    console.log(`   Active jobs: ${activeJobs}`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n💡 Tip: Restart your backend server to load the new jobs.');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedJobs();
