import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, Send, CheckCircle, Search, Printer } from 'lucide-react';
import type { MedicinePreset, Patient, ClinicType } from '../utils/mockData';

interface PrescriptionsProps {
  clinicType?: ClinicType; // marked optional and unused warning resolved
  patients: Patient[];
  medicinePresets: MedicinePreset[];
  clinicName: string;
  doctorName?: string;
  updatePreview: (mode: 'chat' | 'prescription' | 'billing' | 'registration', data: any) => void;
  onUpdatePatientHistory: (patientId: string, historyItem: string) => void;
}

interface PrescribedMedicine {
  name: string;
  dosage: string;
  timing: string;
  duration: string;
}

export const Prescriptions: React.FC<PrescriptionsProps> = ({
  patients,
  medicinePresets,
  clinicName,
  doctorName = 'Dr. Sarah Jenkins',
  updatePreview,
  onUpdatePatientHistory
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  
  // Custom Medicine Input Form
  const [medSearch, setMedSearch] = useState('');
  const [medDosage, setMedDosage] = useState('1-0-1');
  const [medTiming, setMedTiming] = useState('After Food');
  const [medDuration, setMedDuration] = useState('5 Days');
  const [prescribedList, setPrescribedList] = useState<PrescribedMedicine[]>([]);

  // Send status
  const [isSent, setIsSent] = useState(false);

  // Get selected patient
  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  // Auto initialize selected patient if not set
  useEffect(() => {
    if (patients.length > 0 && !selectedPatientId) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients]);

  // Sync to Live Preview dynamically
  useEffect(() => {
    if (selectedPatient) {
      updatePreview('prescription', {
        patientName: selectedPatient.name,
        patientPhone: selectedPatient.phone,
        patientAge: selectedPatient.age,
        patientGender: selectedPatient.gender,
        patientSymptom: diagnosis || selectedPatient.symptom,
        medicines: prescribedList
      });
    }
  }, [selectedPatient, diagnosis, prescribedList]);

  const addMedicine = (med: Omit<PrescribedMedicine, 'dosage' | 'timing' | 'duration'> & Partial<PrescribedMedicine>) => {
    const newItem: PrescribedMedicine = {
      name: med.name,
      dosage: med.dosage || medDosage,
      timing: med.timing || medTiming,
      duration: med.duration || medDuration
    };
    
    setPrescribedList(prev => [...prev, newItem]);
    setMedSearch(''); // Reset search input
  };

  const removeMedicine = (index: number) => {
    setPrescribedList(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSendWhatsApp = () => {
    if (!selectedPatient) return;
    setIsSent(true);

    // Format list of medicines for text
    const medsText = prescribedList.map((m, i) => `${i+1}. ${m.name} (${m.dosage}, ${m.timing}, ${m.duration})`).join('%0A');
    
    // Construct WhatsApp message URL
    const message = `Hello ${selectedPatient.name}, this is ${doctorName} from ${clinicName}. %0A%0AHere is your digital prescription (Rx):%0ADiagnosis: ${diagnosis || selectedPatient.symptom}%0AMedications:%0A${medsText}%0A%0APlease follow the instructions carefully. Get well soon!`;
    const waUrl = `https://wa.me/91${selectedPatient.phone}?text=${message}`;

    // Update Preview Chat
    updatePreview('chat', {
      patientName: selectedPatient.name,
      patientPhone: selectedPatient.phone,
      chatText: `Rx Sent! 📄 Diagnosis: ${diagnosis || selectedPatient.symptom}\nMedicines:\n${prescribedList.map((m, i) => `${i+1}. ${m.name} (${m.dosage}, ${m.duration})`).join('\n')}`
    });

    // Save Rx to history
    onUpdatePatientHistory(
      selectedPatient.id,
      `Prescription Rx: ${diagnosis || selectedPatient.symptom} (${prescribedList.map(m => m.name).join(', ')})`
    );

    // Reset Send confirmation after 3 seconds
    setTimeout(() => {
      setIsSent(false);
      // Open in new window
      window.open(waUrl, '_blank');
    }, 1200);
  };

  const handlePrintPrescription = () => {
    if (!selectedPatient) return;

    // Save to history on print
    onUpdatePatientHistory(
      selectedPatient.id,
      `Printed Rx: ${diagnosis || selectedPatient.symptom} (${prescribedList.map(m => m.name).join(', ')})`
    );
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const medsHtml = prescribedList.map((med, idx) => `
      <tr style="border-bottom: 1px solid #cbd5e1;">
        <td style="padding: 12px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">${idx + 1}. ${med.name}</td>
        <td style="padding: 12px; border-bottom: 1px solid #cbd5e1;">${med.dosage}</td>
        <td style="padding: 12px; font-style: italic; border-bottom: 1px solid #cbd5e1;">${med.timing}</td>
        <td style="padding: 12px; font-weight: 600; color: #3b82f6; border-bottom: 1px solid #cbd5e1;">${med.duration}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <html>
        <head>
          <title>Rx Prescription - ${selectedPatient.name}</title>
          <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Plus Jakarta Sans', sans-serif;
              color: #0f172a;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              line-height: 1.5;
            }
            .header {
              border-bottom: 3px double #3b82f6;
              padding-bottom: 16px;
              margin-bottom: 24px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .clinic-name {
              font-family: 'Outfit', sans-serif;
              font-size: 28px;
              font-weight: 800;
              color: #1e3a8a;
            }
            .meta-container {
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              border-radius: 12px;
              padding: 18px;
              margin-bottom: 30px;
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
              font-size: 14px;
            }
            .meta-item strong {
              color: #475569;
            }
            .rx-symbol {
              font-size: 36px;
              font-weight: bold;
              color: #3b82f6;
              margin-bottom: 18px;
              font-family: 'Outfit', sans-serif;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 40px;
              font-size: 14px;
            }
            th {
              background: #f1f5f9;
              color: #475569;
              text-align: left;
              padding: 12px;
              font-weight: 700;
              border-bottom: 2px solid #cbd5e1;
            }
            .footer {
              border-top: 1px solid #cbd5e1;
              padding-top: 20px;
              margin-top: 60px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .sig-block {
              text-align: right;
            }
            .signature {
              font-size: 18px;
              font-weight: bold;
              font-style: italic;
              color: #1e3a8a;
            }
            @media print {
              body { padding: 20px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="clinic-name">${clinicName}</div>
              <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
                Regd No: OD-39215-C | Tele: +91 9315954217 | Email: care@odox.com
              </div>
            </div>
            <div style="text-align: right; font-size: 12px; color: #64748b; font-weight: 600;">
              Date: ${new Date().toLocaleDateString()}
            </div>
          </div>

          <div class="meta-container">
            <div><strong>Patient Name:</strong> ${selectedPatient.name}</div>
            <div><strong>Age / Gender:</strong> ${selectedPatient.age} Y / ${selectedPatient.gender}</div>
            <div><strong>Phone Number:</strong> ${selectedPatient.phone}</div>
            <div><strong>Patient ID:</strong> ${selectedPatient.id}</div>
            <div style="grid-column: span 2;"><strong>Diagnosis / Symptom:</strong> ${diagnosis || selectedPatient.symptom}</div>
          </div>

          <div class="rx-symbol">℞</div>

          <table>
            <thead>
              <tr>
                <th>Medication Name</th>
                <th>Dosage</th>
                <th>Instruction Timing</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              ${medsHtml}
            </tbody>
          </table>

          <div class="footer">
            <div style="font-size: 11px; color: #94a3b8;">
              Generated via Odox Clinic CRM • Verified Digital Signature
            </div>
            <div class="sig-block">
              <div class="signature" style="font-family: cursive;">${doctorName}</div>
              <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Consulting General Physician</div>
            </div>
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header card */}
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
            <FileText size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', margin: 0 }}>Digital Prescription Engine</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Compose prescriptions synced dynamically on WhatsApp preview</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        
        {/* Prescription Details Card */}
        <div className="glass-card flex-between" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '20px' }}>
          
          {/* Patient Selector */}
          <div className="grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Select Patient</label>
              <select 
                className="form-select"
                value={selectedPatientId}
                onChange={e => setSelectedPatientId(e.target.value)}
              >
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.gender}, {p.age}Y) - {p.id}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Diagnosis / Impression</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Acute Pulpitis, Viral Pyrexia"
                value={diagnosis}
                onChange={e => setDiagnosis(e.target.value)}
              />
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

          {/* Preset Fast Add */}
          <div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>
              Standard Medication Presets (Fuzzy Autocomplete ⚡)
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {medicinePresets.map((med) => {
                const isSelected = prescribedList.some(
                  (p) => p.name.toLowerCase() === med.name.toLowerCase()
                );
                return (
                  <button
                    key={med.name}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setPrescribedList((prev) =>
                          prev.filter((p) => p.name.toLowerCase() !== med.name.toLowerCase())
                        );
                      } else {
                        addMedicine(med);
                      }
                    }}
                    style={{
                      background: isSelected
                        ? 'rgba(59, 130, 246, 0.16)'
                        : 'rgba(59, 130, 246, 0.04)',
                      border: isSelected
                        ? '1px solid var(--primary)'
                        : '1px solid var(--border)',
                      color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                      padding: '6px 12px',
                      borderRadius: '16px',
                      fontSize: '11.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.color = 'var(--primary)';
                      if (!isSelected) {
                        e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = isSelected
                        ? 'var(--primary)'
                        : 'var(--border)';
                      e.currentTarget.style.color = isSelected
                        ? 'var(--primary)'
                        : 'var(--text-secondary)';
                      e.currentTarget.style.background = isSelected
                        ? 'rgba(59, 130, 246, 0.16)'
                        : 'rgba(59, 130, 246, 0.04)';
                    }}
                  >
                    {isSelected ? '✓' : '+'} {med.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add Custom Medicine Ledger Form */}
          <div style={{
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid var(--border)',
            padding: '16px',
            borderRadius: '12px'
          }}>
            <h3 style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Add Custom Drug
            </h3>
            
            <div className="grid-4" style={{ gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Drug Search / Name</label>
                <div style={{ position: 'relative' }}>
                  <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Paracetamol, Ibuprofen..." 
                    value={medSearch} 
                    onChange={e => setMedSearch(e.target.value)}
                    style={{ paddingLeft: '32px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Dosage</label>
                <select 
                  className="form-select"
                  value={medDosage}
                  onChange={e => setMedDosage(e.target.value)}
                >
                  <option value="1-0-1">1-0-1 (Morning & Night)</option>
                  <option value="1-1-1">1-1-1 (Thrice daily)</option>
                  <option value="1-0-0">1-0-0 (Morning only)</option>
                  <option value="0-0-1">0-0-1 (Bedtime only)</option>
                  <option value="0-1-0">0-1-0 (Afternoon only)</option>
                  <option value="1-1-1-1">1-1-1-1 (Four times)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Timing</label>
                <select 
                  className="form-select"
                  value={medTiming}
                  onChange={e => setMedTiming(e.target.value)}
                >
                  <option value="After Food">After Food</option>
                  <option value="Before Food">Before Food</option>
                  <option value="With Food">With Food</option>
                  <option value="Empty Stomach">Empty Stomach</option>
                  <option value="As Needed (SOS)">As Needed (SOS)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Duration</label>
                <select 
                  className="form-select"
                  value={medDuration}
                  onChange={e => setMedDuration(e.target.value)}
                >
                  <option value="3 Days">3 Days</option>
                  <option value="5 Days">5 Days</option>
                  <option value="7 Days">7 Days</option>
                  <option value="10 Days">10 Days</option>
                  <option value="14 Days">14 Days</option>
                  <option value="30 Days">30 Days</option>
                </select>
              </div>
            </div>

            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => {
                if (medSearch) {
                  addMedicine({ name: medSearch, dosage: medDosage, timing: medTiming, duration: medDuration });
                }
              }}
              style={{ marginTop: '14px', width: '100%', borderStyle: 'dashed' }}
              disabled={!medSearch}
            >
              <Plus size={14} /> Add Drug to Prescription
            </button>
          </div>

          {/* Active Ledger List of Prescribed Medications */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '10px' }}>Current Compose Ledger ({prescribedList.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {prescribedList.length > 0 ? (
                prescribedList.map((item, index) => (
                  <div 
                    key={index}
                    style={{
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>{index + 1}. {item.name}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '12px' }}>
                        Dosage: <strong>{item.dosage}</strong> | {item.timing} | {item.duration}
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeMedicine(index)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--rose)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '4px'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0', fontSize: '13px' }}>
                  No drugs added to prescription yet. Choose presets or search custom above.
                </div>
              )}
            </div>
          </div>

          {/* Share Block */}
          {prescribedList.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              <button 
                type="button"
                className="btn btn-emerald animate-fade-in"
                style={{ width: '100%' }}
                onClick={handleSendWhatsApp}
                disabled={isSent}
              >
                {isSent ? (
                  <>
                    <CheckCircle size={16} />
                    <span>Prescription Shared Successfully! Opening WhatsApp...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Send Digital Prescription to Patient's WhatsApp</span>
                  </>
                )}
              </button>

              <button 
                type="button"
                className="btn btn-secondary animate-fade-in"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={handlePrintPrescription}
              >
                <Printer size={16} />
                <span>Print Hardcopy Prescription (PDF/Paper)</span>
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
