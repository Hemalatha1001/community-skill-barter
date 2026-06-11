import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <div className="page">
      <div className="container py-4">
        <h1 className="section-title">Privacy Policy</h1>
        <div className="card animate-up">
          <p className="mb-3">Last Updated: March 2026</p>
          
          <section className="mb-4">
            <h3>1. Information We Collect</h3>
            <p className="text-secondary">We collect information you provide directly to us, such as your name, email, bio, and skills you wish to teach or learn. We also collect data related to your sessions, ratings, and peer-to-peer interactions.</p>
          </section>

          <section className="mb-4">
            <h3>2. How We Use Your Information</h3>
            <p className="text-secondary">Your information is used to match you with compatible learning partners, facilitate live sessions via Jitsi, and maintain the credit-based exchange system. We do not sell your personal data to third parties.</p>
          </section>

          <section className="mb-4">
            <h3>3. Video Sessions</h3>
            <p className="text-secondary">Live sessions are conducted through encrypted peer-to-peer connections. We do not record sessions by default unless explicitly initiated and agreed upon by all participants for educational purposes.</p>
          </section>

          <section className="mb-4">
            <h3>4. Security</h3>
            <p className="text-secondary">We implement industry-standard security measures to protect your account, including password hashing and secure token-based authentication.</p>
          </section>

          <div className="mt-4">
            <Link to="/" className="btn btn-secondary">Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
