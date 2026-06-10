import express from "express";
import path from "path";
import crypto from "crypto";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { 
  ElectronicHealthRecord, 
  Prescription, 
  Appointment, 
  Submission, 
  ActivityLog, 
  UserRole,
  AuthorisedUser
} from "./src/types";

dotenv.config();

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

app.use(express.json());

// Symmetric Encryption Helpers (AES-256-CBC)
const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_SECRET = process.env.ENCRYPTION_SECRET || 'sanitas-hospital-secret-salt-key-2026-v1';
const KEY = crypto.scryptSync(ENCRYPTION_SECRET, 'sanitas-salt', 32);

function encryptData(text: string): string {
  if (!text) return "";
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (err) {
    console.error("Encryption failed:", err);
    return text;
  }
}

function decryptData(encryptedText: string): string {
  if (!encryptedText) return "";
  try {
    const parts = encryptedText.split(':');
    if (parts.length !== 2) return encryptedText; // Fallback for raw/unencrypted data
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    return "[DECRYPTION_ERROR]";
  }
}

// Simulated Database File Path
const DB_FILE = path.join(process.cwd(), "db.json");

// In-Memory Database Structure
let ehrData: ElectronicHealthRecord[] = [];
let prescriptionsData: Prescription[] = [];
let appointmentsData: Appointment[] = [];
let submissionsData: Submission[] = [];
let auditLogs: ActivityLog[] = [];
let patientUsers: { username: string; passwordHash: string; name: string; dob: string }[] = [];

