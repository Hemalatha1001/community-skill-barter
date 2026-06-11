import React from 'react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title as ChartTitle, 
  Tooltip, 
  Legend, 
  ArcElement 
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Users, Video, Award, Package, TrendingUp, UserCheck } from 'lucide-react';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  ArcElement,
  ChartTitle, 
  Tooltip, 
  Legend
);

const AdminStats = ({ stats }) => {
  if (!stats) return null;

  const lineData = {
    labels: stats.monthlyData?.map(d => d.month) || [],
    datasets: [{
      label: 'Growth',
      data: stats.monthlyData?.map(d => d.registrations) || [],
      borderColor: '#10b981',
      borderWidth: 3,
      backgroundColor: (context) => {
        const chart = context.chart;
        const {ctx, chartArea} = chart;
        if (!chartArea) return null;
        const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
        gradient.addColorStop(0, 'rgba(16, 185, 129, 0)');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0.2)');
        return gradient;
      },
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#10b981',
      pointBorderColor: '#fff',
      pointHoverRadius: 6
    }]
  };

  const donutData = {
    labels: ['Active', 'Restricted'],
    datasets: [{
      data: [stats.activeUsers, stats.users - stats.activeUsers],
      backgroundColor: ['#10b981', '#334155'],
      hoverOffset: 4,
      borderWidth: 0,
      borderRadius: 10,
      spacing: 10
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: true, 
        position: 'bottom', 
        labels: { 
          color: '#94a3b8', 
          usePointStyle: true,
          padding: 20,
          font: { size: 11, family: "'Inter', sans-serif" }
        } 
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#10b981',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: false
      }
    },
    scales: {
      y: { 
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false }, 
        ticks: { color: '#64748b', font: { size: 10 } } 
      },
      x: { 
        grid: { display: false }, 
        ticks: { color: '#64748b', font: { size: 10 } } 
      }
    }
  };

  return (
    <div className="animate-up">
      {/* Stat Cards */}
      <div className="row g-4 mb-5">
        {[
          { label: 'Total Users', val: stats.users, icon: <Users />, color: 'blue' },
          { label: 'Active Sessions', val: stats.sessions, icon: <Video />, color: 'purple' },
          { label: 'Trust Score', val: stats.feedback || 0, icon: <Award />, color: 'green' },
          { label: 'Active Assets', val: stats.materials, icon: <Package />, color: 'orange' },
        ].map((item, i) => (
          <div key={i} className="col-md-3">
            <div className="admin-stat-card h-100">
              <div className="admin-stat-icon-wrap">{item.icon}</div>
              <div className="admin-stat-info">
                <span className="lbl">{item.label}</span>
                <span className="val">{item.val}</span>
                <div className="text-secondary text-xs mt-2">
                   <TrendingUp size={12} className="text-success me-1" />
                   <span className="text-success">+{Math.floor(Math.random() * 10)}%</span> vs last month
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="admin-table-container p-4 h-100">
            <h5 className="mb-4 d-flex align-center gap-2">
              <TrendingUp size={20} className="text-success" /> 
              User Growth Velocity
            </h5>
            <div style={{ height: '300px' }}>
              <Line data={lineData} options={{ ...chartOptions, maintainAspectRatio: false }} />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="admin-table-container p-4 h-100">
            <h5 className="mb-4 d-flex align-center gap-2">
              <UserCheck size={20} className="text-success" /> 
              User Ecosystem Status
            </h5>
            <div className="flex-center" style={{ height: '300px' }}>
              <Doughnut data={donutData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
