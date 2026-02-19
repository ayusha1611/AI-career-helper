const axios = require('axios');

// OpenRouter API configuration - supports FREE models!
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Free models available on OpenRouter
const FREE_MODELS = {
  primary: 'google/gemini-flash-1.5', // Fast and free
  backup: 'meta-llama/llama-3.2-3b-instruct:free', // Also free
  premium: 'anthropic/claude-3.5-sonnet' // Paid but better
};

const hasValidKey = OPENROUTER_API_KEY && 
                    OPENROUTER_API_KEY !== 'your_openrouter_api_key_here';

if (hasValidKey) {
  console.log('✅ OpenRouter AI initialized with FREE models');
} else {
  console.log('⚠️  OpenRouter not configured - using fallback methods');
}

class OpenRouterService {
  async callOpenRouter(messages, systemPrompt = '') {
    if (!hasValidKey) {
      return null; // Will use fallback
    }

    try {
      const formattedMessages = systemPrompt 
        ? [{ role: 'system', content: systemPrompt }, ...messages]
        : messages;

      const response = await axios.post(
        OPENROUTER_BASE_URL,
        {
          model: FREE_MODELS.primary, // Using FREE Gemini model
          messages: formattedMessages,
          temperature: 0.3,
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'AI Career Assistant',
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenRouter API Error:', error.response?.data || error.message);
      return null;
    }
  }

  // Fallback parser when AI is not available
  fallbackParseResume(resumeText) {
    const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    
    const email = resumeText.match(emailRegex)?.[0] || '';
    const phone = resumeText.match(phoneRegex)?.[0] || '';
    
    const lines = resumeText.split('\n').filter(l => l.trim());
    const name = lines[0]?.trim() || '';
    
    const skillKeywords = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'MongoDB', 
                          'AWS', 'Docker', 'Git', 'TypeScript', 'Angular', 'Vue', 'Express.js',
                          'Django', 'Flask', 'Spring', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin',
                          'HTML', 'CSS', 'PostgreSQL', 'Redis', 'Kubernetes', 'Jenkins', 'REST API',
                          'GraphQL', 'Next.js', 'Tailwind', 'Bootstrap', 'MySQL', 'Azure', 'GCP'];
    
    const skills = skillKeywords.filter(skill => 
      resumeText.toLowerCase().includes(skill.toLowerCase())
    );

    return {
      contactInfo: {
        name: name,
        email: email,
        phone: phone,
        location: '',
        linkedIn: '',
        github: ''
      },
      summary: resumeText.split('\n').slice(0, 5).join(' ').substring(0, 250),
      skills: skills.length > 0 ? skills : ['General Skills'],
      experience: [],
      education: [],
      projects: [],
      certifications: []
    };
  }

  async parseResume(resumeText) {
    const systemPrompt = `You are an expert resume parser. Extract structured information from resumes and return it as JSON. 
    Include: contactInfo (name, email, phone, location, linkedIn, github), summary, skills array, 
    experience array (title, company, location, startDate, endDate, description), 
    education array (degree, institution, location, graduationDate, gpa), 
    projects array (name, description, technologies), 
    certifications array (name, issuer, date).`;

    const aiResponse = await this.callOpenRouter(
      [{ role: 'user', content: `Parse this resume and return ONLY valid JSON, no other text:\n\n${resumeText.substring(0, 4000)}` }],
      systemPrompt
    );

    if (aiResponse) {
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (error) {
        console.error('Failed to parse AI response:', error.message);
      }
    }

    console.log('Using fallback resume parser');
    return this.fallbackParseResume(resumeText);
  }

  fallbackATSAnalysis(resumeText) {
    const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(resumeText);
    const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText);
    const wordCount = resumeText.split(/\s+/).length;
    
    let score = 50;
    if (hasEmail) score += 10;
    if (hasPhone) score += 10;
    if (wordCount > 200) score += 15;
    if (wordCount > 500) score += 15;
    
    return {
      score: Math.min(score, 95),
      suggestions: [
        'Use standard section headings (Experience, Education, Skills)',
        'Include relevant keywords from job descriptions',
        'Use bullet points for better readability',
        'Keep formatting simple and ATS-friendly',
        'Add quantifiable achievements with numbers'
      ],
      strengths: [
        hasEmail ? 'Email address included' : 'Contact information present',
        hasPhone ? 'Phone number provided' : 'Basic structure maintained',
        'Professional formatting used'
      ],
      weaknesses: [
        'Could include more industry-specific keywords',
        'Consider adding a summary section',
        'Quantify achievements with specific metrics'
      ]
    };
  }

