const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Job = require('./models/Job');

dotenv.config();

const sampleJobs = [
  {
    title: 'Senior Full Stack Developer',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    type: 'Full-time',
    description: 'We are looking for an experienced Full Stack Developer to join our growing team. You will work on cutting-edge web applications using modern technologies.',
    requirements: [
      '5+ years of experience in web development',
      'Strong knowledge of JavaScript, React, and Node.js',
      'Experience with MongoDB or other NoSQL databases',
      'Familiarity with cloud platforms (AWS, Azure, or GCP)'
    ],
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express.js', 'AWS', 'TypeScript', 'REST API'],
    salary: { min: 120000, max: 180000, currency: 'USD' }
  },
  {
    title: 'Frontend Developer',
    company: 'Digital Solutions Ltd',
    location: 'Remote',
    type: 'Remote',
    description: 'Join our team to build beautiful and responsive user interfaces for our SaaS products.',
    requirements: [
      '3+ years of frontend development experience',
      'Expert in React and Next.js',
      'Strong CSS skills (Tailwind preferred)',
      'Experience with state management (Redux, Context API)'
    ],
    skills: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'Tailwind', 'HTML', 'CSS', 'Redux'],
    salary: { min: 80000, max: 130000, currency: 'USD' }
  },
  {
    title: 'Backend Engineer',
    company: 'CloudBase Systems',
    location: 'New York, NY',
    type: 'Full-time',
    description: 'Build scalable backend systems and APIs for our enterprise clients.',
    requirements: [
      '4+ years of backend development',
      'Proficiency in Node.js and Express.js',
      'Database design experience',
      'Understanding of microservices architecture'
    ],
    skills: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Microservices', 'Docker', 'Kubernetes', 'REST API'],
    salary: { min: 110000, max: 160000, currency: 'USD' }
  },
  {
    title: 'DevOps Engineer',
    company: 'Infrastructure Pro',
    location: 'Austin, TX',
    type: 'Full-time',
    description: 'Manage and optimize our cloud infrastructure and deployment pipelines.',
    requirements: [
      'Experience with AWS/Azure/GCP',
      'Strong knowledge of CI/CD pipelines',
      'Container orchestration (Docker, Kubernetes)',
      'Infrastructure as Code (Terraform, CloudFormation)'
    ],
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'Terraform', 'Linux', 'Git'],
    salary: { min: 115000, max: 170000, currency: 'USD' }
  },
  {
    title: 'Machine Learning Engineer',
    company: 'AI Innovations',
    location: 'Boston, MA',
    type: 'Full-time',
    description: 'Develop and deploy machine learning models for various AI applications.',
    requirements: [
      'Strong Python programming skills',
      'Experience with TensorFlow or PyTorch',
      'Understanding of ML algorithms and statistics',
      'Experience deploying ML models to production'
    ],
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'NLP', 'OpenAI', 'AWS'],
    salary: { min: 130000, max: 200000, currency: 'USD' }
  },
  {
    title: 'React Native Developer',
    company: 'Mobile First Inc',
    location: 'Seattle, WA',
    type: 'Full-time',
    description: 'Build cross-platform mobile applications using React Native.',
    requirements: [
      '3+ years mobile development experience',
      'Strong React Native skills',
      'Experience with native iOS/Android development',
      'Published apps on App Store or Play Store'
    ],
    skills: ['React Native', 'React', 'JavaScript', 'TypeScript', 'iOS', 'Android', 'Redux', 'REST API'],
    salary: { min: 100000, max: 150000, currency: 'USD' }
  },
  {
    title: 'Data Scientist',
    company: 'Analytics Corp',
    location: 'Chicago, IL',
    type: 'Full-time',
    description: 'Analyze large datasets and build predictive models to drive business decisions.',
    requirements: [
      'Advanced degree in Statistics, Mathematics, or related field',
      'Proficiency in Python and R',
      'Experience with data visualization tools',
      'Strong statistical analysis skills'
    ],
    skills: ['Python', 'R', 'Machine Learning', 'SQL', 'TensorFlow', 'Statistics', 'Data Visualization', 'Pandas'],
    salary: { min: 120000, max: 180000, currency: 'USD' }
  },
  {
    title: 'UI/UX Designer',
    company: 'Design Studio',
    location: 'Los Angeles, CA',
    type: 'Full-time',
    description: 'Create intuitive and beautiful user interfaces for web and mobile applications.',
    requirements: [
      '4+ years of UI/UX design experience',
      'Proficiency in Figma or Sketch',
      'Strong portfolio showcasing design work',
      'Understanding of user-centered design principles'
    ],
    skills: ['Figma', 'Sketch', 'Adobe XD', 'UI Design', 'UX Design', 'Prototyping', 'User Research', 'HTML', 'CSS'],
    salary: { min: 90000, max: 140000, currency: 'USD' }
  },
  {
    title: 'Software Engineering Intern',
    company: 'StartUp Labs',
    location: 'Remote',
    type: 'Internship',
    description: 'Summer internship opportunity to work on real-world projects with experienced engineers.',
    requirements: [
      'Currently pursuing CS or related degree',
      'Knowledge of at least one programming language',
      'Strong problem-solving skills',
      'Eagerness to learn new technologies'
    ],
    skills: ['JavaScript', 'Python', 'Java', 'Git', 'HTML', 'CSS', 'SQL'],
    salary: { min: 25, max: 40, currency: 'USD' } // hourly
  },
  {
    title: 'Product Manager',
    company: 'Product Excellence Co',
    location: 'San Diego, CA',
    type: 'Full-time',
    description: 'Lead product strategy and roadmap for our flagship SaaS platform.',
    requirements: [
      '5+ years of product management experience',
      'Strong analytical and communication skills',
      'Experience with Agile methodologies',
      'Technical background preferred'
    ],
    skills: ['Product Management', 'Agile', 'Scrum', 'Data Analysis', 'User Research', 'Roadmapping', 'SQL'],
    salary: { min: 130000, max: 190000, currency: 'USD' }
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-career-assistant');
    console.log('✅ Connected to MongoDB');

    // Clear existing jobs
    await Job.deleteMany({});
    console.log('🗑️  Cleared existing jobs');

    // Insert sample jobs
    await Job.insertMany(sampleJobs);
    console.log('✅ Inserted sample jobs');

    console.log(`📊 Database seeded successfully with ${sampleJobs.length} jobs!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
