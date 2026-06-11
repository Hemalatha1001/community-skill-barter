import React from 'react';
import { HelpCircle, Mail, MessageCircle, FileText, Phone } from 'lucide-react';
import './ContactUs.css';

const Support = () => {
  return (
    <div className="contact-container animate-up">
      <div className="contact-content text-center" style={{ maxWidth: '1000px' }}>
        <span className="badge-tech mb-3">HELP DESK</span>
        <h1 className="gradient-text mb-4">Support Center</h1>
        <p className="text-secondary mb-5">How can we assist you today? Choose a channel below.</p>

        <div className="row g-4 mt-2">
          <div className="col-md-4">
            <div className="card bg-white bg-opacity-5 border-white border-opacity-10 p-5 h-100 rounded-4 hover-glow">
              <div className="icon-circle bg-emerald bg-opacity-10 text-emerald mx-auto mb-4" style={{ width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <HelpCircle size={32} />
              </div>
              <h5 className="text-white">Knowledge Base</h5>
              <p className="text-secondary text-sm">Read tutorials and FAQs about skill bartering.</p>
              <button className="btn btn-emerald btn-sm mt-3 w-100">BROWSE DOCS</button>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card bg-white bg-opacity-5 border-white border-opacity-10 p-5 h-100 rounded-4 hover-glow">
              <div className="icon-circle bg-primary bg-opacity-10 text-primary mx-auto mb-4" style={{ width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageCircle size={32} />
              </div>
              <h5 className="text-white">Live Chat</h5>
              <p className="text-secondary text-sm">Chat with our support agents in real-time.</p>
              <button className="btn btn-soft-secondary btn-sm mt-3 w-100">START CHAT</button>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card bg-white bg-opacity-5 border-white border-opacity-10 p-5 h-100 rounded-4 hover-glow">
              <div className="icon-circle bg-warning bg-opacity-10 text-warning mx-auto mb-4" style={{ width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Phone size={32} />
              </div>
              <h5 className="text-white">Call Support</h5>
              <p className="text-secondary text-sm">Available for Enterprise and Priority users.</p>
              <button className="btn btn-outline-warning btn-sm mt-3 w-100">REQUEST CALLBACK</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
