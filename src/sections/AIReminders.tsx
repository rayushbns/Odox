import React, { useState } from 'react';
import { Sparkles, CheckCircle2, MessageSquareCode, Edit, Play } from 'lucide-react';
import type { AIReminderPreset, Patient } from '../utils/mockData';

interface AIRemindersProps {
  reminders: AIReminderPreset[];
  setReminders: React.Dispatch<React.SetStateAction<AIReminderPreset[]>>;
  patients: Patient[];
  clinicName?: string;
  updatePreview: (mode: 'chat' | 'prescription' | 'billing' | 'registration', data: any) => void;
}

export const AIReminders: React.FC<AIRemindersProps> = ({
  reminders,
  setReminders,
  patients,
  updatePreview
}) => {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  const [sentIdx, setSentIdx] = useState<number | null>(null);

  const startEdit = (idx: number, currentText: string) => {
    setEditingIdx(idx);
    setEditingText(currentText);
  };

  const saveEdit = (idx: number) => {
    setReminders(prev => prev.map((rem, i) => {
      if (i === idx) {
        return { ...rem, suggestedText: editingText };
      }
      return rem;
    }));
    setEditingIdx(null);
  };

  const handleApproveAndSend = (idx: number, rem: AIReminderPreset) => {
    setSentIdx(idx);
    
    // Sync with live preview chat view
    updatePreview('chat', {
      patientName: rem.patientName,
      chatText: rem.suggestedText
    });

    // Query patient phone number
    const patientRecord = patients.find(p => p.name.toLowerCase() === rem.patientName.toLowerCase());
    const phone = patientRecord?.phone || "9315954217";

    // Create WA Web API Link
    const waUrl = `https://wa.me/91${phone}?text=${encodeURIComponent(rem.suggestedText)}`;

    // Animate removal from queue
    setTimeout(() => {
      setSentIdx(null);
      // Remove from list
      setReminders(prev => prev.filter((_, i) => i !== idx));
      // Trigger redirect
      window.open(waUrl, '_blank');
    }, 1200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div className="glass-card flex-between" style={{ 
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)',
        border: '1px solid rgba(16, 185, 129, 0.15)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'rgba(16, 185, 129, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--emerald)'
          }}>
            <Sparkles size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', margin: 0 }}>AI Auto-Reminders Control</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Odox AI automatically scans history and suggests smart patient follow-ups.
            </p>
          </div>
        </div>
      </div>

      {/* Main Reminder List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {reminders.length > 0 ? (
          reminders.map((rem, idx) => (
            <div 
              key={idx} 
              className={`glass-card animate-fade-in ${sentIdx === idx ? 'glow-emerald' : ''}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                borderLeft: sentIdx === idx 
                  ? '4px solid var(--emerald)' 
                  : '4px solid var(--secondary)',
                transition: 'all 0.3s ease',
                transform: sentIdx === idx ? 'scale(0.98)' : 'none',
                opacity: sentIdx === idx ? 0.7 : 1
              }}
            >
              {/* Card Meta Details */}
              <div className="flex-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={`badge ${
                    rem.triggerType.includes('Check') ? 'badge-blue' : 
                    rem.triggerType.includes('Vaccine') ? 'badge-purple' : 'badge-amber'
                  }`}>
                    {rem.triggerType}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    Triggered for: <strong>{rem.patientName}</strong>
                  </span>
                </div>
                
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  {rem.condition}
                </span>
              </div>

              {/* Chat Message Bubble Mock */}
              <div style={{
                background: 'rgba(15, 23, 42, 0.2)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '16px',
                position: 'relative'
              }}>
                <div style={{ 
                  position: 'absolute', 
                  top: '-10px', 
                  left: '20px', 
                  background: 'var(--bg-card)', 
                  padding: '2px 8px', 
                  borderRadius: '10px', 
                  fontSize: '9.5px', 
                  fontWeight: 'bold', 
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <MessageSquareCode size={11} color="var(--secondary)" />
                  SUGGESTED WHATSAPP CHECK-IN
                </div>

                {editingIdx === idx ? (
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={editingText}
                    onChange={e => setEditingText(e.target.value)}
                    style={{ fontSize: '13.5px', marginTop: '4px', width: '100%' }}
                  />
                ) : (
                  <p style={{ fontSize: '13.5px', color: 'var(--text-primary)', marginTop: '4px', fontStyle: 'italic', lineHeight: '1.45' }}>
                    "{rem.suggestedText}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                {editingIdx === idx ? (
                  <>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '8px 16px', fontSize: '12.5px' }}
                      onClick={() => saveEdit(idx)}
                    >
                      Save Changes
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '8px 16px', fontSize: '12.5px' }}
                      onClick={() => setEditingIdx(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '8px 16px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
                      onClick={() => startEdit(idx, rem.suggestedText)}
                    >
                      <Edit size={13} />
                      Edit Message
                    </button>
                    
                    <button 
                      className="btn btn-emerald" 
                      style={{ padding: '8px 18px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
                      onClick={() => handleApproveAndSend(idx, rem)}
                      disabled={sentIdx !== null}
                    >
                      {sentIdx === idx ? (
                        <>
                          <CheckCircle2 size={13} />
                          Approving...
                        </>
                      ) : (
                        <>
                          <Play size={13} fill="white" />
                          Approve & Send
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <Sparkles size={36} style={{ marginBottom: '14px', color: 'var(--emerald)' }} className="pulse-glow" />
            <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '4px' }}>All AI Reminders Handled</h3>
            <p style={{ fontSize: '12.5px' }}>
              The check-in queue is fully processed. High five! ✋
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
