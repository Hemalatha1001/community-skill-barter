import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Explore.css'; // Reuse some layout styles

export default function Certificate() {
  const { skillId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [skillId]);

  const fetchData = async () => {
    try {
      const { data } = await api.get(`/users/profile`);
      const skill = data.skillsOffered?.find(s => s.skill && s.skill._id === skillId);
      if (!skill || !skill.verified) throw new Error('Skill not verified');
      setData({ user: data, skill });
    } catch (err) {
      alert('Certificate not available or skill not verified');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page hero-bg certificate-page">
      <div className="container" style={{maxWidth: 800}}>
         <div className="certificate-container card animate-up">
            <div className="certificate-border">
               <div className="certificate-content text-center">
                  <div className="certificate-header">
                     <h1 className="gradient-text" style={{fontSize: '3rem'}}>Certificate of Achievement</h1>
                     <div className="divider mx-auto" style={{width: '200px'}}></div>
                  </div>
                  
                  <div className="certificate-body my-5">
                     <p className="text-muted mb-2">This is to certify that</p>
                     <h2 className="user-name mb-4" style={{fontSize: '2.5rem'}}>{data.user.name}</h2>
                     <p className="text-muted mb-2">has successfully demonstrated proficiency and is verified in</p>
                     <h3 className="skill-name gradient-text mb-4" style={{fontSize: '2rem'}}>{data.skill.skill.name}</h3>
                     <p className="text-muted">through the <b>Community Skill Barter Platform</b> verification process.</p>
                  </div>

                  <div className="certificate-footer flex-between mt-5">
                     <div className="text-left">
                        <div className="font-bold">Date Issued</div>
                        <div className="text-sm">{new Date(data.skill.verifiedAt).toLocaleDateString()}</div>
                     </div>
                     <div className="certificate-seal">
                        <div className="seal-circle">CSBP</div>
                     </div>
                     <div className="text-right">
                        <div className="font-bold">Verified By</div>
                        <div className="text-sm">Platform Administrator</div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
         
         <div className="flex justify-center mt-4 no-print">
            <button className="btn btn-primary mr-3" onClick={handlePrint}>🖨️ Print Certificate</button>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
         </div>
      </div>

      <style>{`
        @media print {
          .no-print, .navbar, .footer { display: none !important; }
          body { background: white !important; padding: 0 !important; margin: 0 !important; }
          .page { padding: 0 !important; margin: 0 !important; min-height: auto !important; }
          .hero-bg { background: none !important; }
          .card { border: none !important; box-shadow: none !important; }
          .certificate-container { border: 20px double #6366f1 !important; padding: 40px !important; margin: 0 !important; width: 100% !important; max-width: 100% !important; }
        }
        .certificate-container {
          background: #fff;
          padding: 60px;
          border: 15px double #6366f1;
          color: #1a1a1a;
          position: relative;
        }
        .seal-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #6366f1;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          transform: rotate(-15deg);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.4);
        }
      `}</style>
    </div>
  );
}