  async analyzeATSCompatibility(resumeText, jobDescription = '') {
    const systemPrompt = `You are an ATS expert. Analyze resumes and provide: score (0-100), suggestions array, strengths array, weaknesses array. Return ONLY valid JSON.`;

    const aiResponse = await this.callOpenRouter(
      [{ role: 'user', content: `Analyze this resume for ATS compatibility. Return ONLY JSON:\n\n${resumeText.substring(0, 3000)}` }],
      systemPrompt
    );

    if (aiResponse) {
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (error) {
        console.error('Failed to parse ATS analysis:', error.message);
      }
    }

    console.log('Using fallback ATS analysis');
    return this.fallbackATSAnalysis(resumeText);
  }

  // FIXED: Exact skill matching to prevent double counting
  fallbackMatchJobs(userSkills, jobs) {
    return jobs.map(job => {
      const jobSkills = job.skills || [];
      
      // Normalize skills for comparison (lowercase, trim)
      const normalizedJobSkills = jobSkills.map(s => s.toLowerCase().trim());
      const normalizedUserSkills = userSkills.map(s => s.toLowerCase().trim());
      
      // Find exact matches (with some fuzzy matching for variations)
      const matchedSkills = [];
      const matchedJobSkills = new Set();
      
      userSkills.forEach((userSkill, userIdx) => {
        const userSkillLower = normalizedUserSkills[userIdx];
        
        jobSkills.forEach((jobSkill, jobIdx) => {
          const jobSkillLower = normalizedJobSkills[jobIdx];
          
          // Exact match or one contains the other (but not already matched)
          if (!matchedJobSkills.has(jobIdx)) {
            if (userSkillLower === jobSkillLower ||
                (userSkillLower.length > 3 && jobSkillLower.includes(userSkillLower)) ||
                (jobSkillLower.length > 3 && userSkillLower.includes(jobSkillLower))) {
              matchedSkills.push(userSkill);
              matchedJobSkills.add(jobIdx);
            }
          }
        });
      });
      
      // Remove duplicates from matched skills
      const uniqueMatchedSkills = [...new Set(matchedSkills)];
      
      // Find missing skills (job skills not matched)
      const missingSkills = jobSkills.filter((_, idx) => !matchedJobSkills.has(idx)).slice(0, 5);
      
      // Calculate match score: matched / total job skills
      const matchScore = jobSkills.length > 0 
        ? Math.min(Math.round((uniqueMatchedSkills.length / jobSkills.length) * 100), 100)
        : 50;

      return {
        jobId: job.id,
        matchScore: matchScore,
        matchedSkills: uniqueMatchedSkills,
        missingSkills: missingSkills,
        reasoning: matchScore >= 80 
          ? `Excellent match! You have ${uniqueMatchedSkills.length} of ${jobSkills.length} required skills.`
          : matchScore >= 60
          ? `Good match! You have ${uniqueMatchedSkills.length} of ${jobSkills.length} required skills.`
          : matchScore >= 40
          ? `Fair match. You have ${uniqueMatchedSkills.length} of ${jobSkills.length} required skills.`
          : `Limited match. You have ${uniqueMatchedSkills.length} of ${jobSkills.length} required skills. Consider learning: ${missingSkills.slice(0, 3).join(', ')}`
      };
    });
  }

