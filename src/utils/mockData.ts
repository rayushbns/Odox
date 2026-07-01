export type ClinicType = 'dental' | 'pediatric' | 'general';

export interface SymptomPreset {
  label: string;
  defaultProcedure: string;
  billingCost: number;
}

export interface MedicinePreset {
  name: string;
  dosage: string; // e.g. "1-0-1"
  timing: string; // e.g. "After Food"
  duration: string; // e.g. "5 Days"
}

export interface BillingPreset {
  description: string;
  amount: number;
}

export interface AIReminderPreset {
  triggerType: string;
  patientName: string;
  condition: string;
  suggestedText: string;
  dbId?: number;
}

export interface Appointment {
  id: string;
  patientName: string;
  phone: string;
  time: string;
  source: 'google' | 'practo' | 'website' | 'walk-in';
  status: 'confirmed' | 'arrived' | 'checked-out' | 'cancelled';
  purpose: string;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: string;
  symptom: string;
  joinedDate: string;
  lastVisit?: string;
  medicalHistory?: string[];
}

export interface ClinicPreset {
  clinicName: string;
  symptoms: SymptomPreset[];
  medicines: MedicinePreset[];
  billingItems: BillingPreset[];
  aiReminders: AIReminderPreset[];
  initialAppointments: Appointment[];
  initialPatients: Patient[];
}

export const CLINIC_PRESETS: Record<ClinicType, ClinicPreset> = {
  dental: {
    clinicName: "Odox Premium Dental Clinic",
    symptoms: [
      { label: "Toothache", defaultProcedure: "Root Canal Therapy", billingCost: 4500 },
      { label: "Teeth Yellowing", defaultProcedure: "Laser Bleaching / Scaling", billingCost: 2500 },
      { label: "Cavity Pain", defaultProcedure: "Composite White Filling", billingCost: 1500 },
      { label: "Crooked Teeth", defaultProcedure: "Orthodontic Braces Adjustment", billingCost: 8000 },
      { label: "Gum Bleeding", defaultProcedure: "Deep Subgingival Cleaning", billingCost: 2000 }
    ],
    medicines: [
      { name: "Amoxicillin 500mg", dosage: "1-0-1", timing: "After Food", duration: "5 Days" },
      { name: "Ketorol DT (Painkiller)", dosage: "1-1-1", timing: "After Food", duration: "3 Days" },
      { name: "Hexidine Mouthwash 10ml", dosage: "0-0-1", timing: "Before Bed", duration: "10 Days" },
      { name: "Paracetamol 650mg", dosage: "1-0-1 (if fever/pain)", timing: "After Food", duration: "3 Days" }
    ],
    billingItems: [
      { description: "Root Canal Therapy (RCT)", amount: 4500 },
      { description: "Composite Restoration (Filling)", amount: 1500 },
      { description: "Dental Scaling & Polishing", amount: 2000 },
      { description: "Digital Dental OPG X-Ray", amount: 800 },
      { description: "Dental Bleaching (Whitening)", amount: 6000 }
    ],
    aiReminders: [],
    initialAppointments: [],
    initialPatients: []
  },
  pediatric: {
    clinicName: "Odox Pediatric & Kids Care",
    symptoms: [
      { label: "High Fever", defaultProcedure: "Pediatric Vitals & Fever Management", billingCost: 500 },
      { label: "Cough & Cold", defaultProcedure: "Nebulization & Allergy Check", billingCost: 800 },
      { label: "1-Year Vaccination", defaultProcedure: "MMR / MMRV Vaccine Shot", billingCost: 3500 },
      { label: "Stomach Ache", defaultProcedure: "Abdominal Palpation & Deworming", billingCost: 600 }
    ],
    medicines: [
      { name: "Crocin Pediatric Syrup (Paracetamol)", dosage: "5ml - 0 - 5ml (in fever)", timing: "After Food", duration: "3 Days" },
      { name: "Ascoril LS Drops (Cough Syrup)", dosage: "2.5ml - 2.5ml - 2.5ml", timing: "After Food", duration: "5 Days" },
      { name: "Zentel Syrup 10ml (Dewormer)", dosage: "10ml - Single Dose", timing: "Before Bed", duration: "1 Day" }
    ],
    billingItems: [
      { description: "Pediatric Consultation", amount: 600 },
      { description: "Vaccine MMR Shot & Immunization Certificate", amount: 3500 },
      { description: "Nebulization Session (15 Mins)", amount: 500 },
      { description: "Growth & Milestone Assessment", amount: 1200 }
    ],
    aiReminders: [],
    initialAppointments: [],
    initialPatients: []
  },
  general: {
    clinicName: "Odox General Care & Wellness",
    symptoms: [
      { label: "Hypertension Check", defaultProcedure: "Cardio Vitals & ECG Review", billingCost: 800 },
      { label: "Sugar Profile Check", defaultProcedure: "HbA1c & Fasting Glucose Report", billingCost: 1200 },
      { label: "Joint / Back Pain", defaultProcedure: "Orthopedic Evaluation & Exercise Plan", billingCost: 700 },
      { label: "Annual Full Body Check", defaultProcedure: "Comprehensive Lab Panel Review", billingCost: 2999 }
    ],
    medicines: [
      { name: "Telmisartan 40mg (BP)", dosage: "1-0-0", timing: "Before Food", duration: "30 Days" },
      { name: "Metformin 500mg (Diabetes)", dosage: "1-0-1", timing: "After Food", duration: "30 Days" },
      { name: "Pantocid 40mg (Antacid)", dosage: "1-0-0", timing: "30 mins Before Breakfast", duration: "10 Days" },
      { name: "Volini Gel / Pain Spray", dosage: "Apply 3 times daily", timing: "External", duration: "7 Days" }
    ],
    billingItems: [
      { description: "General Physician Consultation", amount: 500 },
      { description: "12-Lead Electrocardiogram (ECG)", amount: 600 },
      { description: "HbA1c + Fasting Blood Sugar Test", amount: 1000 },
      { description: "Full Body Diagnostic Lab Panel", amount: 2500 }
    ],
    aiReminders: [],
    initialAppointments: [],
    initialPatients: []
  }
};
