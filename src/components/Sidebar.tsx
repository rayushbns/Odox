import React from 'react';
import { 
  LayoutDashboard, Calendar, FileText, Receipt, 
  Sparkles, Sun, Moon, Activity, LogOut
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  user: any;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentTab, 
  setCurrentTab, 
  theme, 
  setTheme,
  user,
  onLogout
}) => {
  const getInitials = () => {
    const name = user?.user_metadata?.doctor_name;
    if (name) {
      const parts = name.split(' ');
      const cleanParts = parts.filter((p: string) => !/^(dr\.?|md\.?|mr\.?|ms\.?|mrs\.?)$/i.test(p));
      if (cleanParts.length > 0) {
        const first = cleanParts[0].charAt(0).toUpperCase();
        const last = cleanParts.length > 1 ? cleanParts[cleanParts.length - 1].charAt(0).toUpperCase() : '';
        return first + last;
      }
    }
    return user?.email ? user.email.slice(0, 2).toUpperCase() : 'DR';
  };

  const getDoctorName = () => {
    return user?.user_metadata?.doctor_name || 'Dr. Doctor';
  };

  const getClinicName = () => {
    return user?.user_metadata?.clinic_name || user?.email || 'Clinic Admin';
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'prescriptions', label: 'Prescriptions (Rx)', icon: FileText },
    { id: 'billing', label: 'Billing & Invoices', icon: Receipt },
    { id: 'reminders', label: 'AI Reminders', icon: Sparkles },
  ];

  return (
    <div style={{
      width: 'var(--sidebar-width)',
      background: 'rgba(15, 23, 42, 0.4)',
      backdropFilter: 'var(--glass-blur)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      padding: '24px 16px',
      position: 'sticky',
      top: 0,
      flexShrink: 0,
      zIndex: 100
    }}>
      {/* Brand Header */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '10px', 
        padding: '0 8px 24px 8px', 
        borderBottom: '1px solid var(--border)',
        marginBottom: '24px'
      }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
        }}>
          <Activity size={20} />
        </div>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: '800', margin: 0, lineHeight: 1, letterSpacing: '0.5px' }}>
            Odox
          </h1>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Clinical CRM
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '12px 16px',
                borderRadius: '10px',
                border: 'none',
                background: isActive 
                  ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.15))' 
                  : 'transparent',
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? '600' : '500',
                fontSize: '14.5px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <Icon size={18} color={isActive ? 'var(--primary)' : 'currentColor'} />
              {item.label}
              {item.id === 'reminders' && (
                <span style={{
                  marginLeft: 'auto',
                  background: 'linear-gradient(135deg, var(--emerald), #059669)',
                  color: 'white',
                  fontSize: '9px',
                  fontWeight: '800',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  textTransform: 'uppercase'
                }}>
                  AI
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Theme Toggle & Footer */}
      <div style={{ 
        borderTop: '1px solid var(--border)', 
        paddingTop: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {/* Theme Toggle Button */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '10px 16px',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            background: 'rgba(255, 255, 255, 0.02)',
            color: 'var(--text-primary)',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          <div style={{
            width: '28px',
            height: '16px',
            borderRadius: '10px',
            background: theme === 'dark' ? 'var(--primary)' : '#cbd5e1',
            position: 'relative',
            transition: 'background 0.2s ease'
          }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: 'white',
              position: 'absolute',
              top: '2px',
              left: theme === 'dark' ? '14px' : '2px',
              transition: 'left 0.2s ease'
            }}></div>
          </div>
        </button>

        {/* User Info & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: 'rgba(59, 130, 246, 0.1)', 
              border: '1px solid var(--primary)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--primary)',
              fontWeight: 'bold',
              fontSize: '12px',
              flexShrink: 0
            }}>
              {getInitials()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ 
                fontSize: '13px', 
                fontWeight: '600', 
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }} title={getDoctorName()}>
                {getDoctorName()}
              </div>
              <div style={{ 
                fontSize: '10px', 
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }} title={getClinicName()}>
                {getClinicName()}
              </div>
            </div>
          </div>
          
          <button
            onClick={onLogout}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '8px',
              transition: 'all 0.2s ease',
              flexShrink: 0
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--rose)';
              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            title="Log Out of CRM"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
