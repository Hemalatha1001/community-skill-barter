import React from 'react';

export default function Terms() {
  return (
    <div className="page terms-page">
      <div className="container py-4">
        <div className="card max-w-800 mx-auto animate-up">
          <h1 className="section-title">Terms & Conditions</h1>
          <p className="text-muted mb-4">Last Updated: March 2026</p>
          
          <section className="mb-4">
            <h2 className="text-lg font-bold mb-2">1. Acceptance of Terms</h2>
            <p className="text-secondary">By accessing or using SkillBarter, you agree to be bound by these Terms and Conditions. Our platform is built on mutual respect and the free exchange of knowledge.</p>
          </section>

          <section className="mb-4">
            <h2 className="text-lg font-bold mb-2">2. The Credit System</h2>
            <p className="text-secondary">Credits are earned by teaching and spent by learning. They have no monetary value and cannot be exchanged for currency. One credit represents one session of knowledge sharing.</p>
          </section>

          <section className="mb-4">
            <h2 className="text-lg font-bold mb-2">3. User Conduct</h2>
            <p className="text-secondary">Users must behave professionally during live sessions. Harassment, hateful speech, or inappropriate behavior will result in immediate account suspension.</p>
          </section>

          <section className="mb-4">
            <h2 className="text-lg font-bold mb-2">4. Content Ownership</h2>
            <p className="text-secondary">Users retain ownership of the materials they upload. However, by uploading materials, you grant other matched users a license to use those materials for learning purposes.</p>
          </section>

          <section className="mb-4">
            <h2 className="text-lg font-bold mb-2">5. Privacy</h2>
            <p className="text-secondary">We value your privacy. Your contact details are only shared with users you have confirmed an exchange with.</p>
          </section>

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-center text-muted">Thank you for being part of our community.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
