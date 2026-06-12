import React from 'react';
import { 
  Users, Calendar, DollarSign, Sparkles, TrendingUp, 
  ArrowUpRight, Clock, ShieldCheck
} from 'lucide-react';
import type { ClinicType, ClinicPreset } from '../utils/mockData';
import { QuickRegister } from '../components/QuickRegister';

interface DashboardProps {
  clinicType: ClinicType;
  setClinicType: (type: ClinicType) => void;
  preset: ClinicPreset;
  patients: any[];
  appointments: any[];
  aiReminders: any[];
  onRegisterPatient: (patient: any) => void;
  updatePreview: (mode: 'chat' | 'prescription' | 'billing' | 'registration', data: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  clinicType,
  setClinicType,
  preset,
  patients,
  appointments,
  aiReminders,
  onRegisterPatient,
  updatePreview
}) => {
  
  // Calculate total daily revenue
  const totalRevenue = appointments
    .filter(apt => apt.status === 'checked-out')
    .reduce((acc, curr) => {
      // Find matching patient symptoms to guess procedure costs
      const symptomPreset = preset.symptoms.find(s => curr.purpose.toLowerCase().includes(s.label.toLowerCase()));
      return acc + (symptomPreset ? symptomPreset.billingCost : 500);
    }, 0) + 12500; // Mock base revenue to look impressive

  // Chart data calculation
  const sourceCounts = appointments.reduce((acc, curr) => {
    acc[curr.source] = (acc[curr.source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const googleCount = sourceCounts['google'] || 0;
  const practoCount = sourceCounts['practo'] || 0;
  const websiteCount = sourceCounts['website'] || 0;
  const walkinCount = sourceCounts['walk-in'] || 0;
  const totalApts = appointments.length || 1;

  // Pie chart degree slices
  const googlePct = Math.round((googleCount / totalApts) * 100);
  const practoPct = Math.round((practoCount / totalApts) * 100);
  const websitePct = Math.round((websiteCount / totalApts) * 100);
  const walkinPct = Math.round((walkinCount / totalApts) * 100);

  const kpis = [
    { label: 'Total Patients', value: patients.length, change: '+12% vs last month', icon: Users, color: 'var(--secondary)' },
    { label: "Today's Appointments", value: appointments.length, change: '4 completed', icon: Calendar, color: 'var(--primary)' },
    { label: 'Daily Revenue', value: `₹${totalRevenue.toLocaleString()}`, change: '15% above target', icon: DollarSign, color: 'var(--emerald)' },
    { label: 'AI Reminders Pending', value: aiReminders.length, change: 'Needs approval', icon: Sparkles, color: 'var(--amber)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Banner & Clinic Selector */}
      <div className="glass-card flex-between animate-fade-in" style={{ 
        padding: '20px 24px', 
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)',
        border: '1px solid rgba(59, 130, 246, 0.15)'
      }}>
        <div>
          <span className="badge badge-blue" style={{ marginBottom: '8px' }}>Active Session</span>
          <h2 style={{ fontSize: '22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {preset.clinicName}
            <ShieldCheck size={18} color="var(--primary)" />
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Welcome back! Everything is updated. Toggle domain presets to inspect the CRM behaviors.
          </p>
        </div>

        {/* Domain Toggler */}
        <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.2)', border: '1px solid var(--border)', borderRadius: '12px', padding: '4px' }}>
          {(['dental', 'pediatric', 'general'] as ClinicType[]).map((type) => (
            <button
              key={type}
              onClick={() => {
                setClinicType(type);
                // Clear any preview
                updatePreview('registration', {});
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: clinicType === type ? 'var(--primary)' : 'transparent',
                color: clinicType === type ? 'white' : 'var(--text-secondary)',
                fontWeight: '700',
                fontSize: '12.5px',
                textTransform: 'uppercase',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: clinicType === type ? '0 4px 10px rgba(59, 130, 246, 0.3)' : 'none'
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Panel */}
      <div className="grid-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="glass-card animate-fade-in" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px',
              animationDelay: `${idx * 0.05}s`
            }}>
              <div>
                <span style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {kpi.label}
                </span>
                <h3 style={{ fontSize: '26px', fontWeight: '800', margin: '4px 0 2px 0' }}>
                  {kpi.value}
                </h3>
                <span style={{ fontSize: '11px', color: kpi.color, fontWeight: '700', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <TrendingUp size={12} />
                  {kpi.change}
                </span>
              </div>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: `rgba(255,255,255,0.02)`,
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: kpi.color
              }}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Grid: Quick Register Form & Custom Analytics Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '55% 45%', gap: '24px' }}>
        {/* Patient Register Container */}
        <div>
          <QuickRegister 
            clinicType={clinicType} 
            symptomPresets={preset.symptoms} 
            onRegister={onRegisterPatient}
            updatePreview={updatePreview}
          />
        </div>

        {/* Premium SVG Analytics charts */}
        <div className="glass-card flex-between" style={{ flexDirection: 'column', gap: '20px', alignItems: 'stretch' }}>
          <div>
            <h2 style={{ fontSize: '16px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Patient Acquisition Channels
              <ArrowUpRight size={16} color="var(--primary)" />
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Distribution of bookings across active networks</p>
          </div>

          {/* SVG Pie Chart */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', flex: 1 }}>
            <svg width="150" height="150" viewBox="0 0 150 150" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
              {/* Circular Background track */}
              <circle cx="75" cy="75" r="55" fill="none" stroke="var(--border)" strokeWidth="18" />
              
              {/* Google segment (Blue) */}
              <circle cx="75" cy="75" r="55" fill="none" stroke="var(--primary)" strokeWidth="18" 
                strokeDasharray={`${(googlePct / 100) * 345} 345`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />

              {/* Practo segment (Purple) */}
              <circle cx="75" cy="75" r="55" fill="none" stroke="var(--secondary)" strokeWidth="18" 
                strokeDasharray={`${(practoPct / 100) * 345} 345`}
                strokeDashoffset={`-${(googlePct / 100) * 345}`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />

              {/* Website segment (Emerald) */}
              <circle cx="75" cy="75" r="55" fill="none" stroke="var(--emerald)" strokeWidth="18" 
                strokeDasharray={`${(websitePct / 100) * 345} 345`}
                strokeDashoffset={`-${((googlePct + practoPct) / 100) * 345}`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />

              {/* Walkin segment (Amber) */}
              <circle cx="75" cy="75" r="55" fill="none" stroke="var(--amber)" strokeWidth="18" 
                strokeDasharray={`${(walkinPct / 100) * 345} 345`}
                strokeDashoffset={`-${((googlePct + practoPct + websitePct) / 100) * 345}`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />

              {/* Center hole detailing */}
              <circle cx="75" cy="75" r="40" fill="var(--bg-app)" style={{ transition: 'fill 0.3s ease' }} />
            </svg>

            {/* Legends */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--primary)' }}></span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Google Map ({googlePct}%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--secondary)' }}></span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Practo API ({practoPct}%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--emerald)' }}></span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Website Bot ({websitePct}%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--amber)' }}></span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Direct Walkin ({walkinPct}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Appointments & System Status */}
      <div className="glass-card">
        <h2 style={{ fontSize: '16px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={16} color="var(--primary)" />
          Upcoming Consultations
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '10px' }}>Time</th>
                <th style={{ padding: '10px' }}>Patient</th>
                <th style={{ padding: '10px' }}>Source</th>
                <th style={{ padding: '10px' }}>Purpose / Procedure</th>
                <th style={{ padding: '10px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.slice(0, 4).map((apt, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  <td style={{ padding: '12px 10px', fontWeight: 'bold' }}>{apt.time}</td>
                  <td style={{ padding: '12px 10px', fontWeight: '600', color: 'var(--text-primary)' }}>{apt.patientName}</td>
                  <td style={{ padding: '12px 10px' }}>
                    <span className={`badge ${
                      apt.source === 'google' ? 'badge-blue' : 
                      apt.source === 'practo' ? 'badge-purple' : 
                      apt.source === 'website' ? 'badge-emerald' : 'badge-amber'
                    }`}>
                      {apt.source}
                    </span>
                  </td>
                  <td style={{ padding: '12px 10px' }}>{apt.purpose}</td>
                  <td style={{ padding: '12px 10px' }}>
                    <span className={`badge ${
                      apt.status === 'confirmed' ? 'badge-blue' : 
                      apt.status === 'arrived' ? 'badge-emerald' : 
                      apt.status === 'checked-out' ? 'badge-purple' : 'badge-rose'
                    }`}>
                      {apt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
