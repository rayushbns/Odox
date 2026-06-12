import React, { useState } from 'react';
import { Calendar, Plus, Clock, User, Phone } from 'lucide-react';
import type { Appointment } from '../utils/mockData';

interface AppointmentsProps {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  onStatusChange: (id: string, status: Appointment['status']) => void;
}

export const Appointments: React.FC<AppointmentsProps> = ({ 
  appointments, 
  setAppointments,
  onStatusChange 
}) => {
  const [filterSource, setFilterSource] = useState<string>('all');
  
  // Add Appointment Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newTime, setNewTime] = useState('09:00 AM');
  const [newPurpose, setNewPurpose] = useState('');
  const [newSource, setNewSource] = useState<'google' | 'practo' | 'website' | 'walk-in'>('walk-in');

  // Filtered Appointments
  const filtered = appointments.filter(apt => {
    if (filterSource === 'all') return true;
    return apt.source === filterSource;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone || !newPurpose) return;

    const newApt: Appointment = {
      id: `apt-${Math.floor(10000 + Math.random() * 90000)}`,
      patientName: newName,
      phone: newPhone,
      time: newTime,
      source: newSource,
      status: 'confirmed',
      purpose: newPurpose
    };

    setAppointments(prev => [...prev, newApt]);
    
    // Reset Form
    setNewName('');
    setNewPhone('');
    setNewPurpose('');
    setShowAddForm(false);
  };

  const getSourceBadge = (source: Appointment['source']) => {
    switch(source) {
      case 'google': return <span className="badge badge-blue">Google Calendar</span>;
      case 'practo': return <span className="badge badge-purple">Practo API</span>;
      case 'website': return <span className="badge badge-emerald">Website Bot</span>;
      case 'walk-in': return <span className="badge badge-amber">Walk-in Slot</span>;
    }
  };

  const getStatusBadge = (status: Appointment['status']) => {
    switch(status) {
      case 'confirmed': return <span className="badge badge-blue">Confirmed</span>;
      case 'arrived': return <span className="badge badge-emerald">Arrived</span>;
      case 'checked-out': return <span className="badge badge-purple">Checked-Out</span>;
      case 'cancelled': return <span className="badge badge-rose">Cancelled</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Calendar Header */}
      <div className="glass-card flex-between">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'rgba(59, 130, 246, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)'
          }}>
            <Calendar size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', margin: 0 }}>Clinic Scheduler</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Multi-source appointments synced in real time</p>
          </div>
        </div>

        <button 
          className="btn btn-primary"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <Plus size={16} />
          <span>Book Appointment</span>
        </button>
      </div>

      {/* Manual Booking Drawer */}
      {showAddForm && (
        <div className="glass-card animate-fade-in glow-purple" style={{ border: '1px solid var(--secondary)' }}>
          <h3 style={{ fontSize: '15px', marginBottom: '14px', color: 'var(--secondary)' }}>New Consultation Booking</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="grid-3">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Patient Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newName} 
                  onChange={e => setNewName(e.target.value)} 
                  placeholder="Full Name"
                  required 
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone Number</label>
                <input 
                  type="tel" 
                  className="form-input" 
                  value={newPhone} 
                  onChange={e => setNewPhone(e.target.value)} 
                  placeholder="10-Digit Mobile" 
                  maxLength={10}
                  required 
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Scheduled Time</label>
                <select 
                  className="form-select"
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="01:00 PM">01:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                  <option value="06:00 PM">06:00 PM</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Purpose / Symptoms</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPurpose} 
                  onChange={e => setNewPurpose(e.target.value)} 
                  placeholder="e.g. Toothache Consult, Followup Check"
                  required 
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Booking Channel</label>
                <select 
                  className="form-select"
                  value={newSource}
                  onChange={e => setNewSource(e.target.value as any)}
                >
                  <option value="walk-in">Direct Walk-in</option>
                  <option value="google">Google Maps Sync</option>
                  <option value="practo">Practo Portal</option>
                  <option value="website">Website Online Form</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
              <button type="submit" className="btn btn-primary">Save Booking</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Grid Channel Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {[
          { id: 'all', label: 'All Sync Sources', count: appointments.length },
          { id: 'google', label: 'Google Calendar 🟢', count: appointments.filter(a => a.source === 'google').length },
          { id: 'practo', label: 'Practo Sync 🔵', count: appointments.filter(a => a.source === 'practo').length },
          { id: 'website', label: 'Website Bot 🟡', count: appointments.filter(a => a.source === 'website').length },
          { id: 'walk-in', label: 'Walk-ins / Manual 🟣', count: appointments.filter(a => a.source === 'walk-in').length },
        ].map((source) => (
          <button
            key={source.id}
            onClick={() => setFilterSource(source.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '20px',
              border: filterSource === source.id ? '1px solid var(--primary)' : '1px solid var(--border)',
              background: filterSource === source.id ? 'rgba(59, 130, 246, 0.08)' : 'rgba(255,255,255,0.02)',
              color: filterSource === source.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: '700',
              fontSize: '12.5px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {source.label}
            <span style={{
              background: filterSource === source.id ? 'var(--primary)' : 'var(--border)',
              color: filterSource === source.id ? 'white' : 'var(--text-secondary)',
              fontSize: '10px',
              fontWeight: '800',
              padding: '2px 7px',
              borderRadius: '10px',
              marginLeft: '4px'
            }}>{source.count}</span>
          </button>
        ))}
      </div>

      {/* Consolidated Calendar Table */}
      <div className="glass-card" style={{ padding: '8px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '14px 12px' }}>Timing</th>
                <th style={{ padding: '14px 12px' }}>Patient Details</th>
                <th style={{ padding: '14px 12px' }}>Sync Source</th>
                <th style={{ padding: '14px 12px' }}>Consultation Reason</th>
                <th style={{ padding: '14px 12px' }}>State</th>
                <th style={{ padding: '14px 12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((apt) => (
                  <tr key={apt.id} style={{ 
                    borderBottom: '1px solid var(--border)', 
                    color: 'var(--text-secondary)',
                    transition: 'background 0.2s ease' 
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.01)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '16px 12px', fontWeight: '800', color: 'var(--text-primary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} color="var(--primary)" />
                        {apt.time}
                      </div>
                    </td>
                    <td style={{ padding: '16px 12px' }}>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={13} color="var(--text-muted)" />
                        {apt.patientName}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                        <Phone size={11} />
                        {apt.phone}
                      </div>
                    </td>
                    <td style={{ padding: '16px 12px' }}>{getSourceBadge(apt.source)}</td>
                    <td style={{ padding: '16px 12px', fontWeight: '500' }}>{apt.purpose}</td>
                    <td style={{ padding: '16px 12px' }}>{getStatusBadge(apt.status)}</td>
                    <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        {apt.status === 'confirmed' && (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 10px', fontSize: '11.5px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--emerald)', border: '1px solid rgba(16, 185, 129, 0.2)' }}
                            onClick={() => onStatusChange(apt.id, 'arrived')}
                          >
                            Arrived
                          </button>
                        )}
                        {apt.status === 'arrived' && (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 10px', fontSize: '11.5px', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--secondary)', border: '1px solid rgba(139, 92, 246, 0.2)' }}
                            onClick={() => onStatusChange(apt.id, 'checked-out')}
                          >
                            Checkout
                          </button>
                        )}
                        {apt.status !== 'checked-out' && apt.status !== 'cancelled' && (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 10px', fontSize: '11.5px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--rose)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                            onClick={() => onStatusChange(apt.id, 'cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                        {(apt.status === 'checked-out' || apt.status === 'cancelled') && (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic', paddingRight: '8px' }}>
                            Archived
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
                    No sync records found matching this channel.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
