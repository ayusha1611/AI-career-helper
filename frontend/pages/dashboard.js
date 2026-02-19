import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiUpload, FiBriefcase, FiMessageCircle, FiLogOut, FiFileText } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    toast.success('Logged out successfully');
    router.push('/');
  };

  const features = [
    {
      icon: <FiUpload className="w-12 h-12" />,
      title: 'Upload Resume',
      description: 'Upload and parse your resume with AI',
      link: '/resume/upload',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: <FiFileText className="w-12 h-12" />,
      title: 'My Resumes',
      description: 'View and manage your uploaded resumes',
      link: '/resume',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: <FiBriefcase className="w-12 h-12" />,
      title: 'Job Matching',
      description: 'Find jobs that match your skills',
      link: '/jobs',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: <FiMessageCircle className="w-12 h-12" />,
      title: 'Interview Practice',
      description: 'Practice with AI interview questions',
      link: '/interview',
      color: 'from-orange-500 to-orange-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/dashboard" className="text-2xl font-bold text-primary-600">
              AI Career Helper
            </Link>
            <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
              <FiLogOut />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Welcome Back! 👋</h1>
          <p className="text-gray-600">Choose a feature to get started with your career journey</p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Link
              key={index}
              href={feature.link}
              className="block group"
            >
              <div className="card hover:shadow-xl transition-all h-full">
                <div className={`bg-gradient-to-r ${feature.color} text-white p-4 rounded-lg mb-4 inline-block`}>
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2 group-hover:text-primary-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
                <div className="mt-4 text-primary-600 font-medium group-hover:translate-x-2 transition-transform inline-block">
                  Get Started →
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="card text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">AI-Powered</div>
            <p className="text-gray-600">Resume Parsing</p>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">Instant</div>
            <p className="text-gray-600">ATS Analysis</p>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">Smart</div>
            <p className="text-gray-600">Job Matching</p>
          </div>
        </div>
      </div>
    </div>
  );
}