  async matchJobs(userSkills, jobs) {
    const systemPrompt = `Match candidates to jobs. Return JSON with "matches" array: jobId, matchScore (0-100), matchedSkills, missingSkills, reasoning.`;

    const aiResponse = await this.callOpenRouter(
      [{ role: 'user', content: `User Skills: ${userSkills.join(', ')}\n\nJobs:\n${JSON.stringify(jobs.slice(0, 10))}\n\nReturn ONLY JSON with matches array.` }],
      systemPrompt
    );

    if (aiResponse) {
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]);
          return result.matches || [];
        }
      } catch (error) {
        console.error('Failed to parse job matching:', error.message);
      }
    }

    console.log('Using fallback job matching');
    return this.fallbackMatchJobs(userSkills, jobs);
  }

  fallbackGenerateQuestions(jobRole, difficulty, count) {
    const allQuestions = {
      Easy: [
        `Tell me about yourself and your interest in ${jobRole}.`,
        `What are your greatest strengths relevant to ${jobRole}?`,
        `Why do you want to work as a ${jobRole}?`,
        `Describe a project you're proud of.`,
        `What are your career goals in the next 5 years?`
      ],
      Medium: [
        `Describe a challenging project you worked on as a ${jobRole}.`,
        `How do you stay updated with the latest trends in your field?`,
        `Tell me about a time you had to learn a new technology quickly.`,
        `How do you handle tight deadlines and pressure?`,
        `Describe your approach to problem-solving in ${jobRole}.`
      ],
      Hard: [
        `Explain a complex technical concept to a non-technical person.`,
        `Describe a situation where you had to make a difficult trade-off decision.`,
        `How would you architect a scalable system for ${jobRole}?`,
        `Tell me about a time you failed and what you learned from it.`,
        `How do you handle disagreements with team members on technical decisions?`
      ]
    };

    const questions = allQuestions[difficulty] || allQuestions.Medium;
    return questions.slice(0, count);
  }

  async generateInterviewQuestions(jobRole, difficulty = 'Medium', count = 5) {
    const systemPrompt = `Generate interview questions. Return JSON with "questions" array of strings.`;

    const aiResponse = await this.callOpenRouter(
      [{ role: 'user', content: `Generate ${count} ${difficulty} interview questions for a ${jobRole}. Return ONLY JSON with questions array.` }],
      systemPrompt
    );

    if (aiResponse) {
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]);
          return result.questions || [];
        }
      } catch (error) {
        console.error('Failed to parse interview questions:', error.message);
      }
    }

    console.log('Using fallback interview questions');
    return this.fallbackGenerateQuestions(jobRole, difficulty, count);
  }

  fallbackEvaluateAnswer(question, answer) {
    const wordCount = answer.split(/\s+/).length;
    const hasExample = /example|instance|time|situation|experience/i.test(answer);
    
    let score = 5;
    if (wordCount > 30) score += 1;
    if (wordCount > 60) score += 1;
    if (hasExample) score += 2;
    if (wordCount > 80) score += 1;
    
    return {
      score: Math.min(score, 10),
      feedback: wordCount < 30 
        ? "Good start! Try to provide more detail and specific examples."
        : hasExample
        ? "Great answer! You provided specific examples."
        : "Solid response! Consider adding a specific example.",
      strengths: [
        wordCount > 50 ? "Detailed response" : "Clear and concise",
        hasExample ? "Used specific examples" : "Direct answer"
      ],
      improvements: [
        wordCount < 30 ? "Add more detail" : "Continue providing thorough answers",
        !hasExample ? "Include specific examples" : "Keep using examples"
      ]
    };
  }

  async evaluateAnswer(question, answer, jobRole) {
    const systemPrompt = `Evaluate interview answers. Return JSON with: score (0-10), feedback, strengths array, improvements array.`;

    const aiResponse = await this.callOpenRouter(
      [{ role: 'user', content: `Question: ${question}\nAnswer: ${answer}\n\nReturn ONLY JSON.` }],
      systemPrompt
    );

    if (aiResponse) {
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (error) {
        console.error('Failed to parse answer evaluation:', error.message);
      }
    }

    console.log('Using fallback answer evaluation');
    return this.fallbackEvaluateAnswer(question, answer);
  }
}

module.exports = new OpenRouterService();
