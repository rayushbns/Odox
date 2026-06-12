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
    aiReminders: [
      {
        triggerType: "Post-op Check",
        patientName: "Arjun Verma",
        condition: "Root Canal Therapy (24 hrs ago)",
        suggestedText: "Hi Arjun, this is Dr. Sarah from Odox Dental. Checking in to see if you have any swelling or pain after your Root Canal yesterday. Take Ketorol DT if needed. Rest well!"
      },
      {
        triggerType: "Routine Recall",
        patientName: "Meera Nair",
        condition: "Last Dental Scaling was 6 months ago",
        suggestedText: "Hello Meera, it's time for your 6-month dental cleanup at Odox Dental to maintain healthy gums! Would you like me to book a slot for this Friday?"
      },
      {
        triggerType: "Braces Follow-up",
        patientName: "Rohan Das",
        condition: "Braces tightened 3 days ago",
        suggestedText: "Hey Rohan, how are your teeth adjusting to the new braces tension? Avoid chewing hard foods for a few more days. Let us know if any wire is poking you."
      }
    ],
    initialAppointments: [
      { id: "apt-1", patientName: "Arjun Verma", phone: "9876543210", time: "10:00 AM", source: "google", status: "arrived", purpose: "RCT Second Sitting" },
      { id: "apt-2", patientName: "Meera Nair", phone: "9123456789", time: "11:30 AM", source: "website", status: "confirmed", purpose: "Laser Scaling" },
      { id: "apt-3", patientName: "Rohan Das", phone: "9456123780", time: "02:00 PM", source: "practo", status: "confirmed", purpose: "Orthodontic Adjust" },
      { id: "apt-4", patientName: "Karan Johar", phone: "9315954217", time: "04:30 PM", source: "walk-in", status: "confirmed", purpose: "Consultation - Toothache" }
    ],
    initialPatients: [
      { id: "pat-1", name: "Arjun Verma", phone: "9876543210", age: 34, gender: "Male", symptom: "Severe Pulpal Toothache", joinedDate: "2026-04-12", lastVisit: "2026-05-26", medicalHistory: ["Penicillin Allergy"] },
      { id: "pat-2", name: "Meera Nair", phone: "9123456789", age: 28, gender: "Female", symptom: "Plaque Accrual", joinedDate: "2025-11-03", lastVisit: "2025-11-03", medicalHistory: [] },
      { id: "pat-3", name: "Rohan Das", phone: "9456123780", age: 16, gender: "Male", symptom: "Malocclusion", joinedDate: "2026-01-20", lastVisit: "2026-04-27", medicalHistory: [] }
    ]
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
    aiReminders: [
      {
        triggerType: "Vaccination Alert",
        patientName: "Baby Aisha (Parent: Sana)",
        condition: "Due for 15-Month Vaccine",
        suggestedText: "Hi Sana, Aisha is due for her 15-month vaccination (MMR Booster) this week at Odox Kids Care. Keep her immunization chart ready. Can we schedule her for Wednesday morning?"
      },
      {
        triggerType: "Fever Check-in",
        patientName: "Kabir Sen (Parent: Amit)",
        condition: "Fever consultation yesterday",
        suggestedText: "Hello Amit, how is Kabir feeling today? Did his temperature come down after the Crocin syrup? Check his temperature and let Dr. Sarah know if it exceeds 101°F."
      }
    ],
    initialAppointments: [
      { id: "apt-1", patientName: "Aisha Khan", phone: "9823456711", time: "09:30 AM", source: "website", status: "confirmed", purpose: "15-Month MMR Vaccine" },
      { id: "apt-2", patientName: "Kabir Sen", phone: "9712345688", time: "11:00 AM", source: "practo", status: "arrived", purpose: "Fever & Cold" },
      { id: "apt-3", patientName: "Aarav Sharma", phone: "9167854321", time: "03:30 PM", source: "google", status: "confirmed", purpose: "Milestone Check" }
    ],
    initialPatients: [
      { id: "pat-1", name: "Aisha Khan", phone: "9823456711", age: 1.2, gender: "Female", symptom: "Vaccine Due", joinedDate: "2025-05-10", lastVisit: "2026-02-15", medicalHistory: [] },
      { id: "pat-2", name: "Kabir Sen", phone: "9712345688", age: 4, gender: "Male", symptom: "Spiking Fever", joinedDate: "2026-05-26", lastVisit: "2026-05-26", medicalHistory: ["G6PD Deficiency"] }
    ]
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
    aiReminders: [
      {
        triggerType: "BP Retest",
        patientName: "Vikram Malhotra",
        condition: "Hypertension follow-up needed",
        suggestedText: "Hello Mr. Malhotra, this is Dr. Sarah from Odox Wellness. Your blood pressure was slightly elevated (145/95) at your last visit. Please stop by tomorrow morning for a quick free BP check."
      },
      {
        triggerType: "HbA1c Lab Alert",
        patientName: "Sita Sharma",
        condition: "Sugar profiling check due",
        suggestedText: "Hi Sita, your 3-month HbA1c test is now due to monitor your diabetic profile. Remember to come fasting for at least 8 hours. Would you like to reserve a lab slot for Saturday at 8 AM?"
      }
    ],
    initialAppointments: [
      { id: "apt-1", patientName: "Vikram Malhotra", phone: "9898989898", time: "10:15 AM", source: "google", status: "confirmed", purpose: "BP Check" },
      { id: "apt-2", patientName: "Sita Sharma", phone: "9563214780", time: "12:00 PM", source: "practo", status: "confirmed", purpose: "Diabetes Lab Review" },
      { id: "apt-3", patientName: "Preeti Zinta", phone: "9315954217", time: "05:00 PM", source: "walk-in", status: "confirmed", purpose: "Annual Wellness Check" }
    ],
    initialPatients: [
      { id: "pat-1", name: "Vikram Malhotra", phone: "9898989898", age: 58, gender: "Male", symptom: "Hypertension", joinedDate: "2024-03-15", lastVisit: "2026-05-10", medicalHistory: ["Smoker", "Family History of CHD"] },
      { id: "pat-2", name: "Sita Sharma", phone: "9563214780", age: 49, gender: "Female", symptom: "Type II Diabetes", joinedDate: "2025-08-22", lastVisit: "2026-02-18", medicalHistory: [] }
    ]
  }
};
