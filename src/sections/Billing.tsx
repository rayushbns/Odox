import React, { useState, useEffect } from 'react';
import { Receipt, Plus, Trash2, Send, CheckCircle2, DollarSign, Pencil } from 'lucide-react';
import type { BillingPreset, Patient, ClinicType } from '../utils/mockData';

interface BillingProps {
  clinicType?: ClinicType; // marked optional and unused warning resolved
  patients: Patient[];
  billingPresets: BillingPreset[];
  clinicName: string;
  updatePreview: (mode: 'chat' | 'prescription' | 'billing' | 'registration', data: any) => void;
  onUpdatePatientHistory: (patientId: string, historyItem: string) => void;
}

interface InvoiceItem {
  description: string;
  amount: number;
}

export const Billing: React.FC<BillingProps> = ({
  clinicType,
  patients,
  billingPresets,
  clinicName,
  updatePreview,
  onUpdatePatientHistory
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(18); // 18% standard clinical GST
  const [paymentMethod, setPaymentMethod] = useState('UPI / QR Scanner');

  // Custom Item Form
  const [customDesc, setCustomDesc] = useState('');
  const [customPrice, setCustomPrice] = useState('');

  // Custom Preset Pricing
  const [presetPrices, setPresetPrices] = useState<Record<string, number>>({});
  const [editingPresetDesc, setEditingPresetDesc] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>('');

  // Load custom preset prices from localStorage on mount and when clinicType changes
  useEffect(() => {
    const key = clinicType ? `odox_custom_preset_prices_${clinicType}` : 'odox_custom_preset_prices';
    const saved = localStorage.getItem(key);
    setPresetPrices(saved ? JSON.parse(saved) : {});
  }, [clinicType]);

  const savePresetPrice = (desc: string, priceStr: string) => {
    const price = parseFloat(priceStr);
    if (!isNaN(price) && price >= 0) {
      setPresetPrices(prev => {
        const next = { ...prev, [desc]: price };
        const key = clinicType ? `odox_custom_preset_prices_${clinicType}` : 'odox_custom_preset_prices';
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      });
      
      // Update matching items in the active ledger too
      setInvoiceItems(prev => prev.map(item => 
        item.description.toLowerCase() === desc.toLowerCase() 
          ? { ...item, amount: price } 
          : item
      ));
    }
    setEditingPresetDesc(null);
  };

  // Invoice Ledger
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [isSent, setIsSent] = useState(false);

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  useEffect(() => {
    if (patients.length > 0 && !selectedPatientId) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients]);

  // Sync to Live Preview dynamically
  useEffect(() => {
    if (selectedPatient) {
      updatePreview('billing', {
        patientName: selectedPatient.name,
        patientPhone: selectedPatient.phone,
        billingItems: invoiceItems,
        discount,
        tax,
        paymentMethod
      });
    }
  }, [selectedPatient, invoiceItems, discount, tax, paymentMethod]);

  const addPresetItem = (preset: BillingPreset) => {
    const currentPrice = presetPrices[preset.description] !== undefined 
      ? presetPrices[preset.description] 
      : preset.amount;
    setInvoiceItems(prev => [...prev, { description: preset.description, amount: currentPrice }]);
  };

  const addCustomItem = () => {
    if (!customDesc || !customPrice) return;
    setInvoiceItems(prev => [...prev, { description: customDesc, amount: parseFloat(customPrice) }]);
    setCustomDesc('');
    setCustomPrice('');
  };

  const removeItem = (idx: number) => {
    setInvoiceItems(prev => prev.filter((_, index) => index !== idx));
  };

  const getSubtotal = () => {
    return invoiceItems.reduce((acc, curr) => acc + curr.amount, 0);
  };

  const getDiscountAmount = () => {
    return Math.round((getSubtotal() * discount) / 100);
  };

  const getTaxAmount = () => {
    return Math.round(((getSubtotal() - getDiscountAmount()) * tax) / 100);
  };

  const getNetTotal = () => {
    return getSubtotal() - getDiscountAmount() + getTaxAmount();
  };

  const handleShareReceipt = () => {
    if (!selectedPatient) return;
    setIsSent(true);

    const sub = getSubtotal();
    const discAmt = getDiscountAmount();
    const taxAmt = getTaxAmount();
    const net = getNetTotal();

    // Text format for WhatsApp
    const ledgerText = invoiceItems.map((item) => `- ${item.description}: ₹${item.amount}`).join('%0A');
    const message = `Hello ${selectedPatient.name}, thank you for choosing ${clinicName}. %0A%0AHere is your billing receipt summary:%0A${ledgerText}%0A%0ASubtotal: ₹${sub}%0ADiscount (${discount}%): -₹${discAmt}%0AGST (${tax}%): +₹${taxAmt}%0A%0ANet Dues Paid: *₹${net}*%0AMethod: ${paymentMethod}%0AStatus: *PAID (Thank you!)*`;
    const waUrl = `https://wa.me/91${selectedPatient.phone}?text=${message}`;

    // Update Preview Chat
    updatePreview('chat', {
      patientName: selectedPatient.name,
      patientPhone: selectedPatient.phone,
      chatText: `Receipt Shared! 🧾 Total Dues Paid: ₹${net} via ${paymentMethod}. Invoice card rendered.`
    });

    // Save to history on payment share
    onUpdatePatientHistory(
      selectedPatient.id,
      `Billed Procedure: ${invoiceItems.map(item => item.description).join(', ')}`
    );

    setTimeout(() => {
      setIsSent(false);
      window.open(waUrl, '_blank');
    }, 1200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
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
            <Receipt size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', margin: 0 }}>Instant Invoicing Engine</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Generate beautiful digital receipts with one-click sharing</p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        
        {/* Left Column: Bill Configuration & Items Selector */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Patient Selection */}
          <div className="grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Bill To Patient</label>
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
              <label className="form-label">Payment Mode</label>
              <select 
                className="form-select"
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value)}
              >
                <option value="UPI / QR Scanner">UPI / GPay / PhonePe</option>
                <option value="Credit/Debit Card">Visa / Mastercard Swipe</option>
                <option value="Cash Payment">Cash Payment at Counter</option>
                <option value="Net Banking">Net Banking Transfer</option>
              </select>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

          {/* Ledger Presets */}
          <div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>
              Click Standard Ledger Presets to Add
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {billingPresets.map((preset) => {
                const isSelected = invoiceItems.some(
                  (item) => item.description.toLowerCase() === preset.description.toLowerCase()
                );
                const currentPrice = presetPrices[preset.description] !== undefined
                  ? presetPrices[preset.description]
                  : preset.amount;
                const isEditing = editingPresetDesc === preset.description;
                return (
                  <button
                    key={preset.description}
                    type="button"
                    onClick={() => {
                      if (isEditing) return;
                      if (isSelected) {
                        setInvoiceItems((prev) =>
                          prev.filter(
                            (item) =>
                              item.description.toLowerCase() !== preset.description.toLowerCase()
                          )
                        );
                      } else {
                        addPresetItem(preset);
                      }
                    }}
                    style={{
                      background: isSelected
                        ? 'rgba(16, 185, 129, 0.16)'
                        : 'rgba(16, 185, 129, 0.04)',
                      border: isSelected
                        ? '1px solid var(--emerald)'
                        : '1px solid var(--border)',
                      color: isSelected ? 'var(--emerald)' : 'var(--text-secondary)',
                      padding: '6px 12px',
                      borderRadius: '16px',
                      fontSize: '11.5px',
                      fontWeight: '600',
                      cursor: isEditing ? 'default' : 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onMouseEnter={(e) => {
                      if (isEditing) return;
                      e.currentTarget.style.borderColor = 'var(--emerald)';
                      e.currentTarget.style.color = 'var(--emerald)';
                      if (!isSelected) {
                        e.currentTarget.style.background = 'rgba(16, 185, 129, 0.08)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (isEditing) return;
                      e.currentTarget.style.borderColor = isSelected
                        ? 'var(--emerald)'
                        : 'var(--border)';
                      e.currentTarget.style.color = isSelected
                        ? 'var(--emerald)'
                        : 'var(--text-secondary)';
                      e.currentTarget.style.background = isSelected
                        ? 'rgba(16, 185, 129, 0.16)'
                        : 'rgba(16, 185, 129, 0.04)';
                    }}
                  >
                    <span>{isSelected ? '✓' : '+'} {preset.description}</span>
                    {isEditing ? (
                      <div 
                        style={{ display: 'inline-flex', alignItems: 'center' }} 
                        onClick={e => e.stopPropagation()}
                      >
                        <span style={{ marginRight: '2px' }}>₹</span>
                        <input
                          type="number"
                          value={tempPrice}
                          onChange={e => setTempPrice(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              savePresetPrice(preset.description, tempPrice);
                            } else if (e.key === 'Escape') {
                              setEditingPresetDesc(null);
                            }
                          }}
                          onBlur={() => savePresetPrice(preset.description, tempPrice)}
                          style={{
                            width: '55px',
                            background: 'rgba(255, 255, 255, 0.15)',
                            border: '1px dashed var(--emerald)',
                            borderRadius: '4px',
                            color: 'inherit',
                            fontSize: '11px',
                            padding: '1px 4px',
                            textAlign: 'right',
                            outline: 'none'
                          }}
                          autoFocus
                        />
                      </div>
                    ) : (
                      <span 
                        style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '3px',
                          borderBottom: '1px dashed currentColor',
                          paddingBottom: '1px'
                        }}
                        onClick={e => {
                          e.stopPropagation();
                          setEditingPresetDesc(preset.description);
                          setTempPrice(currentPrice.toString());
                        }}
                        title="Click to edit default price"
                      >
                        (₹{currentPrice})
                        <Pencil size={10} style={{ opacity: 0.6 }} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add custom item form */}
          <div style={{
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid var(--border)',
            padding: '16px',
            borderRadius: '12px'
          }}>
            <h3 style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Add Custom Ledger Entry
            </h3>
            
            <div className="grid-2" style={{ gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Item / Procedure Description</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Deep Root Scale, Splinting" 
                  value={customDesc} 
                  onChange={e => setCustomDesc(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Price (₹ INR)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="number" 
                    className="form-input" 
                    placeholder="Charge Amount" 
                    value={customPrice} 
                    onChange={e => setCustomPrice(e.target.value)}
                    style={{ paddingLeft: '30px' }}
                  />
                </div>
              </div>
            </div>

            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={addCustomItem}
              style={{ marginTop: '14px', width: '100%', borderStyle: 'dashed' }}
              disabled={!customDesc || !customPrice}
            >
              <Plus size={14} /> Add Line Item to Bill
            </button>
          </div>
        </div>

        {/* Right Column: Active Ledger & Actions */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Live ledger listing */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '10px' }}>Active Invoiced Ledger ({invoiceItems.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {invoiceItems.length > 0 ? (
                invoiceItems.map((item, index) => (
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
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{index + 1}. {item.description}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '14px' }}>₹</span>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <input 
                          type="number"
                          value={item.amount === 0 ? '' : item.amount}
                          onChange={e => {
                            const val = parseFloat(e.target.value) || 0;
                            setInvoiceItems(prev => prev.map((it, idx) => idx === index ? { ...it, amount: val } : it));
                          }}
                          style={{
                            background: 'rgba(59, 130, 246, 0.05)',
                            border: '1px dashed rgba(59, 130, 246, 0.3)',
                            borderRadius: '6px',
                            color: 'var(--primary)',
                            fontWeight: 'bold',
                            width: '90px',
                            fontSize: '14px',
                            padding: '4px 22px 4px 6px',
                            textAlign: 'right',
                            outline: 'none',
                            transition: 'all 0.2s'
                          }}
                          onFocus={e => {
                            e.target.style.background = 'rgba(59, 130, 246, 0.1)';
                            e.target.style.borderColor = 'var(--primary)';
                          }}
                          onBlur={e => {
                            e.target.style.background = 'rgba(59, 130, 246, 0.05)';
                            e.target.style.borderColor = 'rgba(59, 130, 246, 0.3)';
                          }}
                        />
                        <Pencil 
                          size={11} 
                          color="var(--primary)" 
                          style={{ 
                            position: 'absolute', 
                            right: '6px', 
                            opacity: 0.5, 
                            pointerEvents: 'none' 
                          }} 
                        />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removeItem(index)}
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
                        title="Remove Item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0', fontSize: '13px' }}>
                  Ledger is empty. Select presets or write a custom item above.
                </div>
              )}
            </div>
          </div>

          {/* Interactive Sliders for Adjustments */}
          {invoiceItems.length > 0 && (
            <>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
              
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                <div className="grid-2">
                  {/* Discount Slider */}
                  <div className="form-group">
                    <div className="flex-between">
                      <label className="form-label">Discount Percentage</label>
                      <strong style={{ color: 'var(--emerald)', fontSize: '13px' }}>{discount}% OFF</strong>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="50" 
                      value={discount} 
                      onChange={e => setDiscount(parseInt(e.target.value))}
                      style={{ 
                        width: '100%', 
                        height: '6px', 
                        borderRadius: '5px', 
                        background: 'var(--border)', 
                        accentColor: 'var(--emerald)',
                        cursor: 'pointer' 
                      }}
                    />
                  </div>

                  {/* GST rate */}
                  <div className="form-group">
                    <div className="flex-between">
                      <label className="form-label">Tax Rate (GST)</label>
                      <strong style={{ fontSize: '13px' }}>{tax}%</strong>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="28" 
                      value={tax} 
                      onChange={e => setTax(parseInt(e.target.value))}
                      style={{ 
                        width: '100%', 
                        height: '6px', 
                        borderRadius: '5px', 
                        background: 'var(--border)', 
                        accentColor: 'var(--primary)',
                        cursor: 'pointer' 
                      }}
                    />
                  </div>
                </div>

                {/* In-app Calculator Card Summary */}
                <div style={{
                  background: 'rgba(59, 130, 246, 0.04)',
                  border: '1px solid rgba(59, 130, 246, 0.15)',
                  borderRadius: '12px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontSize: '14px'
                }}>
                  <div className="flex-between">
                    <span style={{ color: 'var(--text-secondary)' }}>Ledger Subtotal:</span>
                    <span>₹{getSubtotal()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex-between" style={{ color: 'var(--emerald)' }}>
                      <span>Discount Applied:</span>
                      <span>- ₹{getDiscountAmount()}</span>
                    </div>
                  )}
                  {tax > 0 && (
                    <div className="flex-between">
                      <span>GST Taxes Added:</span>
                      <span>+ ₹{getTaxAmount()}</span>
                    </div>
                  )}
                  <hr style={{ border: 'none', borderTop: '1px dashed rgba(59, 130, 246, 0.2)', margin: '4px 0' }} />
                  <div className="flex-between" style={{ fontWeight: 'bold', fontSize: '16px', color: 'var(--primary)' }}>
                    <span>Final Dues:</span>
                    <span>₹{getNetTotal()}</span>
                  </div>
                </div>

                {/* Instant share button */}
                <button 
                  type="button"
                  className="btn btn-emerald"
                  onClick={handleShareReceipt}
                  disabled={isSent}
                >
                  {isSent ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Invoice Share Complete! Opening WhatsApp...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Instantly Share Invoiced Bill on WhatsApp</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

    </div>
  );
};
