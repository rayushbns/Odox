import React from 'react';
import { 
  Phone, Video, MoreVertical, Send, CheckCheck, 
  Sparkles, User, HeartPulse
} from 'lucide-react';
import type { ClinicType } from '../utils/mockData';

interface LivePreviewProps {
  mode: 'chat' | 'prescription' | 'billing' | 'registration';
  clinicType: ClinicType;
  clinicName: string;
  doctorName?: string;
  data: {
    patientName?: string;
    patientPhone?: string;
    patientAge?: number;
    patientGender?: string;
    patientSymptom?: string;
    patientId?: string;
    
    // Prescription
    medicines?: Array<{
      name: string;
      dosage: string;
      timing: string;
      duration: string;
    }>;
    diagnosis?: string;
    
    // Billing
    billingItems?: Array<{
      description: string;
      amount: number;
    }>;
    discount?: number;
    tax?: number;
    paymentMethod?: string;
    
    // Chat / AI Reminders
    chatText?: string;
  };
  onPatientReply?: (patientName: string, replyText: string) => void;
}

export const LivePreview: React.FC<LivePreviewProps> = ({ mode, clinicType, clinicName, doctorName = 'Dr. Sarah Jenkins', data, onPatientReply }) => {
  const [messages, setMessages] = React.useState<Array<{ sender: 'patient' | 'clinic', text: string, time: string }>>([]);
  const [inputText, setInputText] = React.useState('');
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Scroll to bottom automatically
  React.useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, mode]);

  // Handle patient context initialization / reset
  React.useEffect(() => {
    if (data.patientName && mode === 'chat') {
      const greeting = `Hello, this is ${data.patientName}. Yes, please send me the details here.`;
      setMessages([
        {
          sender: 'patient',
          text: greeting,
          time: formatTime()
        }
      ]);
    }
  }, [data.patientName, mode]);

  // Handle incoming clinic messages
  React.useEffect(() => {
    if (data.chatText && mode === 'chat') {
      setMessages(prev => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg && lastMsg.text === data.chatText && lastMsg.sender === 'clinic') {
          return prev;
        }
        return [
          ...prev,
          {
            sender: 'clinic',
            text: data.chatText!,
            time: formatTime()
          }
        ];
      });
    }
  }, [data.chatText, mode]);

  const getSubtotal = () => {
    if (!data.billingItems) return 0;
    return data.billingItems.reduce((acc, item) => acc + item.amount, 0);
  };

  const getTaxAmount = () => {
    const sub = getSubtotal();
    const taxRate = data.tax || 0;
    return Math.round((sub * taxRate) / 100);
  };

  const getDiscountAmount = () => {
    const sub = getSubtotal();
    const discRate = data.discount || 0;
    return Math.round((sub * discRate) / 100);
  };

  const getTotal = () => {
    return getSubtotal() + getTaxAmount() - getDiscountAmount();
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    setMessages(prev => [
      ...prev,
      {
        sender: 'patient',
        text: userText,
        time: formatTime()
      }
    ]);
    setInputText('');

    if (onPatientReply) {
      onPatientReply(data.patientName || 'Patient', userText);
    }
  };

  return (
    <div className="glass-card glow-blue animate-fade-in" style={{ 
      padding: '12px', 
      borderRadius: '38px', 
      border: '8px solid #1e293b', 
      background: '#0b0f19',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px rgba(59, 130, 246, 0.15)',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Phone Notch/Speaker */}
      <div style={{
        position: 'absolute',
        top: '0',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '120px',
        height: '20px',
        backgroundColor: '#1e293b',
        borderBottomLeftRadius: '14px',
        borderBottomRightRadius: '14px',
        zIndex: 10,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ width: '40px', height: '4px', backgroundColor: '#475569', borderRadius: '2px' }}></div>
      </div>

      {/* Phone Inner Screen Screen */}
      <div style={{
        flex: 1,
        borderRadius: '28px',
        overflow: 'hidden',
        background: mode === 'chat' ? '#0b141a' : '#f8fafc', // Dark for WhatsApp chat, light for papers
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        paddingTop: '20px', // under Notch
        minHeight: '480px',
        transition: 'background 0.3s ease'
      }}>
        {/* Render mode == 'chat' -> WhatsApp UI */}
        {mode === 'chat' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1 }}>
            {/* WhatsApp Header */}
            <div style={{ 
              background: '#075e54', 
              color: 'white', 
              padding: '10px 14px 10px 10px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ 
                  width: '34px', 
                  height: '34px', 
                  borderRadius: '50%', 
                  background: 'linear-gradient(135deg, #10b981, #3b82f6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  color: 'white'
                }}>
                  {clinicName ? clinicName.charAt(0) : 'O'}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {clinicName || "Odox Clinic"}
                  </div>
                  <div style={{ fontSize: '10px', opacity: 0.8 }}>Online (AI Reminder Active)</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', opacity: 0.9 }}>
                <Video size={16} />
                <Phone size={14} />
                <MoreVertical size={16} />
              </div>
            </div>

            {/* WhatsApp Chat Body */}
            <div style={{ 
              flex: 1, 
              padding: '14px', 
              backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
              backgroundSize: 'contain',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              overflowY: 'auto'
            }}>
              {messages.map((msg, idx) => (
                <div 
                  key={idx}
                  style={{
                    background: msg.sender === 'patient' ? '#202c33' : '#005c4b',
                    color: '#e9edef',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    borderTopLeftRadius: msg.sender === 'patient' ? '0' : '8px',
                    borderTopRightRadius: msg.sender === 'clinic' ? '0' : '8px',
                    maxWidth: '85%',
                    fontSize: '12.5px',
                    alignSelf: msg.sender === 'patient' ? 'flex-start' : 'flex-end',
                    boxShadow: '0 1px 1px rgba(0,0,0,0.15)',
                    wordBreak: 'break-word',
                    animation: 'fadeIn 0.2s ease-out'
                  }}
                >
                  {msg.text}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '3px', marginTop: '4px' }}>
                    <span style={{ fontSize: '9px', color: '#8696a0' }}>{msg.time}</span>
                    {msg.sender === 'clinic' && <CheckCheck size={12} color="#53bdeb" />}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* WhatsApp Input box */}
            <form 
              onSubmit={handleSend}
              style={{ background: '#202c33', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <input 
                type="text" 
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder="Type a message as Patient..."
                style={{ 
                  flex: 1, 
                  background: '#2a3942', 
                  borderRadius: '20px', 
                  padding: '8px 14px', 
                  color: '#e9edef', 
                  fontSize: '12.5px',
                  border: 'none',
                  outline: 'none'
                }}
              />
              <button 
                type="submit"
                style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  background: '#00a884', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        )}

        {/* Render mode == 'prescription' -> Elegant Digital Prescription */}
        {mode === 'prescription' && (
          <div style={{ 
            color: '#1e293b', 
            padding: '16px', 
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%', 
            overflowY: 'auto' 
          }}>
            {/* Rx Paper Header */}
            <div style={{ borderBottom: '2px solid #3b82f6', paddingBottom: '8px', marginBottom: '12px' }}>
              <div style={{ fontWeight: '800', fontSize: '15px', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <HeartPulse size={16} color="#3b82f6" />
                {clinicName || "Odox Clinic"}
              </div>
              <div style={{ fontSize: '9px', color: '#64748b' }}>
                Regd No: OD-39215-C | Tele: +91 9315954217
              </div>
            </div>

            {/* Patient Meta Block */}
            <div style={{ 
              background: '#f1f5f9', 
              borderRadius: '8px', 
              padding: '8px', 
              fontSize: '11px', 
              marginBottom: '12px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '4px'
            }}>
              <div><strong>Name:</strong> {data.patientName || "Walk-in Patient"}</div>
              <div><strong>Age/Sex:</strong> {data.patientAge || '32'}Y / {data.patientGender || 'M'}</div>
              <div><strong>Phone:</strong> {data.patientPhone || '9315954217'}</div>
              <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
              {data.patientSymptom && (
                <div style={{ gridColumn: 'span 2' }}>
                  <strong>Symptom/Diagnosis:</strong> {data.patientSymptom}
                </div>
              )}
            </div>

            {/* Rx Symbol */}
            <div style={{ fontStyle: 'italic', fontWeight: 'bold', fontSize: '18px', color: '#3b82f6', marginBottom: '8px' }}>
              ℞
            </div>

            {/* Medicine Listing */}
            <div style={{ flex: 1 }}>
              {data.medicines && data.medicines.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {data.medicines.map((med, index) => (
                    <div key={index} style={{ 
                      borderBottom: '1px dashed #cbd5e1', 
                      paddingBottom: '6px',
                      fontSize: '11px'
                    }}>
                      <div style={{ fontWeight: 'bold', color: '#0f172a', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{index + 1}. {med.name}</span>
                        <span style={{ color: '#3b82f6' }}>({med.duration})</span>
                      </div>
                      <div style={{ color: '#475569', fontSize: '10px', display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                        <span>Dosage: <strong>{med.dosage}</strong></span>
                        <span>Time: <em>{med.timing}</em></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  color: '#94a3b8', 
                  fontSize: '11px', 
                  marginTop: '40px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Sparkles size={24} color="#94a3b8" />
                  Compose your prescription. Elements will render live here.
                </div>
              )}
            </div>

            {/* Signature Block */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div style={{ fontSize: '8px', color: '#64748b' }}>
                Powered by **Odox AI CRM**
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Dancing Script, cursive', fontSize: '12px', fontWeight: 'bold', color: '#1e3a8a', fontStyle: 'italic' }}>
                  {doctorName}
                </div>
                <div style={{ fontSize: '8px', color: '#64748b' }}>Consulting Physician</div>
              </div>
            </div>
          </div>
        )}

        {/* Render mode == 'billing' -> Instant Premium Invoice */}
        {mode === 'billing' && (
          <div style={{ 
            color: '#1e293b', 
            padding: '16px', 
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%', 
            overflowY: 'auto' 
          }}>
            {/* Invoice Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0f172a', paddingBottom: '8px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontWeight: '800', fontSize: '14px', color: '#1e3a8a' }}>{clinicName || "Odox Clinic"}</div>
                <div style={{ fontSize: '8px', color: '#64748b' }}>Receipt & Invoice</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#0f172a' }}>INVOICE</div>
                <div style={{ fontSize: '8px', color: '#64748b' }}>#OD-{Math.floor(10000 + Math.random() * 90000)}</div>
              </div>
            </div>

            {/* Invoiced To */}
            <div style={{ fontSize: '10px', marginBottom: '12px' }}>
              <div><strong>Billed To:</strong> {data.patientName || "Walk-in Patient"}</div>
              <div><strong>Phone:</strong> {data.patientPhone || "9315954217"}</div>
              <div><strong>Date/Time:</strong> {new Date().toLocaleString()}</div>
            </div>

            {/* Bill Line Items */}
            <div style={{ flex: 1 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10.5px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #94a3b8', color: '#475569', textAlign: 'left' }}>
                    <th style={{ padding: '4px 0' }}>Procedure / Item</th>
                    <th style={{ textAlign: 'right', padding: '4px 0' }}>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {data.billingItems && data.billingItems.length > 0 ? (
                    data.billingItems.map((item, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '6px 0', color: '#0f172a' }}>{item.description}</td>
                        <td style={{ textAlign: 'right', padding: '6px 0', fontWeight: '600' }}>₹{item.amount}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'center', color: '#94a3b8', padding: '30px 0' }}>
                        No billing items added yet. Click items in Billing section.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div style={{ 
              background: '#f8fafc', 
              border: '1px solid #e2e8f0', 
              borderRadius: '8px', 
              padding: '8px', 
              fontSize: '11px', 
              marginTop: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal:</span>
                <span>₹{getSubtotal()}</span>
              </div>
              {data.discount && data.discount > 0 ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
                  <span>Discount ({data.discount}%):</span>
                  <span>- ₹{getDiscountAmount()}</span>
                </div>
              ) : null}
              {data.tax && data.tax > 0 ? (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>CGST+SGST ({data.tax}%):</span>
                  <span>+ ₹{getTaxAmount()}</span>
                </div>
              ) : null}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '12px', borderTop: '1px solid #cbd5e1', paddingTop: '4px', color: '#1e3a8a' }}>
                <span>Net Total:</span>
                <span>₹{getTotal()}</span>
              </div>
            </div>

            {/* Payment & Stamp Block */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
              <div style={{ fontSize: '9px', color: '#64748b' }}>
                Method: <strong>{data.paymentMethod || 'UPI / Cash'}</strong>
              </div>
              
              {/* Simulated Paid Stamp */}
              {data.billingItems && data.billingItems.length > 0 && (
                <div style={{ 
                  border: '3px double #10b981', 
                  color: '#10b981', 
                  fontSize: '11px', 
                  fontWeight: '900', 
                  padding: '2px 8px', 
                  borderRadius: '4px', 
                  transform: 'rotate(-8deg)',
                  letterSpacing: '1px',
                  textShadow: '0 0 1px rgba(16,185,129,0.1)'
                }}>
                  PAID
                </div>
              )}
            </div>
          </div>
        )}

        {/* Render mode == 'registration' -> Futuristic ID Badge */}
        {mode === 'registration' && (
          <div style={{ 
            color: '#1e293b', 
            padding: '16px', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%'
          }}>
            {/* The Badge Container */}
            <div className="glow-purple" style={{
              width: '260px',
              height: '380px',
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
              borderRadius: '20px',
              border: '2px solid #8b5cf6',
              boxShadow: '0 10px 25px rgba(139, 92, 246, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              position: 'relative'
            }}>
              {/* Badge Top Header */}
              <div style={{ 
                background: 'linear-gradient(90deg, #8b5cf6, #3b82f6)', 
                color: 'white', 
                padding: '12px 10px', 
                textAlign: 'center',
                fontWeight: 'bold',
                fontSize: '12px',
                letterSpacing: '1px'
              }}>
                ODOX CLINICAL ID
              </div>

              {/* Photo Slot */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
                <div style={{ 
                  width: '90px', 
                  height: '90px', 
                  borderRadius: '50%', 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  border: '2px solid rgba(255,255,255,0.1)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: '#a78bfa'
                }}>
                  <User size={48} />
                </div>
              </div>

              {/* Clinical Details */}
              <div style={{ flex: 1, padding: '16px', color: 'white', textAlign: 'center', fontSize: '11px' }}>
                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#f3f4f6', marginBottom: '4px' }}>
                  {data.patientName || "Registering..."}
                </div>
                <div style={{ color: '#a78bfa', fontWeight: '600', marginBottom: '14px' }}>
                  ID: {data.patientId || "OD-93215-P"}
                </div>

                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '10px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  padding: '8px',
                  borderRadius: '8px',
                  textAlign: 'left'
                }}>
                  <div>
                    <span style={{ color: '#9ca3af', display: 'block', fontSize: '8px' }}>AGE/GENDER</span>
                    <strong>{data.patientAge || '--'} Y / {data.patientGender || '--'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#9ca3af', display: 'block', fontSize: '8px' }}>CLINIC TYPE</span>
                    <strong style={{ textTransform: 'capitalize' }}>{clinicType}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: '#9ca3af', display: 'block', fontSize: '8px' }}>PRIMARY SYMPTOM</span>
                    <strong style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                      {data.patientSymptom || 'Not Specified'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Badge Footer Barcode */}
              <div style={{ 
                background: 'rgba(255,255,255,0.05)', 
                padding: '10px', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                gap: '4px'
              }}>
                {/* Simulated Barcode */}
                <div style={{ display: 'flex', gap: '2px', height: '18px', width: '150px', background: '#e2e8f0', padding: '2px', borderRadius: '2px' }}>
                  {[1,3,2,4,1,2,3,1,4,2,1,3,1,2,4,2,1,3,2,1].map((val, idx) => (
                    <div key={idx} style={{ 
                      flex: val, 
                      background: '#0f172a', 
                      height: '100%' 
                    }}></div>
                  ))}
                </div>
                <span style={{ fontSize: '8px', color: '#9ca3af', letterSpacing: '2px' }}>*VERIFIED PATIENT*</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Active Mode Dot */}
      <div style={{
        marginTop: '10px',
        display: 'flex',
        justifyContent: 'center',
        gap: '6px'
      }}>
        {['chat', 'prescription', 'billing', 'registration'].map((m) => (
          <div key={m} style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: mode === m ? '#3b82f6' : '#475569',
            boxShadow: mode === m ? '0 0 8px #3b82f6' : 'none',
            transition: 'all 0.3s ease'
          }}></div>
        ))}
      </div>
    </div>
  );
};
