import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { resumeAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiCheckCircle, FiAlertCircle, FiTrendingUp } from 'react-icons/fi';

export default function ResumeDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchResume();
    }
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await resumeAPI.getById(id);
      setResume(response.data);
    } catch (error) {
      toast.error('Failed to fetch resume');
      router.push('/resume');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!resume) return null;

  const atsScore = resume.atsScore?.score || 0;
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/dashboard" className="text-2xl font-bold text-primary-600">
              AI Career Assistant
            </Link>
            <Link href="/resume" className="btn-secondary flex items-center gap-2">
              <FiArrowLeft /> Back to Resumes
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-2">{resume.fileName}</h1>
        <p className="text-gray-600 mb-8">
          Uploaded on {new Date(resume.uploadedAt).toLocaleDateString()}
        </p>

        {/* ATS Score */}
        <div className="card mb-6 bg-gradient-to-r from-primary-50 to-primary-100 border-2 border-primary-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">ATS Compatibility Score</h2>
              <p className="text-gray-600">
                How well your resume works with Applicant Tracking Systems
              </p>
            </div>
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor(atsScore)}`}>
                {atsScore}
              </div>
              <div className="text-gray-600 font-medium">out of 100</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          {resume.atsScore?.strengths && resume.atsScore.strengths.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <FiCheckCircle className="text-green-600 w-6 h-6" />
                <h3 className="text-xl font-bold">Strengths</h3>
              </div>
              <ul className="space-y-2">
                {resume.atsScore.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-600 mt-1">✓</span>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {resume.atsScore?.weaknesses && resume.atsScore.weaknesses.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <FiAlertCircle className="text-yellow-600 w-6 h-6" />
                <h3 className="text-xl font-bold">Areas for Improvement</h3>
              </div>
              <ul className="space-y-2">
                {resume.atsScore.weaknesses.map((weakness, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">⚠</span>
                    <span className="text-gray-700">{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {resume.atsScore?.suggestions && resume.atsScore.suggestions.length > 0 && (
          <div className="card mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FiTrendingUp className="text-primary-600 w-6 h-6" />
              <h3 className="text-xl font-bold">Improvement Suggestions</h3>
            </div>
            <ul className="space-y-3">
              {resume.atsScore.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 text-sm font-medium">
                    {index + 1}
                  </span>
                  <span className="text-gray-700">{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Parsed Data */}
        {resume.parsedData && (
          <>
            {/* Skills */}
            {resume.parsedData.skills && resume.parsedData.skills.length > 0 && (
              <div className="card mb-6">
                <h3 className="text-xl font-bold mb-4">Extracted Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {resume.parsedData.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="bg-primary-100 text-primary-700 px-4 py-2 rounded-full font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Info */}
            {resume.parsedData.contactInfo && (
              <div className="card mb-6">
                <h3 className="text-xl font-bold mb-4">Contact Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {resume.parsedData.contactInfo.name && (
                    <div>
                      <span className="font-medium">Name:</span> {resume.parsedData.contactInfo.name}
                    </div>
                  )}
                  {resume.parsedData.contactInfo.email && (
                    <div>
                      <span className="font-medium">Email:</span> {resume.parsedData.contactInfo.email}
                    </div>
                  )}
                  {resume.parsedData.contactInfo.phone && (
                    <div>
                      <span className="font-medium">Phone:</span> {resume.parsedData.contactInfo.phone}
                    </div>
                  )}
                  {resume.parsedData.contactInfo.location && (
                    <div>
                      <span className="font-medium">Location:</span> {resume.parsedData.contactInfo.location}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Experience */}
            {resume.parsedData.experience && resume.parsedData.experience.length > 0 && (
              <div className="card mb-6">
                <h3 className="text-xl font-bold mb-4">Work Experience</h3>
                <div className="space-y-6">
                  {resume.parsedData.experience.map((exp, index) => (
                    <div key={index} className="border-l-4 border-primary-600 pl-4">
                      <h4 className="font-bold text-lg">{exp.title}</h4>
                      <p className="text-gray-600">{exp.company}</p>
                      <p className="text-sm text-gray-500 mb-2">
                        {exp.startDate} - {exp.endDate || 'Present'}
                      </p>
                      {exp.description && <p className="text-gray-700">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {resume.parsedData.education && resume.parsedData.education.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-bold mb-4">Education</h3>
                <div className="space-y-4">
                  {resume.parsedData.education.map((edu, index) => (
                    <div key={index} className="border-l-4 border-green-600 pl-4">
                      <h4 className="font-bold">{edu.degree}</h4>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.graduationDate}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