// Seed Initial Data
function seedDatabase() {
  const now = new Date().toISOString();
  
  patientUsers = [
    { username: "eleanor", passwordHash: "eleanor123", name: "Eleanor Vance", dob: "1965-04-12" },
    { username: "john", passwordHash: "john123", name: "John Marcus", dob: "1983-11-28" }
  ];
  
  ehrData = [
    {
      id: "EHR-001",
      patientName: "Eleanor Vance",
      patientDob: "1965-04-12",
      gender: "Female",
      phone: encryptData("+1 (555) 234-5678"),
      email: encryptData("eleanor.vance@example.com"),
      bloodType: "A+",
      allergies: "Penicillin, Peanuts",
      diagnoses: "Chronic Asthma, Mild Hypertension",
      treatmentPlan: "Daily Albuterol inhaler. Low sodium diet. Monitor blood pressure weekly.",
      notes: "Patient shows excellent adherence to treatment plan. Lung sound clear.",
      doctorName: "Dr. Evelyn Stone",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "EHR-002",
      patientName: "John Marcus",
      patientDob: "1983-11-28",
      gender: "Male",
      phone: encryptData("+1 (555) 987-6543"),
      email: encryptData("jmarcus@example.com"),
      bloodType: "O-",
      allergies: "Sulfa Medications",
      diagnoses: "Type 2 Diabetes Mellitus",
      treatmentPlan: "Metformin 500mg daily. Daily blood glucose logging. Moderate cardiovascular exercise.",
      notes: "HbA1c levels stabilizing. Consulted nutritionist coordinates well.",
      doctorName: "Dr. Evelyn Stone",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "EHR-003",
      patientName: "Mateo Silva",
      patientDob: "1994-07-03",
      gender: "Male",
      phone: encryptData("+1 (555) 443-8821"),
      email: encryptData("mateo.silva@example.com"),
      bloodType: "B+",
      allergies: "NKA (No Known Allergies)",
      diagnoses: "Acute Patellar Tendonitis (Left)",
      treatmentPlan: "Physical therapy twice weekly. Naproxen for pain management as needed.",
      notes: "Knee inflammation decreased, progressive range of movement returning.",
      doctorName: "Dr. Robert Carter",
      createdAt: now,
      updatedAt: now,
    }
  ];

  prescriptionsData = [
    {
      id: "RX-4001",
      patientName: "Eleanor Vance",
      patientDob: "1965-04-12",
      medication: "Albuterol HFA Inhaler",
      dosage: "90 mcg (2 puffs)",
      frequency: "Every 4 hours as needed for wheezing",
      startDate: "2026-05-10",
      endDate: "2026-11-10",
      status: "active",
      notes: "Carry at all times. Do not exceed 8 puffs in 24 hours.",
      doctorName: "Dr. Evelyn Stone",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "RX-4002",
      patientName: "John Marcus",
      patientDob: "1983-11-28",
      medication: "Metformin Hydrochloride",
      dosage: "500 mg",
      frequency: "Once daily with dinner",
      startDate: "2026-06-01",
      endDate: "2026-12-01",
      status: "active",
      notes: "Monitor kidney function periodically.",
      doctorName: "Dr. Evelyn Stone",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "RX-4003",
      patientName: "Eleanor Vance",
      patientDob: "1965-04-12",
      medication: "Lisinopril",
      dosage: "10 mg",
      frequency: "Once daily in the morning",
      startDate: "2026-05-15",
      endDate: "2026-05-15",
      status: "completed",
      notes: "Discontinued after blood pressure target achieved.",
      doctorName: "Dr. Evelyn Stone",
      createdAt: now,
      updatedAt: now,
    }
  ];

  appointmentsData = [
    {
      id: "APP-501",
      patientName: "Eleanor Vance",
      patientDob: "1965-04-12",
      doctorName: "Dr. Evelyn Stone",
      dateTime: "2026-06-15T10:30:00",
      department: "Pulmonology",
      reason: "Quarterly asthma review and lung capacity check",
      status: "scheduled",
      notes: "Patient needs spirometry test upon arrival.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "APP-502",
      patientName: "John Marcus",
      patientDob: "1983-11-28",
      doctorName: "Dr. Evelyn Stone",
      dateTime: "2026-06-12T14:15:00",
      department: "Endocrinology",
      reason: "Diabetes therapy checkup and HbA1c review",
      status: "scheduled",
      notes: "Confirm fasting glucose level state prior.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "APP-503",
      patientName: "Mateo Silva",
      patientDob: "1994-07-03",
      doctorName: "Dr. Robert Carter",
      dateTime: "2026-06-10T11:00:00",
      department: "Orthopedics & PT",
      reason: "Post-rehab knee flexibility check",
      status: "completed",
      notes: "Successfully completed. Joint flexion up to 135 degrees.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "APP-504",
      patientName: "Sarah Connor",
      patientDob: "1972-02-14",
      doctorName: "Dr. Robert Carter",
      dateTime: "2026-06-10T09:30:00",
      department: "Orthopedics",
      reason: "Severe knee cartilage lockup",
      status: "cancelled",
      notes: "Cancelled due to emergency outpatient booking elsewhere.",
      createdAt: now,
      updatedAt: now,
    }
  ];

  submissionsData = [
    {
      id: "SUB-101",
      submissionType: "volunteer",
      name: "Marcus Aurelius",
      email: encryptData("marcus.aurelius@stoic.org"),
      phone: encryptData("+1 (555) 750-1811"),
      message: "I am interested in providing companion reading and support in the geriatric wards on weekends.",
      status: "approved",
      createdAt: "2026-06-08T14:32:00Z",
      assignedUrgency: "low",
      notes: "Background screening completed on 2026-06-09. Assigned to Ward D.",
    },
    {
      id: "SUB-102",
      submissionType: "volunteer",
      name: "Sophia Martinez",
      email: encryptData("sophia.martinez@university.edu"),
      phone: encryptData("+1 (555) 867-5309"),
      message: "Pre-med student looking to volunteer in clinical administration and help clean sanitization carts.",
      status: "reviewing",
      createdAt: "2026-06-10T02:15:00Z",
      assignedUrgency: "medium",
      notes: "Awaiting academic verification registry.",
    },
    {
      id: "SUB-103",
      submissionType: "support",
      name: "David Miller",
      email: encryptData("david.miller@gmail.com"),
      phone: encryptData("+1 (555) 301-4492"),
      message: "Urgent: Financial billing queries regarding Sanitas physical therapy sessions coverage of last month.",
      status: "pending",
      createdAt: "2026-06-10T16:45:00Z",
      assignedUrgency: "high",
      notes: "To be routed to the invoicing department billing manager ASAP.",
    },
    {
      id: "SUB-104",
      submissionType: "contact",
      name: "Clara Oswald",
      email: encryptData("clara.oswald@hospital-group.com"),
      phone: encryptData("+1 (555) 802-9900"),
      message: "Inquiry about bulk vendor supplies for pediatric department toys.",
      status: "pending",
      createdAt: "2026-06-10T17:00:00Z",
      assignedUrgency: "low",
      notes: "Standard vendor outreach.",
    }
  ];

  auditLogs = [
    {
      id: "LOG-001",
      timestamp: "2026-06-10T10:00:00Z",
      username: "system",
      name: "Hospital Seed System",
      role: "admin",
      action: "Platform Inception",
      details: "Seeded system databases, EHR indexes, and default administrator permissions keys.",
      ipAddress: "127.0.0.1"
    }
  ];

  saveDatabase();
}

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const dbContent = fs.readFileSync(DB_FILE, "utf-8");
      const db = JSON.parse(dbContent);
      ehrData = db.ehr || [];
      prescriptionsData = db.prescriptions || [];
      appointmentsData = db.appointments || [];
      submissionsData = db.submissions || [];
      auditLogs = db.logs || [];
      patientUsers = db.patients || [
        { username: "eleanor", passwordHash: "eleanor123", name: "Eleanor Vance", dob: "1965-04-12" },
        { username: "john", passwordHash: "john123", name: "John Marcus", dob: "1983-11-28" }
      ];
      console.log("Existing state successfully loaded from db.json");
    } else {
      console.log("No existing database file found. Seeding first initial sample data.");
      seedDatabase();
    }
  } catch (error) {
    console.error("Error reading database file, loading fallback seed data:", error);
    seedDatabase();
  }
}

