export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  department: string;
  workDays: string[];
  workHours: string;
  bio: string;
  avatar: string;
}

export const DOCTORS: Doctor[] = [
  {
    id: "doc-1",
    name: "Dr. Evelyn Stone",
    specialty: "Pulmonology & Pathology Specialist",
    department: "Pulmonology",
    workDays: ["Monday", "Wednesday", "Friday"],
    workHours: "09:00 AM - 04:30 PM",
    bio: "Thoracic pathologist with 12+ years of clinical research experience in advanced respiratory telemetry and biological-rhythm diagnostics.",
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=250"
  },
  {
    id: "doc-2",
    name: "Dr. Robert Carter",
    specialty: "Orthopedics & Physical Therapy",
    department: "Orthopedics & PT",
    workDays: ["Tuesday", "Thursday"],
    workHours: "08:30 AM - 05:00 PM",
    bio: "Veteran sports medicine clinician specializing in neuromuscular recovery, cartilage assessment, and skeletal logs rehabilitation.",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=250"
  },
  {
    id: "doc-3",
    name: "Dr. Julian Bashir",
    specialty: "Internal Medicine & Critical Care",
    department: "Outpatient Care",
    workDays: ["Monday", "Thursday", "Saturday"],
    workHours: "10:00 AM - 06:00 PM",
    bio: "Integrative internal medicine specialist focused on diagnostic accuracy, patient telemetry, and emergency outpatient critical care.",
    avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=250"
  },
  {
    id: "doc-4",
    name: "Dr. Clara Oswald",
    specialty: "Endocrinology & Sleep Science",
    department: "Endocrinology",
    workDays: ["Tuesday", "Wednesday", "Friday"],
    workHours: "09:00 AM - 03:30 PM",
    bio: "Leading hormone researcher specialized in stress markers, thyroid science, and biological circadian rhythm synchronization.",
    avatar: "https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=250"
  }
];
