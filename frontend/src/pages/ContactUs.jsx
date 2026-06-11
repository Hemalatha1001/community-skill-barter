import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';
import './ContactUs.css';

const ContactUs = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="contact-page">
      <div className="container py-5">
        <div className="text-center mb-5">
          <h1 className="display-4 font-bold gradient-text">Get in Touch</h1>
          <p className="text-muted">Have questions? We're here to help the community grow.</p>
        </div>

        <div className="row g-5">
          <div className="col-lg-5">
            <div className="contact-info-card card p-4 h-100 border-0 shadow-sm">
              <h3 className="mb-4">Contact Information</h3>
              <div className="d-flex align-items-center mb-4">
                <div className="info-icon me-3"><Mail /></div>
                <div>
                  <div className="text-xs text-muted font-mono uppercase">Email Us</div>
                  <div className="font-bold">support@skillbarter.com</div>
                </div>
              </div>
              <div className="d-flex align-items-center mb-4">
                <div className="info-icon me-3"><Phone /></div>
                <div>
                  <div className="text-xs text-muted font-mono uppercase">Call Us</div>
                  <div className="font-bold">+1 (555) 123-4567</div>
                </div>
              </div>
              <div className="d-flex align-items-center mb-4">
                <div className="info-icon me-3"><MapPin /></div>
                <div>
                  <div className="text-xs text-muted font-mono uppercase">Location</div>
                  <div className="font-bold">Global Innovation Hub, San Francisco</div>
                </div>
              </div>

              <div className="mt-auto">
                <h6 className="text-muted uppercase text-xs mb-3">Follow our mission</h6>
                <div className="flex gap-3">
                   <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="social-icon text-decoration-none">𝕏</a>
                   <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon text-decoration-none">in</a>
                   <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-icon text-decoration-none">gh</a>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="contact-form-card card p-4 border-0 shadow-sm">
              {submitted ? (
                <div className="text-center py-5">
                  <div className="success-icon mb-3">✅</div>
                  <h3>Message Dispatched!</h3>
                  <p className="text-muted">Our community support team will reach out within 24 hours.</p>
                  <button className="btn btn-primary" onClick={() => setSubmitted(false)}>Send Another</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Name</label>
                        <input className="form-control" placeholder="E.g. John Doe" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label className="form-label">Email Address</label>
                        <input className="form-control" type="email" placeholder="john@example.com" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                      </div>
                    </div>
                  </div>
                  <div className="form-group mb-3">
                    <label className="form-label">Subject</label>
                    <input className="form-control" placeholder="How can we help you?" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} />
                  </div>
                  <div className="form-group mb-4">
                    <label className="form-label">Message</label>
                    <textarea className="form-control" rows="5" placeholder="Describe your inquiry..." required value={form.message} onChange={e => setForm({...form, message: e.target.value})}></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg w-100 d-flex align-center justify-content-center gap-2">
                    <Send size={18} /> DISPATCH MESSAGE
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
