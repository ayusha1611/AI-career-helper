const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

class ResumeParser {
  async extractText(file) {
    const fileExtension = file.originalname.split('.').pop().toLowerCase();
    
    try {
      if (fileExtension === 'pdf') {
        return await this.parsePDF(file.buffer);
      } else if (fileExtension === 'docx') {
        return await this.parseDOCX(file.buffer);
      } else if (fileExtension === 'txt') {
        return file.buffer.toString('utf-8');
      } else {
        throw new Error('Unsupported file format. Please upload PDF, DOCX, or TXT');
      }
    } catch (error) {
      console.error('Resume parsing error:', error);
      throw new Error('Failed to extract text from resume');
    }
  }

  async parsePDF(buffer) {
    const data = await pdfParse(buffer);
    return data.text;
  }

  async parseDOCX(buffer) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  extractSkills(text) {
    const commonSkills = [
      // Programming Languages
      'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Go', 'Rust',
      // Frontend
      'React', 'Angular', 'Vue.js', 'Next.js', 'HTML', 'CSS', 'SASS', 'Tailwind', 'Bootstrap',
      // Backend
      'Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot', 'ASP.NET', 'Laravel',
      // Databases
      'MongoDB', 'MySQL', 'PostgreSQL', 'Redis', 'SQLite', 'Oracle', 'DynamoDB',
      // Cloud & DevOps
      'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'Git', 'GitHub',
      // AI/ML
      'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'OpenAI', 'NLP',
      // Other
      'REST API', 'GraphQL', 'Microservices', 'Agile', 'Scrum', 'Testing', 'Jest', 'Mocha'
    ];

    const foundSkills = [];
    const lowerText = text.toLowerCase();

    commonSkills.forEach(skill => {
      if (lowerText.includes(skill.toLowerCase())) {
        foundSkills.push(skill);
      }
    });

    return [...new Set(foundSkills)]; // Remove duplicates
  }
}

module.exports = new ResumeParser();
