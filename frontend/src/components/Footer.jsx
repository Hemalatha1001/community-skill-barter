import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Globe, MessageCircle, Share2, Zap } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer-premium bg-dark text-white py-5 mt-auto border-top border-white border-opacity-5">
      <div className="container">
        <div className="row gy-4">
          <div className="col-lg-4 col-md-6">
            <div className="footer-brand d-flex align-items-center gap-2 mb-4">
              <Zap className="text-emerald" size={28} />
              <span className="h4 mb-0 fw-bold tracking-tighter">SkillBarter</span>
            </div>
            <p className="text-secondary mb-4 opacity-75">
              The world's premium skill exchange network. Learn anything, anywhere, for free by trading your own talents.
            </p>
            <div className="social-links d-flex gap-3">
              <a href="#" className="text-secondary hover-emerald"><MessageCircle size={18} /></a>
              <a href="#" className="text-secondary hover-emerald"><Globe size={18} /></a>
              <a href="#" className="text-secondary hover-emerald"><Share2 size={18} /></a>
            </div>
          </div>
          
          <div className="col-lg-2 col-md-6">
            <h6 className="text-emerald uppercase tracking-widest text-xs mb-4">Platform</h6>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/explore" className="text-secondary text-sm hover-white transition-all text-decoration-none">Explore Skills</Link></li>
              <li className="mb-2"><Link to="/sessions" className="text-secondary text-sm hover-white transition-all text-decoration-none">Live Sessions</Link></li>
              <li className="mb-2"><Link to="/leaderboard" className="text-secondary text-sm hover-white transition-all text-decoration-none">Elite Rankings</Link></li>
            </ul>
          </div>
          
          <div className="col-lg-2 col-md-6">
            <h6 className="text-emerald uppercase tracking-widest text-xs mb-4">Company</h6>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/about" className="text-secondary text-sm hover-white transition-all text-decoration-none">About Us</Link></li>
              <li className="mb-2"><Link to="/contact" className="text-secondary text-sm hover-white transition-all text-decoration-none">Contact Us</Link></li>
              <li className="mb-2"><Link to="/privacy" className="text-secondary text-sm hover-white transition-all text-decoration-none">Privacy Policy</Link></li>
            </ul>
          </div>
          
          <div className="col-lg-4 col-md-6">
            <h6 className="text-emerald uppercase tracking-widest text-xs mb-4">Support & Community</h6>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/support" className="text-secondary text-sm hover-white transition-all text-decoration-none">Help Center</Link></li>
              <li className="mb-2"><a href="#" className="text-secondary text-sm hover-white transition-all text-decoration-none">Community Guidelines</a></li>
              <li className="mb-2"><Link to="/roadmap" className="text-secondary text-sm hover-white transition-all text-decoration-none">Product Roadmap</Link></li>
            </ul>
            <div className="mt-4 p-3 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5">
               <div className="text-xs text-secondary mb-2">Subscribe to operational updates</div>
               <div className="input-group">
                 <input type="text" className="form-control form-control-sm bg-transparent border-secondary border-opacity-50 text-white" placeholder="Email Address" />
                 <button className="btn btn-emerald btn-sm"><Mail size={14} /></button>
               </div>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom mt-5 pt-4 border-top border-white border-opacity-5 text-center">
          <p className="text-secondary text-xs opacity-75 mb-0">
            &copy; {new Date().getFullYear()} SkillBarter Platform. All operational signatures encrypted.
          </p>
        </div>
      </div>
      
      <style>{`
        .hover-emerald:hover { color: #10b981 !important; transform: translateY(-2px); transition: all 0.2s; }
        .hover-white:hover { color: #ffffff !important; padding-left: 4px; }
      `}</style>
    </footer>
  );
};

export default Footer;
