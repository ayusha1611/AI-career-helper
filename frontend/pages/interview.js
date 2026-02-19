import { useState } from 'react';
import Link from 'next/link';
import { interviewAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiCheckCircle, FiClock } from 'react-icons/fi';

export default function Interview() {
  const [step, setStep] = useState('setup'); // setup, interview, results
  const [jobRole, setJobRole] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!jobRole.trim()) {
      toast.error('Please enter a job role');
      return;
    }

    setLoading(true);
    try {
      const response = await interviewAPI.start({ jobRole, difficulty });
      setSessionId(response.data.sessionId);
      setQuestions(response.data.questions);
      setStep('interview');
      toast.success('Interview started! Good luck!');
    } catch (error) {
      toast.error('Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.error('Please provide an answer');
      return;
    }

    setLoading(true);
    try {
      await interviewAPI.submitAnswer({
        sessionId,
        questionIndex: currentQuestion,
        answer
      });

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setAnswer('');
        toast.success('Answer submitted!');
      } else {
        // Complete interview
        const response = await interviewAPI.complete(sessionId);
        setResults(response.data);
        setStep('results');
        toast.success('Interview completed!');
      }
    } catch (error) {
      toast.error('Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setStep('setup');
    setJobRole('');
    setDifficulty('Medium');
    setSessionId(null);
    setQuestions([]);
    setCurrentQuestion(0);
    setAnswer('');
    setResults(null);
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Setup Step */}
        {step === 'setup' && (
          <>
            <h1 className="text-4xl font-bold mb-2">AI Interview Practice</h1>
            <p className="text-gray-600 mb-8">Practice with AI-generated interview questions and get instant feedback</p>

            <div className="card max-w-2xl mx-auto">
              <h3 className="text-xl font-semibold mb-6">Setup Your Interview</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Job Role</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Software Engineer, Product Manager, Data Scientist"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Difficulty Level</label>
                  <div className="grid grid-cols-3 gap-4">
                    {['Easy', 'Medium', 'Hard'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setDifficulty(level)}
                        className={`py-3 rounded-lg font-medium transition-colors ${
                          difficulty === level
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleStart}
                  className="btn-primary w-full"
                  disabled={loading}
                >
                  {loading ? 'Starting Interview...' : 'Start Interview'}
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-primary-50 rounded-lg">
                  <div className="text-2xl font-bold text-primary-600 mb-1">5</div>
                  <div className="text-sm text-gray-600">Questions</div>
                </div>
                <div className="p-4 bg-primary-50 rounded-lg">
                  <div className="text-2xl font-bold text-primary-600 mb-1">AI</div>
                  <div className="text-sm text-gray-600">Powered</div>
                </div>
                <div className="p-4 bg-primary-50 rounded-lg">
                  <div className="text-2xl font-bold text-primary-600 mb-1">Instant</div>
                  <div className="text-sm text-gray-600">Feedback</div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Interview Step */}
        {step === 'interview' && questions.length > 0 && (
          <>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">Interview in Progress</h1>
              <div className="flex items-center gap-2 text-gray-600">
                <FiClock />
                Question {currentQuestion + 1} of {questions.length}
              </div>
            </div>

            <div className="card">
              <div className="mb-6">
                <div className="flex gap-2 mb-6">
                  {questions.map((_, index) => (
                    <div
                      key={index}
                      className={`h-2 flex-1 rounded ${
                        index <= currentQuestion ? 'bg-primary-600' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="text-2xl font-semibold mb-6">
                {questions[currentQuestion].question}
              </h3>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Your Answer</label>
                <textarea
                  className="input min-h-[200px]"
                  placeholder="Type your answer here..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </div>

              <button
                onClick={handleSubmitAnswer}
                className="btn-primary w-full"
                disabled={loading}
              >
                {loading
                  ? 'Submitting...'
                  : currentQuestion < questions.length - 1
                  ? 'Submit & Next Question'
                  : 'Submit & Complete Interview'}
              </button>
            </div>
          </>
        )}

        {/* Results Step */}
        {step === 'results' && results && (
          <>
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
                <FiCheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-4xl font-bold mb-2">Interview Complete!</h1>
              <p className="text-gray-600">Here's how you performed</p>
            </div>

            <div className="card mb-6 bg-gradient-to-r from-primary-50 to-primary-100 border-2 border-primary-200 text-center">
              <div className="text-6xl font-bold text-primary-600 mb-2">
                {results.overallScore.toFixed(1)}
              </div>
              <div className="text-xl text-gray-700 mb-4">Overall Score (out of 10)</div>
              <p className="text-gray-600 max-w-2xl mx-auto">{results.overallFeedback}</p>
            </div>

            <div className="space-y-6">
              {results.questions.map((q, index) => (
                <div key={index} className="card">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold flex-1">Question {index + 1}</h3>
                    {q.score !== undefined && (
                      <span className={`px-4 py-2 rounded-full font-semibold ${
                        q.score >= 8 ? 'bg-green-100 text-green-800' :
                        q.score >= 6 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {q.score}/10
                      </span>
                    )}
                  </div>
                  
                  <p className="text-gray-700 mb-3 font-medium">{q.question}</p>
                  
                  {q.userAnswer && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-600 mb-1">Your Answer:</p>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded">{q.userAnswer}</p>
                    </div>
                  )}
                  
                  {q.feedback && (
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                      <p className="text-sm font-medium text-gray-700 mb-1">Feedback:</p>
                      <p className="text-gray-600">{q.feedback}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-4 mt-8">
              <button onClick={handleRestart} className="btn-primary flex-1">
                Start New Interview
              </button>
              <Link href="/dashboard" className="btn-secondary flex-1 text-center">
                Back to Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
