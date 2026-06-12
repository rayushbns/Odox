import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { LivePreview } from './components/LivePreview';
import { CLINIC_PRESETS } from './utils/mockData';
import type { ClinicType, Appointment, Patient, AIReminderPreset } from './utils/mockData';
import { Dashboard } from './sections/Dashboard';
import { Appointments } from './sections/Appointments';
import { Prescriptions } from './sections/Prescriptions';
import { Billing } from './sections/Billing';
import { AIReminders } from './sections/AIReminders';
import { isSupabaseConfigured, supabase } from './utils/supabaseClient';
import { Database, AlertCircle, RefreshCw } from 'lucide-react';

function App() {
  // Theme & Clinic State
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [clinicType, setClinicType] = useState<ClinicType>('dental');

  // Dynamic Databases
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [reminders, setReminders] = useState<AIReminderPreset[]>([]);

  // Supabase Sync State
  const [isLoading, setIsLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Navigation Tab
  const [currentTab, setCurrentTab] = useState('dashboard');

  // Live Preview State
  const [previewMode, setPreviewMode] = useState<'chat' | 'prescription' | 'billing' | 'registration'>('chat');
  const [previewData, setPreviewData] = useState<any>({});

  const preset = CLINIC_PRESETS[clinicType];

  // Set initial clinic data upon type switch
  useEffect(() => {
    let active = true;

    async function loadData() {
      if (isSupabaseConfigured && supabase) {
        setIsLoading(true);
        try {
          // Check if table structure exists by querying count on patients
          const { count, error: countError } = await supabase
            .from('patients')
            .select('*', { count: 'exact', head: true });
          
          if (countError) throw countError;

          // Seeding: If tables are completely empty, populate them with initial mock data
          if (count === 0) {
            // Seed unique patients
            const uniquePatientsMap = new Map<string, Patient>();
            Object.values(CLINIC_PRESETS).forEach(p => {
              p.initialPatients.forEach(pat => uniquePatientsMap.set(pat.id, pat));
            });
            const seedPatients = Array.from(uniquePatientsMap.values()).map(p => ({
              id: p.id,
              name: p.name,
              phone: p.phone,
              age: p.age,
              gender: p.gender,
              symptom: p.symptom,
              joined_date: p.joinedDate,
              last_visit: p.lastVisit || null,
              medical_history: p.medicalHistory || []
            }));
            await supabase.from('patients').insert(seedPatients);

            // Seed appointments
            const seedAppointments: any[] = [];
            Object.entries(CLINIC_PRESETS).forEach(([type, cp]) => {
              cp.initialAppointments.forEach(apt => {
                seedAppointments.push({
                  id: apt.id,
                  patient_name: apt.patientName,
                  phone: apt.phone,
                  time: apt.time,
                  source: apt.source,
                  status: apt.status,
                  purpose: apt.purpose,
                  clinic_type: type
                });
              });
            });
            await supabase.from('appointments').insert(seedAppointments);

            // Seed reminders
            const seedReminders: any[] = [];
            Object.entries(CLINIC_PRESETS).forEach(([type, cp]) => {
              cp.aiReminders.forEach(rem => {
                seedReminders.push({
                  trigger_type: rem.triggerType,
                  patient_name: rem.patientName,
                  condition: rem.condition,
                  suggested_text: rem.suggestedText,
                  clinic_type: type
                });
              });
            });
            await supabase.from('reminders').insert(seedReminders);
          }

          // Fetch active data
          const { data: dbPatients, error: patErr } = await supabase.from('patients').select('*');
          if (patErr) throw patErr;

          const { data: dbAppointments, error: aptErr } = await supabase
            .from('appointments')
            .select('*')
            .eq('clinic_type', clinicType);
          if (aptErr) throw aptErr;

          const { data: dbReminders, error: remErr } = await supabase
            .from('reminders')
            .select('*')
            .eq('clinic_type', clinicType);
          if (remErr) throw remErr;

          if (active) {
            setPatients(dbPatients.map(p => ({
              id: p.id,
              name: p.name,
              phone: p.phone,
              age: p.age,
              gender: p.gender,
              symptom: p.symptom,
              joinedDate: p.joined_date,
              lastVisit: p.last_visit || undefined,
              medicalHistory: p.medical_history || []
            })));

            setAppointments(dbAppointments.map(a => ({
              id: a.id,
              patientName: a.patient_name,
              phone: a.phone,
              time: a.time,
              source: a.source as any,
              status: a.status as any,
              purpose: a.purpose
            })));

            setReminders(dbReminders.map(r => ({
              dbId: r.id,
              triggerType: r.trigger_type,
              patientName: r.patient_name,
              condition: r.condition,
              suggestedText: r.suggested_text
            })));

            setDbError(null);
          }
        } catch (err: any) {
          console.warn("Supabase fetch failed, fallback to mock data:", err);
          if (active) {
            setDbError(err.message || "Failed to fetch from Supabase");
            setAppointments(preset.initialAppointments);
            setPatients(preset.initialPatients);
            setReminders(preset.aiReminders);
          }
        } finally {
          if (active) {
            setIsLoading(false);
          }
        }
      } else {
        // Fallback to presets when offline
        if (active) {
          setAppointments(preset.initialAppointments);
          setPatients(preset.initialPatients);
          setReminders(preset.aiReminders);
          setDbError(null);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [clinicType]);

  // Apply Theme class
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Handle auto preview mode selection on tab change
  useEffect(() => {
    switch (currentTab) {
      case 'dashboard':
        setPreviewMode('chat');
        setPreviewData({
          patientName: patients[0]?.name || 'Patient',
          chatText: `Hi! Welcome to ${preset.clinicName}. How can we support you today?`
        });
        break;
      case 'appointments':
        setPreviewMode('registration');
        if (patients.length > 0) {
          setPreviewData({
            patientId: patients[0].id,
            patientName: patients[0].name,
            patientPhone: patients[0].phone,
            patientAge: patients[0].age,
            patientGender: patients[0].gender,
            patientSymptom: patients[0].symptom
          });
        }
        break;
      case 'prescriptions':
        setPreviewMode('prescription');
        if (patients.length > 0) {
          setPreviewData({
            patientName: patients[0].name,
            patientPhone: patients[0].phone,
            patientAge: patients[0].age,
            patientGender: patients[0].gender,
            patientSymptom: patients[0].symptom,
            medicines: []
          });
        }
        break;
      case 'billing':
        setPreviewMode('billing');
        if (patients.length > 0) {
          setPreviewData({
            patientName: patients[0].name,
            patientPhone: patients[0].phone,
            billingItems: [],
            discount: 0,
            tax: 18,
            paymentMethod: 'UPI / QR Scanner'
          });
        }
        break;
      case 'reminders':
        setPreviewMode('chat');
        if (reminders.length > 0) {
          setPreviewData({
            patientName: reminders[0].patientName,
            chatText: reminders[0].suggestedText
          });
        }
        break;
      default:
        setPreviewMode('chat');
    }
  }, [currentTab, clinicType, patients, reminders]);

  // Shared state helpers
  const handleRegisterPatient = async (newPatient: Patient) => {
    setPatients(prev => [newPatient, ...prev]);

    // Also auto-add a Walk-in Appointment for them
    const newApt: Appointment = {
      id: `apt-${Math.floor(10000 + Math.random() * 90000)}`,
      patientName: newPatient.name,
      phone: newPatient.phone,
      time: '12:30 PM',
      source: 'walk-in',
      status: 'confirmed',
      purpose: newPatient.symptom
    };
    setAppointments(prev => [newApt, ...prev]);

    if (isSupabaseConfigured && supabase && !dbError) {
      try {
        await supabase.from('patients').insert({
          id: newPatient.id,
          name: newPatient.name,
          phone: newPatient.phone,
          age: newPatient.age,
          gender: newPatient.gender,
          symptom: newPatient.symptom,
          joined_date: newPatient.joinedDate,
          last_visit: newPatient.lastVisit || null,
          medical_history: newPatient.medicalHistory || []
        });

        await supabase.from('appointments').insert({
          id: newApt.id,
          patient_name: newApt.patientName,
          phone: newApt.phone,
          time: newApt.time,
          source: newApt.source,
          status: newApt.status,
          purpose: newApt.purpose,
          clinic_type: clinicType
        });
      } catch (err) {
        console.error("Supabase patient registration sync failed", err);
      }
    }
  };

  const handleStatusChange = async (id: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === id) {
        return { ...apt, status };
      }
      return apt;
    }));

    if (isSupabaseConfigured && supabase && !dbError) {
      try {
        await supabase.from('appointments').update({ status }).eq('id', id);
      } catch (err) {
        console.error("Supabase appointment status update failed", err);
      }
    }
  };

  const handleUpdateAppointments = async (
    value: React.SetStateAction<Appointment[]>
  ) => {
    let nextApts: Appointment[];
    if (typeof value === 'function') {
      nextApts = value(appointments);
    } else {
      nextApts = value;
    }

    // Identify if any appointments were added
    const added = nextApts.filter(a => !appointments.some(prev => prev.id === a.id));

    setAppointments(nextApts);

    if (isSupabaseConfigured && supabase && !dbError && added.length > 0) {
      try {
        for (const apt of added) {
          await supabase.from('appointments').insert({
            id: apt.id,
            patient_name: apt.patientName,
            phone: apt.phone,
            time: apt.time,
            source: apt.source,
            status: apt.status,
            purpose: apt.purpose,
            clinic_type: clinicType
          });
        }
      } catch (err) {
        console.error("Supabase new appointment addition failed", err);
      }
    }
  };

  const handleUpdateReminders = async (
    value: React.SetStateAction<AIReminderPreset[]>
  ) => {
    let nextReminders: AIReminderPreset[];
    if (typeof value === 'function') {
      nextReminders = value(reminders);
    } else {
      nextReminders = value;
    }

    // Determine edited and deleted reminders
    const deleted = reminders.filter(prev => 
      !nextReminders.some(r => r.patientName === prev.patientName && r.triggerType === prev.triggerType)
    );

    const edited = nextReminders.filter(curr => {
      const prev = reminders.find(p => p.patientName === curr.patientName && p.triggerType === curr.triggerType);
      return prev && prev.suggestedText !== curr.suggestedText;
    });

    setReminders(nextReminders);

    if (isSupabaseConfigured && supabase && !dbError) {
      try {
        // Sync deletions
        for (const r of deleted) {
          if (r.dbId) {
            await supabase.from('reminders').delete().eq('id', r.dbId);
          } else {
            await supabase.from('reminders')
              .delete()
              .eq('patient_name', r.patientName)
              .eq('trigger_type', r.triggerType)
              .eq('clinic_type', clinicType);
          }
        }

        // Sync edits
        for (const r of edited) {
          if (r.dbId) {
            await supabase.from('reminders').update({ suggested_text: r.suggestedText }).eq('id', r.dbId);
          } else {
            await supabase.from('reminders')
              .update({ suggested_text: r.suggestedText })
              .eq('patient_name', r.patientName)
              .eq('trigger_type', r.triggerType)
              .eq('clinic_type', clinicType);
          }
        }
      } catch (err) {
        console.error("Supabase reminders sync failed", err);
      }
    }
  };

  const updatePreview = (mode: 'chat' | 'prescription' | 'billing' | 'registration', data: any) => {
    setPreviewMode(mode);
    setPreviewData(data);
  };

  const renderActiveSection = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <Dashboard 
            clinicType={clinicType}
            setClinicType={setClinicType}
            preset={preset}
            patients={patients}
            appointments={appointments}
            aiReminders={reminders}
            onRegisterPatient={handleRegisterPatient}
            updatePreview={updatePreview}
          />
        );
      case 'appointments':
        return (
          <Appointments 
            appointments={appointments}
            setAppointments={handleUpdateAppointments}
            onStatusChange={handleStatusChange}
          />
        );
      case 'prescriptions':
        return (
          <Prescriptions 
            clinicType={clinicType}
            patients={patients}
            medicinePresets={preset.medicines}
            clinicName={preset.clinicName}
            updatePreview={updatePreview}
          />
        );
      case 'billing':
        return (
          <Billing 
            clinicType={clinicType}
            patients={patients}
            billingPresets={preset.billingItems}
            clinicName={preset.clinicName}
            updatePreview={updatePreview}
          />
        );
      case 'reminders':
        return (
          <AIReminders 
            reminders={reminders}
            setReminders={handleUpdateReminders}
            clinicName={preset.clinicName}
            updatePreview={updatePreview}
          />
        );
      default:
        return <div>Section not found</div>;
    }
  };

  return (
    <div className="app-container">
      {/* Workspace Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        theme={theme}
        setTheme={setTheme}
      />

      {/* Main Workspace Frame */}
      <main className="main-content">
        
        {/* Unified Top Banner Header */}
        <header className="flex-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '18px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0, letterSpacing: '-0.5px' }}>
              Clinic Central Console
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Odox Smart Health Portal • Practo, Google Maps & Web Chat Synced
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Supabase Status Indicator */}
            {isSupabaseConfigured ? (
              dbError ? (
                <div 
                  title={dbError}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px 12px', borderRadius: '12px', color: 'var(--rose)' }}
                >
                  <AlertCircle size={13} />
                  <strong>Supabase Error (Mock Mode)</strong>
                </div>
              ) : isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '12px' }}>
                  <RefreshCw size={13} className="spin" />
                  <strong>Syncing Supabase...</strong>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '6px 12px', borderRadius: '12px', color: 'var(--emerald)' }}>
                  <Database size={13} />
                  <strong>Supabase Connected</strong>
                </div>
              )
            ) : (
              <div 
                title="To connect a real DB, configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
                style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '6px 12px', borderRadius: '12px', color: 'var(--amber)' }}
              >
                <Database size={13} />
                <strong>Supabase Offline (Mock Mode)</strong>
              </div>
            )}

            {/* Direct Indicators */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '12px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--emerald)', boxShadow: '0 0 8px var(--emerald)' }}></span>
              <strong>Server Online</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '12px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }}></span>
              <strong>Sync Channels (3/3)</strong>
            </div>
          </div>
        </header>

        {/* Center Pane and LivePreview Phone mockup */}
        <div className="workspace-layout">
          <div className="center-pane">
            {renderActiveSection()}
          </div>

          {/* Right Floating Smartphone Preview Device */}
          <div className="preview-pane">
            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '10px', textAlign: 'center', fontWeight: 'bold' }}>
              Patient Live WhatsApp Simulator
            </h3>
            <LivePreview 
              mode={previewMode}
              clinicType={clinicType}
              clinicName={preset.clinicName}
              data={previewData}
            />
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
