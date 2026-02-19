import { useEffect, useState } from 'react';
import Link from 'next/link';
import { jobsAPI, resumeAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiBriefcase, FiMapPin, FiDollarSign } from 'react-icons/fi';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [loading, setLoading] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);

  useEffect(() => {
    fetchJobs();
    fetchResumes();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await jobsAPI.getAll();
      setJobs(response.data);
    } catch (error) {
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const response = await resumeAPI.getAll();
      setResumes(response.data);
      if (response.data.length > 0) {
        setSelectedResume(response.data[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch resumes');
    }
  };

  const handleMatch = async () => {
    if (!selectedResume) {
      toast.error('Please select a resume');
      return;
    }

    setMatchLoading(true);
    try {
      const response = await jobsAPI.match(selectedResume);
      setMatches(response.data.matches);
      toast.success('Jobs matched successfully!');
    } catch (error) {
      toast.error('Failed to match jobs');
    } finally {
      setMatchLoading(false);
    }
  };

  const getMatchColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const displayJobs = matches.length > 0 ? matches : jobs.map(job => ({ job, matchScore: null }));

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/dashboard" className="text-2xl font-bold text-primary-600">
              AI Career Assistant
            </Link>
            <Link href="/dashboard" className="btn-secondary flex items-center gap-2">
              <FiArrowLeft /> Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-2">Job Matching</h1>
        <p className="text-gray-600 mb-8">Find jobs that match your skills and experience</p>

        {/* Resume Selection for Matching */}
        {resumes.length > 0 && (
          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-4">Match Jobs to Your Resume</h3>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">Select Resume</label>
                <select
                  className="input"
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                >
                  {resumes.map((resume) => (
                    <option key={resume._id} value={resume._id}>
                      {resume.fileName}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleMatch}
                className="btn-primary"
                disabled={matchLoading}
              >
                {matchLoading ? 'Matching...' : 'Find Matching Jobs'}
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading jobs...</p>
          </div>
        ) : displayJobs.length === 0 ? (
          <div className="card text-center py-12">
            <FiBriefcase className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No jobs available</h3>
            <p className="text-gray-600">Check back later for new opportunities</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {displayJobs.map(({ job, matchScore, matchedSkills, missingSkills, reasoning }, index) => {
              // Safety check for job object
              if (!job || !job._id) {
                return null;
              }
              
              return (
                <div key={job._id || index} className="card hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-2xl font-bold">{job.title || 'Untitled Position'}</h3>
                        {matchScore !== null && matchScore !== undefined && (
                          <span className={`px-4 py-2 rounded-full font-semibold ${getMatchColor(matchScore)}`}>
                            {matchScore}% Match
                          </span>
                        )}
                      </div>
                      <p className="text-xl text-gray-700 mb-2">{job.company || 'Company'}</p>
                      
                      <div className="flex flex-wrap gap-4 text-gray-600 mb-4">
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <FiMapPin className="w-4 h-4" />
                            {job.location}
                          </span>
                        )}
                        {job.type && (
                          <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                            {job.type}
                          </span>
                        )}
                        {job.salary && job.salary.min && job.salary.max && (
                          <span className="flex items-center gap-1">
                            <FiDollarSign className="w-4 h-4" />
                            {job.salary.min.toLocaleString()} - {job.salary.max.toLocaleString()} {job.salary.currency || 'USD'}
                          </span>
                        )}
                      </div>

                      {job.description && (
                        <p className="text-gray-700 mb-4">{job.description}</p>
                      )}

                      {matchedSkills && matchedSkills.length > 0 && (
                        <div className="mb-4">
                          <p className="font-medium mb-2">Your Matching Skills:</p>
                          <div className="flex flex-wrap gap-2">
                            {matchedSkills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {missingSkills && missingSkills.length > 0 && (
                        <div className="mb-4">
                          <p className="font-medium mb-2">Skills to Learn:</p>
                          <div className="flex flex-wrap gap-2">
                            {missingSkills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {reasoning && (
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-4">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Why this matches:</span> {reasoning}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {job.skills && job.skills.length > 0 && (
                    <div>
                      <p className="font-medium mb-2">Required Skills:</p>
                      <div className="flex flex-wrap gap-2">
                        {job.skills.map((skill, idx) => (
                          <span key={idx} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
