import React, { useState, useEffect, useRef } from 'react';
import { UserPlus, User, Phone, CalendarRange, Sparkles } from 'lucide-react';
import type { ClinicType, SymptomPreset } from '../utils/mockData';

interface QuickRegisterProps {
  clinicType?: ClinicType; // marked optional and unused warning resolved
  symptomPresets: SymptomPreset[];
  onRegister: (patient: {
    id: string;
    name: string;
    phone: string;
    age: number;
    gender: string;
    symptom: string;
    joinedDate: string;
  }) => void;
  updatePreview: (mode: 'chat' | 'prescription' | 'billing' | 'registration', data: any) => void;
}

export const QuickRegister: React.FC<QuickRegisterProps> = ({ 
  symptomPresets, 
  onRegister,
  updatePreview
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [symptom, setSymptom] = useState('');

  // Speed Gamification Timer
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [finishTime, setFinishTime] = useState<number | null>(null);
  const timerIntervalRef = useRef<any>(null);

  // Start timer on first input keypress
  const handleInputChange = (fieldSetter: (val: string) => void, val: string) => {
    fieldSetter(val);
    if (!isTimerRunning && !finishTime && (name || phone || age || symptom)) {
      setIsTimerRunning(true);
    }
  };

  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev >= 99) {
            clearInterval(timerIntervalRef.current!);
            setIsTimerRunning(false);
            return 99;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning]);

  // Sync to LivePreview dynamically as inputs change
  useEffect(() => {
    if (name || phone || age || symptom) {
      updatePreview('registration', {
        patientName: name || 'Enter Name...',
        patientPhone: phone || 'Enter Phone...',
        patientAge: age ? parseInt(age) : undefined,
        patientGender: gender,
        patientSymptom: symptom || 'Enter Symptoms...'
      });
    }
  }, [name, phone, age, gender, symptom]);

  const selectPreset = (preset: SymptomPreset) => {
    setSymptom(preset.label);
    if (!isTimerRunning && !finishTime) {
      setIsTimerRunning(true);
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setAge('');
    setGender('Male');
    setSymptom('');
    setTimerSeconds(0);
    setIsTimerRunning(false);
    setFinishTime(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !age || !symptom) return;

    // Generate unique ID
    const newId = `OD-${Math.floor(10000 + Math.random() * 90000)}-P`;
    
    // Stop and record time
    setIsTimerRunning(false);
    setFinishTime(timerSeconds);

    const newPatient = {
      id: newId,
      name,
      phone,
      age: parseInt(age),
      gender,
      symptom,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    // Register Patient
    onRegister(newPatient);

    // Lock ID Badge on Preview Screen
    updatePreview('registration', {
      patientId: newId,
      patientName: name,
      patientPhone: phone,
      patientAge: parseInt(age),
      patientGender: gender,
      patientSymptom: symptom
    });
  };

  return (
    <div className="glass-card animate-fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
      
      {/* Visual Accent Corner Decorator */}
      <div style={{
        position: 'absolute',
        top: '-20px',
        right: '-20px',
        width: '120px',
        height: '120px',
        background: 'radial-gradient(circle, var(--secondary-glow) 0%, transparent 70%)',
        borderRadius: '50%',
        zIndex: 0,
        pointerEvents: 'none'
      }}></div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'rgba(139, 92, 246, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--secondary)'
          }}>
            <UserPlus size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', margin: 0 }}>Register Patient</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Target: Under 1 minute registration</p>
          </div>
        </div>

        {/* Speed Timer Widget */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid var(--border)',
          padding: '6px 12px',
          borderRadius: '20px'
        }}>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            background: isTimerRunning ? 'var(--emerald)' : finishTime ? 'var(--primary)' : 'var(--text-muted)',
            boxShadow: isTimerRunning ? '0 0 10px var(--emerald)' : 'none',
            display: 'inline-block'
          }}></span>
          <span style={{ 
            fontFamily: 'monospace', 
            fontSize: '13px', 
            fontWeight: 'bold',
            color: finishTime && finishTime <= 60 ? 'var(--emerald)' : finishTime ? 'var(--rose)' : 'var(--text-primary)'
          }}>
            {finishTime !== null ? `${finishTime}s` : `${timerSeconds}s`}
          </span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 'bold' }}>
            {finishTime !== null ? 'Done' : 'Timer'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative', zIndex: 1 }}>
        <div className="grid-2">
          {/* Patient Name */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Patient Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                className="form-input" 
                placeholder="Full Name" 
                value={name}
                onChange={(e) => handleInputChange(setName, e.target.value)}
                style={{ paddingLeft: '38px' }}
                required 
              />
            </div>
          </div>

          {/* Patient Phone */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Phone Number</label>
            <div style={{ position: 'relative' }}>
              <Phone size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="tel" 
                className="form-input" 
                placeholder="10-Digit Mobile" 
                value={phone}
                onChange={(e) => handleInputChange(setPhone, e.target.value)}
                style={{ paddingLeft: '38px' }}
                maxLength={10}
                required 
              />
            </div>
          </div>
        </div>

        <div className="grid-2">
          {/* Patient Age */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Age (Years)</label>
            <div style={{ position: 'relative' }}>
              <CalendarRange size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="number" 
                className="form-input" 
                placeholder="e.g. 28" 
                value={age}
                onChange={(e) => handleInputChange(setAge, e.target.value)}
                style={{ paddingLeft: '38px' }}
                min={0}
                max={120}
                required 
              />
            </div>
          </div>

          {/* Patient Gender */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Gender</label>
            <select 
              className="form-select"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Symptoms / Complaints */}
        <div className="form-group" style={{ marginBottom: 4 }}>
          <label className="form-label">Primary Symptom / Complaint</label>
          <textarea 
            className="form-textarea" 
            rows={2} 
            placeholder="Describe active complaints..." 
            value={symptom}
            onChange={(e) => handleInputChange(setSymptom, e.target.value)}
            required
          />
        </div>

        {/* Quick presets tags to register < 1 min */}
        <div>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>
            Click Symptom Preset (Speeds Up Entry ⚡)
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {symptomPresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => selectPreset(preset)}
                style={{
                  background: symptom === preset.label ? 'rgba(59, 130, 246, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                  border: symptom === preset.label ? '1px solid var(--primary)' : '1px solid var(--border)',
                  color: symptom === preset.label ? 'var(--primary)' : 'var(--text-secondary)',
                  padding: '6px 12px',
                  borderRadius: '16px',
                  fontSize: '11.5px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                + {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Submission and Results */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '6px' }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={!name || !phone || !age || !symptom}
          >
            Create Digital Card
          </button>
          
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={resetForm}
          >
            Clear
          </button>
        </div>

        {/* Success feedback with achievement check */}
        {finishTime !== null && (
          <div className="animate-fade-in" style={{
            background: finishTime <= 60 ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
            border: finishTime <= 60 ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '10px',
            padding: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginTop: '8px'
          }}>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: finishTime <= 60 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: finishTime <= 60 ? 'var(--emerald)' : 'var(--rose)',
              fontWeight: 'bold',
              fontSize: '12px'
            }}>
              {finishTime <= 60 ? '✓' : '!'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: finishTime <= 60 ? 'var(--emerald)' : 'var(--rose)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {finishTime <= 60 ? '1-Minute Target Met! 🚀' : 'Target Overrun!'}
                {finishTime <= 30 && <Sparkles size={14} className="pulse-glow" />}
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                Registered {name} in <strong>{finishTime} seconds</strong>. Card generated on simulator.
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