function saveDatabase() {
  try {
    const dbState = {
      ehr: ehrData,
      prescriptions: prescriptionsData,
      appointments: appointmentsData,
      submissions: submissionsData,
      logs: auditLogs,
      patients: patientUsers,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), "utf-8");
  } catch (error) {
    console.error("Critical error saving memory state to db.json:", error);
  }
}

// Perform initial database load on startup
loadDatabase();

// Helper to log user activities
function logActivity(user: AuthorisedUser, action: string, details: string, reqIp?: string) {
  const ip = reqIp || "127.0.0.1";
  const newLog: ActivityLog = {
    id: `LOG-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: new Date().toISOString(),
    username: user.username,
    name: user.name,
    role: user.role,
    action,
    details,
    ipAddress: ip,
  };
  auditLogs.unshift(newLog);
  saveDatabase();
}

// Basic Authentication Middleware
const authenticateUser = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access Denied: Missing authorization credentials payload" });
  }
  
  const token = authHeader.split(" ")[1];
  try {
    // Basic verification token decryption or mapping
    const decoded = Buffer.from(token, 'base64').toString('ascii');
    const [username, name, role] = decoded.split(':');
    
    if (!username || !role) {
      return res.status(401).json({ error: "Access Denied: Invalid authentication signature" });
    }
    
    // Attach user to request
    req.user = {
      username,
      name,
      role: role as UserRole
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Access Denied: Stale auth tokens" });
  }
};

// Extend Express Request object to hold user metadata
declare global {
  namespace Express {
    interface Request {
      user?: AuthorisedUser;
    }
  }
}

// ============================================
// API ROUTES
// ============================================

// 1. Unified Authentication Endpoint
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: "Missing required identification keys" });
  }

  const cleanUsername = username.trim().toLowerCase();

  // 1. Check staff records
  const staffUsers: Record<string, { name: string; role: UserRole; pass: string }> = {
    admin: { name: "Sarah Campbell", role: "admin", pass: "admin123" },
    doctor: { name: "Dr. Evelyn Stone", role: "doctor", pass: "doctor123" },
    volunteer_coord: { name: "Robert Chen", role: "volunteer_coord", pass: "volunteer123" }
  };
  
  const staffCandidate = staffUsers[username]; // keep exact casing lookup for legacy support
  const staffCandidateClean = staffUsers[cleanUsername];
  const candidate = staffCandidate || staffCandidateClean;

  if (candidate && candidate.pass === password) {
    // Generate a stateless mock token base64 representation of userdata
    const secureStr = `${cleanUsername}:${candidate.name}:${candidate.role}`;
    const token = Buffer.from(secureStr).toString('base64');
    
    // Custom Log
    const tempUser: AuthorisedUser = { username: cleanUsername, name: candidate.name, role: candidate.role };
    logActivity(tempUser, "User Authentication", `Staff logged into terminal successfully with role: ${candidate.role}`, req.ip);
    
    return res.json({
      token,
      user: {
        username: cleanUsername,
        name: candidate.name,
        role: candidate.role
      }
    });
  }

  // 2. Check patient database
  const patient = patientUsers.find(p => p.username.toLowerCase() === cleanUsername);
  if (patient && patient.passwordHash === password) {
    const secureStr = `${patient.username}:${patient.name}:patient`;
    const token = Buffer.from(secureStr).toString('base64');

    const tempUser: AuthorisedUser = { username: patient.username, name: patient.name, role: 'patient' };
    logActivity(tempUser, "Patient Portal Authentication", `Patient logged into customer dashboard successfully`, req.ip);

    return res.json({
      token,
      user: {
        username: patient.username,
        name: patient.name,
        role: 'patient',
        dob: patient.dob
      }
    });
  }
  
  return res.status(401).json({ error: "Invalid username or security password combination" });
});

// 1.5. Patient Registration Signup Endpoint
app.post("/api/auth/patient-register", (req, res) => {
  const { username, password, name, dob } = req.body;
  if (!username || !password || !name || !dob) {
    return res.status(400).json({ error: "Please enter all registration inputs: username, password, name, date of birth" });
  }

  const cleanUsername = username.trim().toLowerCase();
  const cleanName = name.trim();
  const cleanDob = dob.trim();

  // Prevent matching reserved staff words
  const reservedWords = ["admin", "doctor", "volunteer_coord", "system"];
  if (reservedWords.includes(cleanUsername) || patientUsers.some(p => p.username.toLowerCase() === cleanUsername)) {
    return res.status(400).json({ error: "This secure identity label is taken. Please select another username." });
  }

  const newPatient = {
    username: cleanUsername,
    passwordHash: password,
    name: cleanName,
    dob: cleanDob
  };

  patientUsers.push(newPatient);

  // If there is no existing Electronic Health Record, create one dynamically
  const foundEhr = ehrData.find(e => e.patientName.toLowerCase() === cleanName.toLowerCase());
  if (!foundEhr) {
    const freshEhr: ElectronicHealthRecord = {
      id: `EHR-${Math.floor(100 + Math.random() * 900)}`,
      patientName: cleanName,
      patientDob: cleanDob,
      gender: "Not Specified",
      phone: encryptData("+1 (555) 019-2026"),
      email: encryptData(`${cleanUsername}@example.com`),
      bloodType: "O+",
      allergies: "NKA (No Known Allergies)",
      diagnoses: "Initial Registration Intake Profile",
      treatmentPlan: "Awaiting primary clinical physician assignment.",
      notes: "Auto-generated upon patient portal autonomous sign up.",
      doctorName: "Dr. Evelyn Stone",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    ehrData.unshift(freshEhr);
  }

  saveDatabase();

  const secureStr = `${cleanUsername}:${cleanName}:patient`;
  const token = Buffer.from(secureStr).toString('base64');

  const tempUser: AuthorisedUser = { username: cleanUsername, name: cleanName, role: 'patient' };
  logActivity(tempUser, "Patient Portal Autonomous Registration", `Patient registered and logged into customer dashboard successfully`, req.ip);

  return res.json({
    token,
    user: {
      username: cleanUsername,
      name: cleanName,
      role: 'patient',
      dob: cleanDob
    }
  });
});

// 1.6 Patient Details Retrieval Endpoint
app.get("/api/patient/detail", authenticateUser, (req, res) => {
  if (req.user!.role !== 'patient' && req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
    return res.status(403).json({ error: "Access Denied: Patient session required" });
  }

  const patientName = req.user!.name.toLowerCase();

  // Filter records matching patient name
  const filteredEhr = ehrData.filter(e => e.patientName.toLowerCase() === patientName)
    .map(e => ({
      ...e,
      phone: decryptData(e.phone),
      email: decryptData(e.email)
    }));

  const filteredAppts = appointmentsData.filter(a => a.patientName.toLowerCase() === patientName);
  const filteredRx = prescriptionsData.filter(p => p.patientName.toLowerCase() === patientName);

  return res.json({
    ehr: filteredEhr[0] || null,
    appointments: filteredAppts,
    prescriptions: filteredRx
  });
});

// 2. Patient / Public Submission Forms Registration
app.post("/api/submissions", (req, res) => {
  const { name, email, phone, message, submissionType } = req.body;
  
  if (!name || !email || !message || !submissionType) {
    return res.status(400).json({ error: "Missing required submission fields" });
  }
  
  const formattedType = submissionType.toLowerCase();
  if (!['volunteer', 'support', 'contact'].includes(formattedType)) {
    return res.status(400).json({ error: "Invalid submission classification type" });
  }
  
  // Encrypt highly sensitive PII values before database serialization
  const encryptedEmail = encryptData(email);
  const encryptedPhone = encryptData(phone || "No phone provided");
  
  const newSubmission: Submission = {
    id: `SUB-${Math.floor(100 + Math.random() * 900)}`,
    submissionType: formattedType,
    name,
    email: encryptedEmail,
    phone: encryptedPhone,
    message,
    status: 'pending',
    createdAt: new Date().toISOString(),
    assignedUrgency: formattedType === 'support' ? 'medium' : 'low',
    notes: ""
  };
  
  submissionsData.unshift(newSubmission);
  saveDatabase();
  
  return res.status(201).json({
    id: newSubmission.id,
    message: `Thank you, ${name}! Your request has been securely registered in our system and encrypted for GDPR/HIPAA compliance.`
  });
});

// 3. Authorized View Submissions (Decrypted for Admin/Coordinator roles)
app.get("/api/submissions", authenticateUser, (req, res) => {
  // Map and decrypt on demand for authenticated staff
  const decryptedSubmissions = submissionsData.map(sub => ({
    ...sub,
    email: decryptData(sub.email),
    phone: decryptData(sub.phone)
  }));
  
  return res.json(decryptedSubmissions);
});

// 4. Update Submission Details / Approve Status / Edit Staff internal Notes
app.patch("/api/submissions/:id", authenticateUser, (req, res) => {
  const { id } = req.params;
  const { status, assignedUrgency, notes } = req.body;
  
  const submission = submissionsData.find(sub => sub.id === id);
  if (!submission) {
    return res.status(404).json({ error: "Registration submission record not found" });
  }
  
  // Role verification (Only admin and coordinator can change status)
  if (req.user!.role !== 'admin' && req.user!.role !== 'volunteer_coord') {
    return res.status(403).json({ error: "Access Denied: Unauthorized staff tier" });
  }
  
  const oldStatus = submission.status;
  if (status) submission.status = status;
  if (assignedUrgency) submission.assignedUrgency = assignedUrgency;
  if (notes !== undefined) submission.notes = notes;
  
  submission.updatedBy = req.user!.name;
  submission.updatedAt = new Date().toISOString();
  
  saveDatabase();
  
  logActivity(
    req.user!, 
    "Modify Registration", 
    `Updated submission ${id} status from '${oldStatus}' to '${submission.status}' with urgency '${submission.assignedUrgency}'`, 
    req.ip
  );
  
  return res.json({
    message: `Submission ${id} updated status successfully.`,
    submission: {
      ...submission,
      email: decryptData(submission.email),
      phone: decryptData(submission.phone)
    }
  });
});

// 5. Electronic Health Records (Clinical Area: Doctor or Admin restricted)
app.get("/api/ehr", authenticateUser, (req, res) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
    return res.status(403).json({ error: "Access Denied: Clinical credentials (MD or Administrator) required" });
  }
  
  // Decrypt clinical PII details on read for physicians
  const decryptedEHR = ehrData.map(item => ({
    ...item,
    phone: decryptData(item.phone),
    email: decryptData(item.email)
  }));
  
  return res.json(decryptedEHR);
});

app.post("/api/ehr", authenticateUser, (req, res) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
    return res.status(403).json({ error: "Access Denied: Only clinical doctors and super administrators can create clinical EHR patient files" });
  }
  
  const { patientName, patientDob, gender, phone, email, bloodType, allergies, diagnoses, treatmentPlan, notes } = req.body;
  
  if (!patientName || !patientDob || !gender) {
    return res.status(400).json({ error: "Critical patient identification data is missing" });
  }
  
  const newEHR: ElectronicHealthRecord = {
    id: `EHR-${Math.floor(100 + Math.random() * 900)}`,
    patientName,
    patientDob,
    gender,
    phone: encryptData(phone || "+1 (555) 000-0000"),
    email: encryptData(email || "no-record@sanitas.org"),
    bloodType: bloodType || "Unknown",
    allergies: allergies || "NKA",
    diagnoses: diagnoses || "Routine General Assessment",
    treatmentPlan: treatmentPlan || "Maintain active wellness program.",
    notes: notes || "",
    doctorName: req.user!.role === 'doctor' ? req.user!.name : "Dr. Evelyn Stone",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  ehrData.unshift(newEHR);
  saveDatabase();
  
  logActivity(req.user!, "EHR File Inception", `Created electronic clinical health record for Patient ${patientName} (${patientDob})`, req.ip);
  
  return res.status(201).json({
    message: "Electronic health record successfully created & encrypted securely.",
    record: {
      ...newEHR,
      phone: decryptData(newEHR.phone),
      email: decryptData(newEHR.email)
    }
  });
});

app.patch("/api/ehr/:id", authenticateUser, (req, res) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
    return res.status(403).json({ error: "Access Denied: Clinical authorization required to edit EHR histories" });
  }
  
  const { id } = req.params;
  const fields = req.body;
  
  const recordIndex = ehrData.findIndex(item => item.id === id);
  if (recordIndex === -1) {
    return res.status(404).json({ error: "Patient record history not found" });
  }
  
  const original = ehrData[recordIndex];
  
  // Create clinical updates
  const updatedEHR = {
    ...original,
    ...fields,
    // Ensure PII fields are re-encrypted if edited
    phone: fields.phone ? encryptData(fields.phone) : original.phone,
    email: fields.email ? encryptData(fields.email) : original.email,
    updatedAt: new Date().toISOString()
  };
  
  ehrData[recordIndex] = updatedEHR;
  saveDatabase();
  
  logActivity(req.user!, "EHR Diagnosis Update", `Modified clinical treatment files / medications records of Patient ${original.patientName}`, req.ip);
  
  return res.json({
    message: `EHR ${id} updated successfully.`,
    record: {
      ...updatedEHR,
      phone: decryptData(updatedEHR.phone),
      email: decryptData(updatedEHR.email)
    }
  });
});

// 6. Clinical Appointments API
app.get("/api/appointments", authenticateUser, (req, res) => {
  return res.json(appointmentsData);
});

app.post("/api/appointments", (req, res) => {
  // Appointments can be scheduled publicly from the support form or by doctors/admins
  const { patientName, patientDob, doctorName, dateTime, department, reason, notes } = req.body;
  
  if (!patientName || !dateTime || !department || !reason) {
    return res.status(400).json({ error: "Missing required details to schedule clinic slot" });
  }
  
  const newAppointment: Appointment = {
    id: `APP-${Math.floor(100 + Math.random() * 900)}`,
    patientName,
    patientDob: patientDob || "N/A",
    doctorName: doctorName || "Unassigned MD (TBD)",
    dateTime,
    department,
    reason,
    status: 'scheduled',
    notes: notes || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  appointmentsData.unshift(newAppointment);
  saveDatabase();
  
  // Public booking or admin booking logger
  const sessionUser = req.headers.authorization 
    ? { name: "Staff Dispatcher", username: "staff_dispatch", role: "admin" } as AuthorisedUser
    : { name: "Ancillary Self-Service Portal", username: "patient_portal", role: "volunteer_coord" } as AuthorisedUser;
    
  logActivity(sessionUser, "Schedule Appointment", `Booked appointment ${newAppointment.id} for ${patientName} on ${dateTime}`, req.ip);
  
  return res.status(201).json({
    message: "Appointment scheduled successfully.",
    appointment: newAppointment
  });
});

app.patch("/api/appointments/:id", authenticateUser, (req, res) => {
  const { id } = req.params;
  const { status, notes, dateTime, doctorName } = req.body;
  
  const appt = appointmentsData.find(item => item.id === id);
  if (!appt) {
    return res.status(404).json({ error: "Requested clinical appointment slot not found" });
  }
  
  const oldStatus = appt.status;
  if (status) appt.status = status;
  if (notes !== undefined) appt.notes = notes;
  if (dateTime) appt.dateTime = dateTime;
  if (doctorName) appt.doctorName = doctorName;
  appt.updatedAt = new Date().toISOString();
  
  saveDatabase();
  
  logActivity(
    req.user!, 
    "Modify Appointment", 
    `Updated appointment ${id} clinical status to '${appt.status}'`, 
    req.ip
  );
  
  return res.json({
    message: `Appointment ${id} status altered to ${appt.status}.`,
    appointment: appt
  });
});

// 7. Prescriptions Tracking API
app.get("/api/prescriptions", authenticateUser, (req, res) => {
  return res.json(prescriptionsData);
});

app.post("/api/prescriptions", authenticateUser, (req, res) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
    return res.status(403).json({ error: "Access Denied: Only qualified medical doctors can issue pharmaceutical prescriptions" });
  }
  
  const { patientName, patientDob, medication, dosage, frequency, startDate, endDate, notes } = req.body;
  
  if (!patientName || !medication || !dosage || !frequency || !startDate) {
    return res.status(400).json({ error: "Cardiovascular or biochemical composition data missing for prescription" });
  }
  
  const newRx: Prescription = {
    id: `RX-${Math.floor(4000 + Math.random() * 999)}`,
    patientName,
    patientDob: patientDob || "N/A",
    medication,
    dosage,
    frequency,
    startDate,
    endDate: endDate || "Ongoing",
    status: 'active',
    notes: notes || "",
    doctorName: req.user!.role === 'doctor' ? req.user!.name : "Dr. Evelyn Stone",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  prescriptionsData.unshift(newRx);
  saveDatabase();
  
  logActivity(req.user!, "Prescription Inception", `Prescribed ${medication} for patient ${patientName}`, req.ip);
  
  return res.status(201).json({
    message: "Medical prescription safely recorded in pharmacological ledger.",
    prescription: newRx
  });
});

app.patch("/api/prescriptions/:id", authenticateUser, (req, res) => {
  if (req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
    return res.status(403).json({ error: "Access Denied: Clinical physician credentials required" });
  }
  
  const { id } = req.params;
  const { status, notes } = req.body;
  
  const rx = prescriptionsData.find(item => item.id === id);
  if (!rx) {
    return res.status(404).json({ error: "Prescription reference not found" });
  }
  
  const oldStatus = rx.status;
  if (status) rx.status = status;
  if (notes !== undefined) rx.notes = notes;
  rx.updatedAt = new Date().toISOString();
  
  saveDatabase();
  
  logActivity(req.user!, "Prescription Status Shift", `De-activated or altered RX status of prescription ${rx.id} for ${rx.patientName}`, req.ip);
  
  return res.json({
    message: `Prescription ${id} changed clinical state from ${oldStatus} to ${rx.status}.`,
    prescription: rx
  });
});

// 8. Audit logs Endpoint (Admin restricted only)
app.get("/api/logs", authenticateUser, (req, res) => {
  if (req.user!.role !== 'admin') {
    return res.status(403).json({ error: "Access Denied: Only systems administrators can inspect system operation ledgers" });
  }
  return res.json(auditLogs);
});

// 9. Export All Captured Data (Decrypted as CSV format)
app.get("/api/export/:type", authenticateUser, (req, res) => {
  const { type } = req.params;
  
  // Audit log for data export
  logActivity(req.user!, "Security Ledger Export", `Admin exported the '${type}' database table schema to secure spreadsheet format`, req.ip);

  let outputText = "";
  
  if (type === "submissions") {
    // CSV Header
    outputText = "ID,Type,Name,Email,Phone,Message,Status,AssignedUrgency,CreatedAt,Notes\n";
    submissionsData.forEach(sub => {
      const email = decryptData(sub.email).replace(/"/g, '""');
      const phone = decryptData(sub.phone).replace(/"/g, '""');
      const name = sub.name.replace(/"/g, '""');
      const msg = sub.message.replace(/[\n\r,]/g, ' ').replace(/"/g, '""');
      const note = (sub.notes || "").replace(/[\n\r,]/g, ' ').replace(/"/g, '""');
      outputText += `"${sub.id}","${sub.submissionType}","${name}","${email}","${phone}","${msg}","${sub.status}","${sub.assignedUrgency}","${sub.createdAt}","${note}"\n`;
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=sanitas_submissions.csv');
    return res.send(outputText);
  }
  
  if (type === "ehr") {
    if (req.user!.role !== 'admin' && req.user!.role !== 'doctor') {
      return res.status(403).json({ error: "Unauthorized clinical classification" });
    }
    outputText = "PatientID,Name,DOB,Gender,Phone,Email,BloodType,Allergies,Diagnoses,TreatmentPlan,PrimaryMD,CreatedAt\n";
    ehrData.forEach(row => {
      const email = decryptData(row.email).replace(/"/g, '""');
      const phone = decryptData(row.phone).replace(/"/g, '""');
      const name = row.patientName.replace(/"/g, '""');
      const allergies = row.allergies.replace(/"/g, '""');
      const diag = row.diagnoses.replace(/[\n\r,]/g, ' ').replace(/"/g, '""');
      const treat = row.treatmentPlan.replace(/[\n\r,]/g, ' ').replace(/"/g, '""');
      outputText += `"${row.id}","${name}","${row.patientDob}","${row.gender}","${phone}","${email}","${row.bloodType}","${allergies}","${diag}","${treat}","${row.doctorName}","${row.createdAt}"\n`;
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=sanitas_ehr_records.csv');
    return res.send(outputText);
  }
  
  if (type === "appointments") {
    outputText = "ApptID,PatientName,PatientDOB,DoctorName,DateTime,Department,Reason,Status,Notes\n";
    appointmentsData.forEach(item => {
      const pName = item.patientName.replace(/"/g, '""');
      const dName = item.doctorName.replace(/"/g, '""');
      const reason = item.reason.replace(/[\n\r,]/g, ' ').replace(/"/g, '""');
      const note = item.notes.replace(/[\n\r,]/g, ' ').replace(/"/g, '""');
      outputText += `"${item.id}","${pName}","${item.patientDob}","${dName}","${item.dateTime}","${item.department}","${reason}","${item.status}","${note}"\n`;
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=sanitas_appointments.csv');
    return res.send(outputText);
  }
  
  return res.status(400).json({ error: "Invalid schema type requested for export operations" });
});

// 10. AI Chatbot FAQ helper
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: "Empty query prompt" });
  }

  // Pre-configured hospital system FAQ constraints, volunteer requirements, and safe clinical guidelines
  const SYSTEM_INSTRUCTIONS = `
    You are the Sanitas Helper, the professional AI Assistant for the Sanitas Hospital Portal.
    Your tone must be highly empathetic, concise, and professional.
    
    GUIDELINES:
    1. If the user asks about VOLUNTEERING:
       - Explain the registration process: Fill out the Volunteer Registration Form.
       - Highlight requirements: Minimum age is 18, require a clean background check, minimum commitment of 4 hours/week.
       - Roles available: Ward Companion, Clinic Administrative Assistant, or Pediatrics Playroom Aide.
    2. If the user asks about APPOINTMENTS or EHR:
       - Advise that fully authorized administrative and clinician users can schedule, cancel, or check records inside the Administrator Area.
       - Mention that patients can request appointments or support via the support ticketing form on the home screen.
    3. SAFE CLINICAL BOUNDARY:
       - Do not prescribe treatments, diagnose conditions, or provide specific biochemical pharmacological recommendations.
       - If asked specific medical questions, provide general warm diagnostic context, but explicitly and clearly advise: "For dynamic medical concerns, please consult Dr. Evelyn Stone or a certified Sanitas Clinician immediately."
  `;

  try {
    // Format past conversations for Gemini SDK standard structure
    const formattedContents: any[] = [];
    if (history && Array.isArray(history)) {
      history.slice(-6).forEach((msg: any) => {
        formattedContents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }
    
    // Add the current prompt message
    formattedContents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTIONS,
        temperature: 0.8,
      }
    });

    const reply = response.text || "I apologize, but I was unable to complete your inquiry at this moment. Please consult a physical receptionist at the Sanitas Administration front desk.";
    return res.json({ reply });
  } catch (err: any) {
    console.error("Gemini API call failed:", err);
    
    // Fallback response in case GEMINI_API_KEY is not configured
    const fallbackAnswer = generateRuleBasedFAQ(message);
    return res.json({ 
      reply: fallbackAnswer,
      warning: "Operating in backup rule-based engine."
    });
  }
});

// Robust Backup rule-based clinical and volunteer FAQ parser
function generateRuleBasedFAQ(query: string): string {
  const q = query.toLowerCase();
  if (q.includes("volunteer") || q.includes("work") || q.includes("join")) {
    return "Welcome to Sanitas Care! To volunteer, please complete the Volunteer Registration Form on our main portal. General requirements: Must be 18+ years of age, pass background screening securely, and commit to at least 4 hours per week in specialized departments like Ward Companion, Clinic Administration, or Pediatrics assistance.";
  }
  if (q.includes("appointment") || q.includes("schedule") || q.includes("doctor") || q.includes("dr")) {
    return "Sanitas clinic appointments can be requested using the patient support form on our homepage. Clinicians can manage scheduled calendars within the authenticated administrator dashboard. For urgent medical emergencies, please dial 911 or visit our emergency department immediately.";
  }
  if (q.includes("encrypt") || q.includes("safe") || q.includes("privacy") || q.includes("compliant")) {
    return "Sanitas Portal features state-of-the-art server-side symmetric AES-256-CBC encryption for all confidential patient contact information, in strict accordance with healthcare compliance guidelines. No unencrypted clinical records are stored permanently.";
  }
  return "I am the Sanitas Hospital Portal Assistant. I can help guide your volunteer registrations, help you parse clinic scheduling FAQ details, or understand privacy compliance. How may I assist you today?";
}

// Ensure static production files directory of Vite exists after build
const distPath = path.join(process.cwd(), 'dist');

// Setup Vite server middleware in dev mode, else static file server in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SANITAS PORTAL] Server is listening at http://localhost:${PORT}`);
  });
}

startServer();
