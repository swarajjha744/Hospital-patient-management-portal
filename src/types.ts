export type UserRole = 'admin' | 'doctor' | 'volunteer_coord' | 'patient';

export interface AuthorisedUser {
  username: string;
  name: string;
  role: UserRole;
  department?: string;
}

export interface ElectronicHealthRecord {
  id: string;
  patientName: string;
  patientDob: string; // YYYY-MM-DD
  gender: string;
  phone: string; // Encrypted in DB
  email: string; // Encrypted in DB
  bloodType: string;
  allergies: string;
  diagnoses: string;
  treatmentPlan: string;
  notes: string;
  doctorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Prescription {
  id: string;
  patientName: string;
  patientDob: string;
  medication: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'cancelled';
  notes: string;
  doctorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientDob: string;
  doctorName: string;
  dateTime: string;
  department: string;
  reason: string;
  status: 'scheduled' | 'checked-in' | 'completed' | 'cancelled';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type SubmissionType = 'volunteer' | 'support' | 'contact';
export type SubmissionStatus = 'pending' | 'reviewing' | 'approved' | 'rejected';

export interface Submission {
  id: string;
  submissionType: SubmissionType;
  name: string;
  email: string; // Encrypted in DB
  phone: string; // Encrypted in DB
  message: string;
  status: SubmissionStatus;
  createdAt: string;
  assignedUrgency: 'low' | 'medium' | 'high';
  notes: string; // Internal admin staff notes
  updatedBy?: string;
  updatedAt?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  username: string;
  name: string;
  role: UserRole;
  action: string;
  details: string;
  ipAddress: string;
}

export interface DBState {
  ehr: ElectronicHealthRecord[];
  prescriptions: Prescription[];
  appointments: Appointment[];
  submissions: Submission[];
  logs: ActivityLog[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
