import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { resumeAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiFile, FiTrash2, FiEye, FiPlus } from 'react-icons/fi';

export default function ResumeList() {
  const router = useRouter();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await resumeAPI.getAll();
      setResumes(response.data);
    } catch (error) {
      toast.error('Failed to fetch resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this resume?')) return;

    try {
      await resumeAPI.delete(id);
      toast.success('Resume deleted successfully');
      fetchResumes();
    } catch (error) {
      toast.error('Failed to delete resume');
    }
  };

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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Resumes</h1>
            <p className="text-gray-600">Manage your uploaded resumes</p>
          </div>
          <Link href="/resume/upload" className="btn-primary flex items-center gap-2">
            <FiPlus /> Upload New Resume
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading resumes...</p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="card text-center py-12">
            <FiFile className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No resumes uploaded yet</h3>
            <p className="text-gray-600 mb-6">Upload your first resume to get started</p>
            <Link href="/resume/upload" className="btn-primary inline-flex items-center gap-2">
              <FiPlus /> Upload Resume
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {resumes.map((resume) => (
              <div key={resume._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{resume.fileName}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                      <span>Uploaded: {new Date(resume.uploadedAt).toLocaleDateString()}</span>
                      {resume.atsScore && (
                        <span className="flex items-center gap-2">
                          ATS Score:{' '}
                          <span
                            className={`font-semibold ${
                              resume.atsScore.score >= 80
                                ? 'text-green-600'
                                : resume.atsScore.score >= 60
                                ? 'text-yellow-600'
                                : 'text-red-600'
                            }`}
                          >
                            {resume.atsScore.score}/100
                          </span>
                        </span>
                      )}
                    </div>
                    
                    {resume.parsedData?.skills && (
                      <div className="mb-4">
                        <p className="text-sm font-medium mb-2">Skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {resume.parsedData.skills.slice(0, 8).map((skill, index) => (
                            <span
                              key={index}
                              className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                          {resume.parsedData.skills.length > 8 && (
                            <span className="text-sm text-gray-500 py-1">
                              +{resume.parsedData.skills.length - 8} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => router.push(`/resume/${resume._id}`)}
                      className="btn-primary flex items-center gap-2"
                    >
                      <FiEye /> View
                    </button>
                    <button
                      onClick={() => handleDelete(resume._id)}
                      className="btn-secondary flex items-center gap-2 text-red-600 hover:bg-red-50"
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
