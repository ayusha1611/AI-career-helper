import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { resumeAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FiUpload, FiArrowLeft } from 'react-icons/fi';

export default function UploadResume() {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await resumeAPI.upload(formData);
      toast.success('Resume uploaded and analyzed successfully!');
      router.push(`/resume/${response.data.resume.id}`);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to upload resume');
    } finally {
      setLoading(false);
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

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-2">Upload Your Resume</h1>
        <p className="text-gray-600 mb-8">Upload your resume to get AI-powered parsing and ATS analysis</p>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center ${
                dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <FiUpload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              
              {file ? (
                <div className="mb-4">
                  <p className="text-lg font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-lg mb-2">Drag and drop your resume here</p>
                  <p className="text-gray-500 mb-4">or</p>
                </>
              )}

              <label className="btn-primary cursor-pointer inline-block">
                {file ? 'Choose Different File' : 'Browse Files'}
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileChange}
                />
              </label>

              <p className="text-sm text-gray-500 mt-4">
                Supported formats: PDF, DOCX, TXT (Max 5MB)
              </p>
            </div>

            {file && (
              <button
                type="submit"
                className="btn-primary w-full mt-6"
                disabled={loading}
              >
                {loading ? 'Uploading and Analyzing...' : 'Upload & Analyze Resume'}
              </button>
            )}
          </form>
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <div className="card text-center">
            <div className="text-2xl font-bold text-primary-600 mb-2">1</div>
            <p className="text-sm text-gray-600">Upload Resume</p>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-primary-600 mb-2">2</div>
            <p className="text-sm text-gray-600">AI Analysis</p>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-primary-600 mb-2">3</div>
            <p className="text-sm text-gray-600">Get Results</p>
          </div>
        </div>
      </div>
    </div>
  );
}
