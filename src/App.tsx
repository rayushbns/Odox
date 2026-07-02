import { useState, useEffect, useRef } from 'react';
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
import { Database, AlertCircle, RefreshCw, Minimize2, MessageSquare, X } from 'lucide-react';
import { AuthPage } from './components/AuthPage';

function App() {
  // Authentication State
  const [user, setUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Theme & Clinic State
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [clinicType, setClinicType] = useState<ClinicType>('dental');
  const [isSimulatorMinimized, setIsSimulatorMinimized] = useState(false);
  const [isSimulatorClosed, setIsSimulatorClosed] = useState(() => {
    const saved = localStorage.getItem('odox_simulator_closed');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('odox_simulator_closed', isSimulatorClosed.toString());
  }, [isSimulatorClosed]);
  const [simulatorWidth, setSimulatorWidth] = useState(() => {
    const saved = localStorage.getItem('odox_simulator_width');
    return saved ? parseInt(saved, 10) : 380;
  });
  const [isDragging, setIsDragging] = useState(false);
  const previewPaneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('odox_simulator_width', simulatorWidth.toString());
  }, [simulatorWidth]);
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (previewPaneRef.current) {
        const rect = previewPaneRef.current.getBoundingClientRect();
        const newWidth = rect.right - moveEvent.clientX;
        setSimulatorWidth(Math.min(600, Math.max(220, newWidth)));
      }
    };

    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Check auth session on mount
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      // Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setUser(session.user);
        }
        setAuthLoading(false);
      }).catch(err => {
        console.error("Error fetching session:", err);
        setAuthLoading(false);
      });

      // Subscribe to auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Mock Mode: read from localStorage
      const mockSession = localStorage.getItem('odox_mock_session');
      if (mockSession) {
        setUser(JSON.parse(mockSession));
      }
      setAuthLoading(false);
    }
  }, []);

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('odox_mock_session');
      setUser(null);
    }
  };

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
  const clinicName = user?.user_metadata?.clinic_name || preset.clinicName;
  const doctorName = user?.user_metadata?.doctor_name || 'Dr. Sarah Jenkins';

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
            
            // Fallback to presets with localStorage persistence
            const localPatientsKey = `odox_mock_patients_${clinicType}`;
            const localAptsKey = `odox_mock_appointments_${clinicType}`;
            const localRemsKey = `odox_mock_reminders_${clinicType}`;
            const savedPatients = localStorage.getItem(localPatientsKey);
            const savedApts = localStorage.getItem(localAptsKey);
            const savedRems = localStorage.getItem(localRemsKey);
            
            setPatients(savedPatients ? JSON.parse(savedPatients) : preset.initialPatients);
            setAppointments(savedApts ? JSON.parse(savedApts) : preset.initialAppointments);
            setReminders(savedRems ? JSON.parse(savedRems) : preset.aiReminders);
          }
        } finally {
          if (active) {
            setIsLoading(false);
          }
        }
      } else {
        // Fallback to presets when offline with local storage persistence
        if (active) {
          const localPatientsKey = `odox_mock_patients_${clinicType}`;
          const localAptsKey = `odox_mock_appointments_${clinicType}`;
          const localRemsKey = `odox_mock_reminders_${clinicType}`;

          const savedPatients = localStorage.getItem(localPatientsKey);
          const savedApts = localStorage.getItem(localAptsKey);
          const savedRems = localStorage.getItem(localRemsKey);

          let currentPatients = preset.initialPatients;
          let currentApts = preset.initialAppointments;
          let currentRems = preset.aiReminders;

          if (savedPatients) {
            currentPatients = JSON.parse(savedPatients);
          } else {
            localStorage.setItem(localPatientsKey, JSON.stringify(preset.initialPatients));
          }

          if (savedApts) {
            currentApts = JSON.parse(savedApts);
          } else {
            localStorage.setItem(localAptsKey, JSON.stringify(preset.initialAppointments));
          }

          if (savedRems) {
            currentRems = JSON.parse(savedRems);
          } else {
            localStorage.setItem(localRemsKey, JSON.stringify(preset.aiReminders));
          }

          setPatients(currentPatients);
          setAppointments(currentApts);
          setReminders(currentRems);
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
          chatText: `Hi! Welcome to ${clinicName}. How can we support you today?`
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
    let updatedPatients: Patient[] = [];
    setPatients(prev => {
      updatedPatients = [newPatient, ...prev];
      if (!isSupabaseConfigured || dbError) {
        localStorage.setItem(`odox_mock_patients_${clinicType}`, JSON.stringify(updatedPatients));
      }
      return updatedPatients;
    });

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
    let updatedApts: Appointment[] = [];
    setAppointments(prev => {
      updatedApts = [newApt, ...prev];
      if (!isSupabaseConfigured || dbError) {
        localStorage.setItem(`odox_mock_appointments_${clinicType}`, JSON.stringify(updatedApts));
      }
      return updatedApts;
    });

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
    let updatedApts: Appointment[] = [];
    setAppointments(prev => {
      updatedApts = prev.map(apt => {
        if (apt.id === id) {
          return { ...apt, status };
        }
        return apt;
      });
      if (!isSupabaseConfigured || dbError) {
        localStorage.setItem(`odox_mock_appointments_${clinicType}`, JSON.stringify(updatedApts));
      }
      return updatedApts;
    });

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
    if (!isSupabaseConfigured || dbError) {
      localStorage.setItem(`odox_mock_appointments_${clinicType}`, JSON.stringify(nextApts));
    }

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
    if (!isSupabaseConfigured || dbError) {
      localStorage.setItem(`odox_mock_reminders_${clinicType}`, JSON.stringify(nextReminders));
    }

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

  // Dynamic Patient record updates (last_visit and medical_history)
  const handleUpdatePatientHistory = async (patientId: string, historyItem: string) => {
    let updatedPatients: Patient[] = [];
    setPatients(prev => {
      updatedPatients = prev.map(p => {
        if (p.id === patientId) {
          const history = p.medicalHistory || [];
          const updatedHistory = history.includes(historyItem) ? history : [...history, historyItem];
          return {
            ...p,
            lastVisit: new Date().toISOString().split('T')[0],
            medicalHistory: updatedHistory
          };
        }
        return p;
      });
      if (!isSupabaseConfigured || dbError) {
        localStorage.setItem(`odox_mock_patients_${clinicType}`, JSON.stringify(updatedPatients));
      }
      return updatedPatients;
    });

    if (isSupabaseConfigured && supabase && !dbError) {
      try {
        const updatedPatient = updatedPatients.find(p => p.id === patientId);
        if (updatedPatient) {
          await supabase.from('patients').update({
            last_visit: updatedPatient.lastVisit,
            medical_history: updatedPatient.medicalHistory
          }).eq('id', patientId);
        }
      } catch (err) {
        console.error("Failed to sync patient history to Supabase", err);
      }
    }
  };

  // Patient reply event handler for WhatsApp Simulator
  const handlePatientReply = (patientName: string, replyText: string) => {
    const cleanReply = replyText.toLowerCase().trim();
    const matchedPatient = patients.find(p => p.name.toLowerCase() === patientName.toLowerCase());
    if (!matchedPatient) return;

    let newStatus: Appointment['status'] | null = null;
    if (cleanReply.includes('confirm') || cleanReply.includes('yes') || cleanReply.includes('ok')) {
      newStatus = 'confirmed';
    } else if (cleanReply.includes('arrive') || cleanReply.includes('here')) {
      newStatus = 'arrived';
    } else if (cleanReply.includes('cancel')) {
      newStatus = 'cancelled';
    }

    if (newStatus) {
      const activeApt = appointments.find(a => 
        a.patientName.toLowerCase() === patientName.toLowerCase() && 
        a.status !== 'checked-out' && 
        a.status !== 'cancelled'
      );
      if (activeApt) {
        handleStatusChange(activeApt.id, newStatus);
        
        // Trigger auto-reply in WhatsApp preview device
        setTimeout(() => {
          setPreviewData((prev: any) => ({
            ...prev,
            chatText: `Bot Sync Auto-Reply: Thank you! We have updated the appointment status for ${patientName} to "${newStatus?.toUpperCase()}" in the Odox CRM console.`
          }));
        }, 1000);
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
            preset={{ ...preset, clinicName }}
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
            clinicName={clinicName}
            doctorName={doctorName}
            updatePreview={updatePreview}
            onUpdatePatientHistory={handleUpdatePatientHistory}
          />
        );
      case 'billing':
        return (
          <Billing 
            clinicType={clinicType}
            patients={patients}
            billingPresets={preset.billingItems}
            clinicName={clinicName}
            updatePreview={updatePreview}
            onUpdatePatientHistory={handleUpdatePatientHistory}
          />
        );
      case 'reminders':
        return (
          <AIReminders 
            reminders={reminders}
            setReminders={handleUpdateReminders}
            patients={patients}
            clinicName={clinicName}
            updatePreview={updatePreview}
          />
        );
      default:
        return <div>Section not found</div>;
    }
  };

  if (authLoading) {
    return (
      <div style={{
        height: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-app)',
        color: 'var(--text-primary)',
        gap: '12px'
      }}>
        <RefreshCw size={28} className="spin" style={{ color: 'var(--primary)' }} />
        <span style={{ fontSize: '14px', fontWeight: '600', letterSpacing: '0.5px' }}>Verifying Console Session...</span>
      </div>
    );
  }

  if (!user) {
    return <AuthPage setUser={setUser} />;
  }

  return (
    <div className="app-container">
      {/* Workspace Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        theme={theme}
        setTheme={setTheme}
        user={user}
        onLogout={handleLogout}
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

            {/* WhatsApp Simulator Toggle Button */}
            <button
              onClick={() => {
                setIsSimulatorClosed(prev => !prev);
                if (isSimulatorClosed) {
                  setIsSimulatorMinimized(false);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                background: isSimulatorClosed ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)',
                border: isSimulatorClosed ? '1px solid var(--primary)' : '1px solid var(--border)',
                padding: '6px 12px',
                borderRadius: '12px',
                color: isSimulatorClosed ? 'var(--primary)' : 'var(--text-primary)',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (!isSimulatorClosed) {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSimulatorClosed) {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                }
              }}
              title={isSimulatorClosed ? "Show Simulator Panel" : "Hide Simulator Panel"}
            >
              <MessageSquare size={13} style={{ color: isSimulatorClosed ? 'var(--primary)' : 'var(--text-muted)' }} />
              <span>{isSimulatorClosed ? 'Show Simulator' : 'Hide Simulator'}</span>
            </button>
          </div>
        </header>

        {/* Center Pane and LivePreview Phone mockup */}
        <div className="workspace-layout">
          <div className="center-pane">
            {renderActiveSection()}
          </div>

          {/* Right Floating Smartphone Preview Device */}
          <div 
            ref={previewPaneRef}
            className={`preview-pane ${isSimulatorClosed ? 'closed' : ''} ${isSimulatorMinimized ? 'minimized' : ''} ${isDragging ? 'dragging' : ''}`}
            style={{
              ['--preview-width' as any]: `${simulatorWidth}px`
            }}
          >
            {/* Drag Handle to Resize/Minimize */}
            <div 
              className={`preview-drag-handle ${isDragging ? 'dragging' : ''}`}
              onMouseDown={handleMouseDown}
              title="Drag to resize, drag right to minimize"
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', width: '100%', gap: '8px', paddingLeft: '12px' }}>
              <h3 style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', margin: 0, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                WhatsApp Simulator
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <button 
                  onClick={() => setIsSimulatorMinimized(true)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: 'var(--text-muted)', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'color 0.2s, background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--text-primary)';
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-muted)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  title="Minimize Simulator"
                >
                  <Minimize2 size={15} />
                </button>

                <button 
                  onClick={() => setIsSimulatorClosed(true)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: 'var(--text-muted)', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'color 0.2s, background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--rose)';
                    e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-muted)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  title="Close Simulator"
                >
                  <X size={15} />
                </button>
              </div>
            </div>
            <LivePreview 
              mode={previewMode}
              clinicType={clinicType}
              clinicName={clinicName}
              doctorName={doctorName}
              data={previewData}
              onPatientReply={handlePatientReply}
            />
          </div>
        </div>

      </main>

      {/* Floating Restore Button for WhatsApp Simulator */}
      {!isSimulatorClosed && isSimulatorMinimized && (
        <button
          onClick={() => setIsSimulatorMinimized(false)}
          className="glow-emerald"
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            zIndex: 999,
            background: 'linear-gradient(135deg, var(--emerald), #075e54)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '13px',
            boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)',
            transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.2s ease',
            animation: 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) translateY(0)';
          }}
        >
          <MessageSquare size={18} />
          <span>Show Patient Simulator</span>
        </button>
      )}
    </div>
  );
}

export default App;
