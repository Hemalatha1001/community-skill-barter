import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import './Explore.css';

export default function Quiz() {
  const { skillId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noQuiz, setNoQuiz] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuiz();
  }, [skillId]);

  const fetchQuiz = async () => {
    try {
      const { data } = await api.get(`/users/quiz/${skillId}`);
      setQuiz(data);
      setAnswers(new Array(data.questions.length).fill(null));
    } catch (err) {
      if (err.response?.status === 404) {
        setNoQuiz(true);
      } else {
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answers.includes(null)) return alert('Please answer all questions');
    try {
      const { data } = await api.post(`/users/quiz/${skillId}/submit`, { answers });
      setResult(data);
    } catch (err) { alert('Error submitting quiz'); }
  };

  if (loading) return <div className="spinner" />;

  if (noQuiz) return (
    <div className="page hero-bg">
      <div className="container" style={{ maxWidth: 600 }}>
        <div className="card text-center animate-up" style={{ padding: '3rem 2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📝</div>
          <h2 className="gradient-text mb-3">No Quiz Available Yet</h2>
          <p className="text-secondary mb-2">
            An expert quiz for this skill hasn't been created yet.
          </p>
          <p className="text-muted text-sm mb-4">
            In the meantime, you can still get verified by submitting your certificates, portfolio links, or proof of expertise for admin review.
          </p>
          <div className="flex gap-3" style={{ justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate('/verification')}>
              📎 Submit Evidence Instead
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (result) return (
    <div className="page hero-bg">
      <div className="container" style={{ maxWidth: 600 }}>
        <div className="card text-center animate-up">
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {result.passed ? '🎉' : '😔'}
          </div>
          <h1 className={result.passed ? 'text-success' : 'text-error'}>
            {result.passed ? 'Quiz Passed!' : 'Try Again'}
          </h1>
          <p className="section-title">
            Score: {result.score} / {quiz.questions.length} ({result.percentage.toFixed(0)}%)
          </p>
          <p className="mb-4">{result.message}</p>
          <div className="flex gap-3" style={{ justifyContent: 'center' }}>
            {!result.passed && (
              <button className="btn btn-primary" onClick={() => { setResult(null); setAnswers(new Array(quiz.questions.length).fill(null)); }}>
                🔁 Retry Quiz
              </button>
            )}
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page hero-bg">
      <div className="container" style={{ maxWidth: 700 }}>
        <div className="quiz-header mb-4">
          <Link to="/verification" className="text-accent text-xs hover-underline mb-1" style={{ display: 'block' }}>
            ← Back to Verification Center
          </Link>
          <h1 className="gradient-text">{quiz.skill?.name} Expert Quiz</h1>
          <p className="text-secondary">
            Answer all questions and score {quiz.passingScore}% or higher to get verified.
          </p>
          <div className="flex gap-2 mt-2">
            <span className="badge badge-purple">📋 {quiz.questions.length} Questions</span>
            <span className="badge badge-green">🎯 Pass: {quiz.passingScore}%</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {quiz.questions.map((q, qIdx) => (
            <div key={qIdx} className="card mb-3">
              <div className="font-bold mb-3">
                <span className="badge badge-gray mr-2">{qIdx + 1}</span>
                {q.question}
              </div>
              <div className="flex flex-col gap-2">
                {q.options.map((opt, oIdx) => (
                  <label
                    key={oIdx}
                    className="quiz-option flex gap-3 align-center p-2 rounded card-hover cursor-pointer"
                    style={{
                      background: answers[qIdx] === oIdx ? 'rgba(108,99,255,0.1)' : 'transparent',
                      border: answers[qIdx] === oIdx ? '1px solid var(--accent)' : '1px solid transparent',
                      borderRadius: 8,
                      transition: 'all 0.2s'
                    }}
                  >
                    <input
                      type="radio"
                      name={`q${qIdx}`}
                      checked={answers[qIdx] === oIdx}
                      onChange={() => {
                        const newAns = [...answers];
                        newAns[qIdx] = oIdx;
                        setAnswers(newAns);
                      }}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div className="card" style={{ background: 'rgba(108,99,255,0.05)' }}>
            <div className="flex-between align-center">
              <span className="text-sm text-secondary">
                Answered: {answers.filter(a => a !== null).length} / {quiz.questions.length}
              </span>
              <div className="flex gap-3">
                <button className="btn btn-secondary" type="button" onClick={() => navigate('/verification')}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={answers.includes(null)}
                  style={{ opacity: answers.includes(null) ? 0.6 : 1 }}
                >
                  Submit Quiz →
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
