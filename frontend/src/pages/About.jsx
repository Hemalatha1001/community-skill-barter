import React from 'react';
import './ContactUs.css'; // Reusing the same beautiful styles

const About = () => {
  return (
    <div className="contact-container animate-up">
      <div className="contact-content text-center" style={{ maxWidth: '900px' }}>
        <span className="badge-tech mb-3">OUR MISSION</span>
        <h1 className="gradient-text mb-4">Bridging Skills, Building Communities</h1>
        <p className="text-secondary lead mb-5">
           SkillBarter was born from the idea that everyone has a unique talent to share, 
           regardless of their financial background. Whether you are a coding wizard, 
           a guitar virtuoso, or a culinary master, our platform enables you to exchange 
           your knowledge for something new.
        </p>

        <div className="row g-4 mt-2 text-start">
          <div className="col-md-4">
            <div className="card bg-white bg-opacity-5 border-white border-opacity-10 p-4 h-100 rounded-4">
              <h4 className="text-emerald">Transparency</h4>
              <p className="text-secondary text-sm">Every exchange is built on trust and mutual respect, verified by our community.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card bg-white bg-opacity-5 border-white border-opacity-10 p-4 h-100 rounded-4">
              <h4 className="text-emerald">Empowerment</h4>
              <p className="text-secondary text-sm">We provide the tools for you to learn anything you've ever dreamt of without barriers.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card bg-white bg-opacity-5 border-white border-opacity-10 p-4 h-100 rounded-4">
              <h4 className="text-emerald">Global Network</h4>
              <p className="text-secondary text-sm">Connect with experts across the world and grow your professional horizon.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
