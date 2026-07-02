import React, { useState } from 'react';
import { Activity, Mail, Lock, User, Hospital, AlertCircle, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient';

interface AuthPageProps {
  setUser: (user: any) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ setUser }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [clinicName, setClinicName] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    if (!email || !password) {
      setErrorMsg('Please enter your email and password.');
      setIsLoading(false);
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      setIsLoading(false);
      return;
    }
    if (isSignUp && (!doctorName || !clinicName)) {
      setErrorMsg('Please enter both Doctor Name and Clinic Name.');
      setIsLoading(false);
      return;
    }

    try {
      if (isSupabaseConfigured && supabase) {
        if (isSignUp) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                doctor_name: doctorName,
                clinic_name: clinicName,
              },
              emailRedirectTo: window.location.origin
            }
          });

          if (error) throw error;
          
          if (data.session) {
            setUser(data.user);
          } else {
            setSuccessMsg('Registration successful! Please check your email for a verification link, then sign in.');
            setIsSignUp(false);
            setPassword('');
          }
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
          });

          if (error) throw error;
          if (data.user) {
            setUser(data.user);
          }
        }
      } else {
        // Mock Auth LocalStorage fallback
        await new Promise(resolve => setTimeout(resolve, 800));

        const mockUsersKey = 'odox_mock_users';
        const rawUsers = localStorage.getItem(mockUsersKey);
        const users = rawUsers ? JSON.parse(rawUsers) : [
          {
            email: 'admin@odox.com',
            password: 'admin123',
            user_metadata: {
              doctor_name: 'Dr. Sarah Jenkins',
              clinic_name: 'Odox Health Clinic'
            }
          }
        ];

        if (isSignUp) {
          if (users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('A user with this email already exists in mock database.');
          }

          const newUser = {
            email: email.toLowerCase(),
            password: password,
            user_metadata: {
              doctor_name: doctorName,
              clinic_name: clinicName
            }
          };

          users.push(newUser);
          localStorage.setItem(mockUsersKey, JSON.stringify(users));

          const sessionUser = {
            email: newUser.email,
            user_metadata: newUser.user_metadata,
            isMock: true
          };
          localStorage.setItem('odox_mock_session', JSON.stringify(sessionUser));
          setUser(sessionUser);
        } else {
          const matchedUser = users.find(
            (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
          );

          if (!matchedUser) {
            throw new Error('Invalid email or password. Hint: Use admin@odox.com / admin123 in Mock Mode');
          }

          const sessionUser = {
            email: matchedUser.email,
            user_metadata: matchedUser.user_metadata,
            isMock: true
          };
          localStorage.setItem('odox_mock_session', JSON.stringify(sessionUser));
          setUser(sessionUser);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An authentication error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = () => {
    setEmail('admin@odox.com');
    setPassword('admin123');
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(139, 92, 246, 0.08) 0%, transparent 40%), var(--bg-app)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background glows */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '25%',
        width: '300px',
        height: '300px',
        background: 'var(--primary)',
        filter: 'blur(150px)',
        opacity: 0.1,
        borderRadius: '50%',
        pointerEvents: 'none'
      }}></div>
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '25%',
        width: '300px',
        height: '300px',
        background: 'var(--secondary)',
        filter: 'blur(150px)',
        opacity: 0.1,
        borderRadius: '50%',
        pointerEvents: 'none'
      }}></div>

      <div className="glass-card glow-blue animate-fade-in" style={{
        width: '100%',
        maxWidth: '480px',
        borderRadius: '24px',
        padding: '40px',
        background: 'rgba(11, 15, 25, 0.75)',
        border: '1px solid var(--border)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Brand Banner */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)',
            marginBottom: '16px'
          }}>
            <Activity size={28} />
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', margin: 0 }}>
            Welcome to Odox
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>
            Next-Gen AI-Powered Clinic Management Portal
          </p>
        </div>

        {/* Connection Indicator Mode */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: isSupabaseConfigured ? 'rgba(16, 185, 129, 0.06)' : 'rgba(245, 158, 11, 0.06)',
          border: `1px solid ${isSupabaseConfigured ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)'}`,
          borderRadius: '12px',
          padding: '10px 14px',
          marginBottom: '24px',
          fontSize: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isSupabaseConfigured ? 'var(--emerald)' : 'var(--amber)',
              boxShadow: `0 0 8px ${isSupabaseConfigured ? 'var(--emerald)' : 'var(--amber)'}`
            }}></span>
            <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
              {isSupabaseConfigured ? 'Supabase Database Active' : 'Offline / Demo Mode Active'}
            </span>
          </div>
          {!isSupabaseConfigured && (
            <button
              type="button"
              onClick={handleQuickFill}
              style={{
                background: 'rgba(245, 158, 11, 0.15)',
                border: 'none',
                color: 'var(--amber)',
                fontSize: '10px',
                fontWeight: '700',
                padding: '4px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.25)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.15)'}
            >
              Demo Auto-Fill
            </button>
          )}
        </div>

        {/* Error / Success Notifications */}
        {errorMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '12px',
            padding: '12px 14px',
            color: 'var(--rose)',
            fontSize: '13px',
            marginBottom: '20px'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '12px',
            padding: '12px 14px',
            color: 'var(--emerald)',
            fontSize: '13px',
            marginBottom: '20px'
          }}>
            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {isSignUp && (
            <>
              {/* Doctor Name */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Doctor Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="e.g. Dr. Sarah Jenkins"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    required
                  />
                </div>
              </div>

              {/* Clinic Name */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Clinic Name</label>
                <div style={{ position: 'relative' }}>
                  <Hospital size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="e.g. Jenkins Dental Care"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="email"
                placeholder="doctor@clinic.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
            style={{
              padding: '14px',
              borderRadius: '12px',
              fontSize: '15px',
              marginTop: '10px',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {isLoading ? (
              <RefreshCw size={18} className="spin" />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} />
                <span>{isSignUp ? 'Create Admin Account' : 'Access CRM Console'}</span>
              </div>
            )}
          </button>
        </form>

        {/* View Toggle */}
        <div style={{
          textAlign: 'center',
          marginTop: '24px',
          fontSize: '13px',
          color: 'var(--text-secondary)'
        }}>
          {isSignUp ? 'Already registered?' : "New to Odox Clinic Console?"}{' '}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontWeight: '700',
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: 0
            }}
          >
            {isSignUp ? 'Log In here' : 'Sign Up here'}
          </button>
        </div>
      </div>
    </div>
  );
};
