import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, HeartHandshake, CheckCircle2, AlertCircle, Clock, Calendar, Check } from 'lucide-react';
import { SubmissionType } from '../types';
import { DOCTORS } from '../data/doctors';

interface RegistrationFormProps {
  selectedDoctorName?: string;
  onClearSelectedDoctor?: () => void;
}

export default function RegistrationForm({ selectedDoctorName, onClearSelectedDoctor }: RegistrationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    submissionType: 'support' as SubmissionType,
    // Optional scheduling quick-booking
    bookAppointment: false,
    aptDob: '',
    aptDept: 'Outpatient Care',
    aptReason: '',
    aptDateTime: '',
    aptDoctorName: 'Dr. Evelyn Stone',
  });

  // Sync selected doctor name from the landing page list
  useEffect(() => {
    if (selectedDoctorName) {
      const match = DOCTORS.find(d => d.name.toLowerCase() === selectedDoctorName.toLowerCase());
      setFormData(prev => ({
        ...prev,
        bookAppointment: true,
        aptDoctorName: selectedDoctorName,
        aptDept: match ? match.department : prev.aptDept
      }));
    }
  }, [selectedDoctorName]);

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // 1. Submit volunteer support contact registration
      const formResponse = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
          submissionType: formData.submissionType,
        }),
      });

      const formResult = await formResponse.json();
      if (!formResponse.ok) {
        throw new Error(formResult.error || 'Failed to file registration form');
      }

      // 2. If appointment option is checked, concurrently schedule appointment
      if (formData.bookAppointment && formData.aptDateTime) {
        const aptResponse = await fetch('/api/appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            patientName: formData.name,
            patientDob: formData.aptDob || '1990-01-01',
            dateTime: formData.aptDateTime,
            department: formData.aptDept,
            reason: formData.aptReason || formData.message,
            doctorName: formData.aptDoctorName,
          }),
        });
        if (!aptResponse.ok) {
          console.warn('Submission succeeded but quick-appointment scheduler encountered an error.');
        }
      }

      setSuccessMsg(formResult.message);
      if (onClearSelectedDoctor) onClearSelectedDoctor();
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
        submissionType: 'support',
        bookAppointment: false,
        aptDob: '',
        aptDept: 'Outpatient Care',
        aptReason: '',
        aptDateTime: '',
        aptDoctorName: 'Dr. Evelyn Stone',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="registration_form_container" className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden transition-all duration-300">
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-8 text-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl blur-none">
            <HeartHandshake className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-2xl font-sans font-bold tracking-tight">Sanitas Portal Registration</h2>
            <p className="text-emerald-100 text-sm mt-1">Submit support requests, outpatient bookings, or volunteer applications.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
        {successMsg && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-emerald-800 dark:text-emerald-200 text-sm flex gap-3 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="font-semibold">Filing Successful</p>
              <p className="mt-1 text-xs opacity-90">{successMsg}</p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl text-rose-800 dark:text-rose-200 text-sm flex gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <div>
              <p className="font-semibold">Submit Failed</p>
              <p className="mt-1 text-xs opacity-90">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Selection Tabs */}
        <div>
          <label className="block text-xs font-mono font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
            Classification type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['support', 'volunteer', 'contact'] as SubmissionType[]).map((t) => (
              <button
                key={t}
                type="button"
                id={`btn_tab_${t}`}
                onClick={() => setFormData({ ...formData, submissionType: t })}
                className={`py-3 px-4 rounded-xl border font-medium text-sm capitalize transition-all duration-200 text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  formData.submissionType === t
                    ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-semibold ring-2 ring-emerald-600/30'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span className="text-xs tracking-wide">
                  {t === 'volunteer' && 'Volunteer Register'}
                  {t === 'support' && 'Patient Support'}
                  {t === 'contact' && 'General Contact'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5" htmlFor="field_name">
              Full Name *
            </label>
            <input
              type="text"
              id="field_name"
              required
              placeholder="e.g., Jane Watson"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5" htmlFor="field_email">
              Email Address *
            </label>
            <input
              type="email"
              id="field_email"
              required
              placeholder="e.g., watson@domain.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5" htmlFor="field_phone">
              Contact Phone
            </label>
            <input
              type="tel"
              id="field_phone"
              placeholder="e.g., +1 (555) 019-2834"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            />
          </div>

          <div className="self-end pb-3 flex items-center">
            <div className="flex items-center gap-2 px-1 text-zinc-500 dark:text-zinc-400">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs">AES-256 Encrypted PII Storage Compliance</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5" htmlFor="field_message">
            {formData.submissionType === 'volunteer' 
              ? 'Tell us why you wish to volunteer, medical field interests, or experience *'
              : 'Detailed Support Medical Inquiry / Message Details *'
            }
          </label>
          <textarea
            id="field_message"
            required
            rows={4}
            placeholder={formData.submissionType === 'volunteer' 
              ? "Share your medical motivations, preferred departments, or general weekday availability..." 
              : "What symptoms are you experiencing, or what general care assistance program are you querying?"
            }
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
          ></textarea>
        </div>

        {/* Expandable Outpatient clinical Scheduler section */}
        <div className="border border-zinc-100 dark:border-zinc-800 rounded-xl p-4 bg-zinc-50/50 dark:bg-zinc-950/20">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              id="chk_book_appt"
              checked={formData.bookAppointment}
              onChange={(e) => setFormData({ ...formData, bookAppointment: e.target.checked })}
              className="w-4.5 h-4.5 text-emerald-600 border-zinc-300 rounded focus:ring-emerald-500 bg-white"
            />
            <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Need to book a medical appointment slot? Check to add appointment request.
            </span>
          </label>

          {formData.bookAppointment && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-dashed border-zinc-200 dark:border-zinc-800 animate-slide-down">
              <div>
                <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="field_doctor_select">
                  Select Specialized Clinician / MD *
                </label>
                <select
                  id="field_doctor_select"
                  value={formData.aptDoctorName}
                  onChange={(e) => {
                    const docName = e.target.value;
                    const doc = DOCTORS.find(d => d.name === docName);
                    setFormData(prev => ({ 
                      ...prev, 
                      aptDoctorName: docName,
                      aptDept: doc ? doc.department : prev.aptDept
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {DOCTORS.map(doc => (
                    <option key={doc.id} value={doc.name}>
                      {doc.name} ({doc.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="field_dept">
                  Department
                </label>
                <select
                  id="field_dept"
                  value={formData.aptDept}
                  onChange={(e) => setFormData({ ...formData, aptDept: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Outpatient Care">Outpatient General Practice</option>
                  <option value="Pulmonology">Pulmonology Specialist</option>
                  <option value="Endocrinology">Endocrinology Specialist</option>
                  <option value="Orthopedics & PT">Orthopedics & Physical Therapy</option>
                  <option value="Geriatrics">Geriatric Wards Consultation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="field_dob">
                  Patient Date of Birth (YYYY-MM-DD)
                </label>
                <input
                  type="date"
                  id="field_dob"
                  value={formData.aptDob}
                  onChange={(e) => setFormData({ ...formData, aptDob: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="field_datetime">
                  Preferred Appointment Date & Time *
                </label>
                <input
                  type="datetime-local"
                  id="field_datetime"
                  required={formData.bookAppointment}
                  value={formData.aptDateTime}
                  onChange={(e) => setFormData({ ...formData, aptDateTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="field_notes">
                  Consultation Motive / Symptoms Notes
                </label>
                <input
                  type="text"
                  id="field_notes"
                  placeholder="e.g., persistent wheezing, chronic joint swelling"
                  value={formData.aptReason}
                  onChange={(e) => setFormData({ ...formData, aptReason: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Dynamic schedules card indicating when the selected doctor is free */}
              {(() => {
                const doc = DOCTORS.find(d => d.name === formData.aptDoctorName);
                if (!doc) return null;
                return (
                  <div className="md:col-span-2 mt-2 p-3 bg-emerald-50/65 dark:bg-emerald-950/20 border border-emerald-150 dark:border-emerald-900/40 rounded-xl flex items-start gap-2 text-xs">
                    <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-450 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-emerald-800 dark:text-emerald-300">
                        {doc.name}'s Attendance & Schedule Time
                      </p>
                      <p className="text-zinc-650 dark:text-zinc-330 mt-0.5 leading-relaxed">
                        Attends active wards on: <strong className="text-emerald-700 dark:text-emerald-400">{doc.workDays.join(", ")}</strong> from <strong className="text-emerald-700 dark:text-emerald-400">{doc.workHours}</strong>. Please select a matching slot when Doctor is available.
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          id="btn_submit_registration"
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-medium tracking-wide shadow-lg disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Clock className="w-5 h-5 animate-spin" />
              Encrypting & Transmitting Form Data...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 shrink-0" />
              File Patient / Volunteer Secure Registration
            </>
          )}
        </button>
      </form>
    </div>
  );
}
