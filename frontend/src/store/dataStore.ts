import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { Appointment, Doctor, Patient, EHRRecord } from '../types'

// ─── AI Slot Optimizer ────────────────────────────────────────────────────────
// When a patient finishes early (status → completed before scheduled end),
// the freed slot is detected and offered to the next waitlisted patient.

export interface WaitlistEntry {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  doctorSpecialty: string
  date: string
  preferredTime?: string
  reason: string
  addedAt: string
  notified: boolean
}

export interface SlotOptimizerEvent {
  id: string
  type: 'slot_freed' | 'slot_offered' | 'slot_accepted' | 'schedule_shifted'
  doctorId: string
  doctorName: string
  date: string
  freedSlot: string
  newSlot?: string
  affectedPatient?: string
  message: string
  timestamp: string
}

interface DataState {
  appointments: Appointment[]
  doctors: Doctor[]
  patients: Patient[]
  ehrRecords: EHRRecord[]
  waitlist: WaitlistEntry[]
  optimizerEvents: SlotOptimizerEvent[]

  // Appointments CRUD
  addAppointment: (appt: Omit<Appointment, 'id' | 'createdAt'>) => Appointment
  updateAppointment: (id: string, updates: Partial<Appointment>) => void
  cancelAppointment: (id: string, reason?: string) => void
  confirmAppointment: (id: string) => void
  completeAppointment: (id: string) => void
  deleteAppointment: (id: string) => void

  // Doctors CRUD
  addDoctor: (doc: Omit<Doctor, 'id' | 'createdAt'>) => Doctor
  updateDoctor: (id: string, updates: Partial<Doctor>) => void
  toggleDoctorAvailability: (id: string) => void
  deleteDoctor: (id: string) => void

  // Patients CRUD
  addPatient: (p: Omit<Patient, 'id' | 'createdAt'>) => Patient
  updatePatient: (id: string, updates: Partial<Patient>) => void

  // EHR CRUD
  addEHR: (record: Omit<EHRRecord, 'id'>) => EHRRecord
  updateEHR: (id: string, updates: Partial<EHRRecord>) => void

  // Waitlist
  addToWaitlist: (entry: Omit<WaitlistEntry, 'id' | 'addedAt' | 'notified'>) => void
  removeFromWaitlist: (id: string) => void

  // AI Slot Optimizer
  runSlotOptimizer: (doctorId: string, date: string) => SlotOptimizerEvent[]
  getAvailableSlots: (doctorId: string, date: string) => { time: string; available: boolean; freedByAI?: boolean }[]
  getNextWaitlistForDoctor: (doctorId: string, date: string) => WaitlistEntry | null
}

const ALL_SLOTS = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30',
                   '12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00']

const today = new Date().toISOString().split('T')[0]
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
const dayAfter = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]

const INITIAL_DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Mitchell', email: 'sarah.mitchell@medicore.com', role: 'doctor', specialty: 'Cardiology', qualification: 'MD, FACC', experience: 12, rating: 4.9, reviewCount: 284, consultationFee: 150, isAvailable: true, bio: 'Board-certified cardiologist specializing in preventive cardiology and heart failure management.', languages: ['English', 'Spanish'], hospital: 'MediCore General Hospital', department: 'Cardiology', phone: '+1-555-0101', createdAt: '2020-01-15', avatar: '' },
  { id: 'd2', name: 'Dr. James Chen', email: 'james.chen@medicore.com', role: 'doctor', specialty: 'Neurology', qualification: 'MD, PhD', experience: 15, rating: 4.8, reviewCount: 312, consultationFee: 180, isAvailable: true, bio: 'Neurologist with expertise in epilepsy, stroke, and neurodegenerative diseases.', languages: ['English', 'Mandarin'], hospital: 'MediCore General Hospital', department: 'Neurology', phone: '+1-555-0102', createdAt: '2019-03-20', avatar: '' },
  { id: 'd3', name: 'Dr. Priya Sharma', email: 'priya.sharma@medicore.com', role: 'doctor', specialty: 'Pediatrics', qualification: 'MD, FAAP', experience: 8, rating: 4.9, reviewCount: 198, consultationFee: 120, isAvailable: false, bio: 'Dedicated pediatrician focused on child development and preventive care.', languages: ['English', 'Hindi'], hospital: 'MediCore General Hospital', department: 'Pediatrics', phone: '+1-555-0103', createdAt: '2021-06-10', avatar: '' },
  { id: 'd4', name: 'Dr. Marcus Williams', email: 'marcus.williams@medicore.com', role: 'doctor', specialty: 'Orthopedics', qualification: 'MD, FAAOS', experience: 18, rating: 4.7, reviewCount: 421, consultationFee: 160, isAvailable: true, bio: 'Orthopedic surgeon specializing in sports medicine and joint replacement.', languages: ['English'], hospital: 'MediCore General Hospital', department: 'Orthopedics', phone: '+1-555-0104', createdAt: '2018-09-05', avatar: '' },
  { id: 'd5', name: 'Dr. Elena Rodriguez', email: 'elena.rodriguez@medicore.com', role: 'doctor', specialty: 'Dermatology', qualification: 'MD, FAAD', experience: 10, rating: 4.8, reviewCount: 267, consultationFee: 140, isAvailable: true, bio: 'Dermatologist specializing in medical and cosmetic dermatology.', languages: ['English', 'Spanish'], hospital: 'MediCore General Hospital', department: 'Dermatology', phone: '+1-555-0105', createdAt: '2020-11-22', avatar: '' },
  { id: 'd6', name: 'Dr. Robert Kim', email: 'robert.kim@medicore.com', role: 'doctor', specialty: 'Psychiatry', qualification: 'MD, FAPA', experience: 14, rating: 4.9, reviewCount: 156, consultationFee: 200, isAvailable: true, bio: 'Psychiatrist specializing in mood disorders, anxiety, and trauma-informed care.', languages: ['English', 'Korean'], hospital: 'MediCore General Hospital', department: 'Psychiatry', phone: '+1-555-0106', createdAt: '2019-07-14', avatar: '' }
]

const INITIAL_PATIENTS: Patient[] = [
  { id: 'p1', name: 'Alex Thompson', email: 'alex.thompson@email.com', role: 'patient', phone: '+1-555-1001', dob: '1990-05-15', bloodGroup: 'O+', allergies: ['Penicillin', 'Sulfa drugs'], chronicConditions: ['Hypertension', 'Type 2 Diabetes'], insuranceProvider: 'BlueCross BlueShield', insuranceId: 'BCB-2024-001', emergencyContact: { name: 'Maria Thompson', phone: '+1-555-1002', relation: 'Spouse' }, createdAt: '2022-03-10', avatar: '' },
  { id: 'p2', name: 'Jennifer Walsh', email: 'jennifer.walsh@email.com', role: 'patient', phone: '+1-555-1003', dob: '1985-11-22', bloodGroup: 'A+', allergies: ['Latex'], chronicConditions: ['Asthma'], insuranceProvider: 'Aetna', insuranceId: 'AET-2024-002', emergencyContact: { name: 'Tom Walsh', phone: '+1-555-1004', relation: 'Husband' }, createdAt: '2021-08-15', avatar: '' },
  { id: 'p3', name: 'David Park', email: 'david.park@email.com', role: 'patient', phone: '+1-555-1005', dob: '1978-03-08', bloodGroup: 'B-', allergies: [], chronicConditions: ['Chronic Back Pain'], insuranceProvider: 'United Health', insuranceId: 'UH-2024-003', emergencyContact: { name: 'Lisa Park', phone: '+1-555-1006', relation: 'Wife' }, createdAt: '2023-01-20', avatar: '' },
  { id: 'p4', name: 'Maria Santos', email: 'maria.santos@email.com', role: 'patient', phone: '+1-555-1007', dob: '1995-07-12', bloodGroup: 'AB+', allergies: ['NSAIDs'], chronicConditions: [], insuranceProvider: 'Cigna', insuranceId: 'CIG-2024-004', emergencyContact: { name: 'Carlos Santos', phone: '+1-555-1008', relation: 'Brother' }, createdAt: '2023-06-01', avatar: '' },
  { id: 'p5', name: 'Robert Chen', email: 'robert.chen@email.com', role: 'patient', phone: '+1-555-1009', dob: '1968-03-25', bloodGroup: 'A-', allergies: ['Codeine'], chronicConditions: ['Hypertension', 'Arthritis'], insuranceProvider: 'Medicare', insuranceId: 'MED-2024-005', emergencyContact: { name: 'Linda Chen', phone: '+1-555-1010', relation: 'Wife' }, createdAt: '2022-11-15', avatar: '' }
]

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: 'a1', patientId: 'p1', patientName: 'Alex Thompson', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell', doctorSpecialty: 'Cardiology', date: today, time: '09:00', duration: 30, status: 'confirmed', type: 'in-person', reason: 'Annual cardiac checkup and ECG review', createdAt: new Date().toISOString() },
  { id: 'a2', patientId: 'p2', patientName: 'Jennifer Walsh', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell', doctorSpecialty: 'Cardiology', date: today, time: '10:00', duration: 30, status: 'in-progress', type: 'in-person', reason: 'Follow-up for hypertension management', createdAt: new Date().toISOString() },
  { id: 'a3', patientId: 'p3', patientName: 'David Park', doctorId: 'd4', doctorName: 'Dr. Marcus Williams', doctorSpecialty: 'Orthopedics', date: today, time: '11:30', duration: 45, status: 'scheduled', type: 'in-person', reason: 'Lower back pain evaluation', createdAt: new Date().toISOString() },
  { id: 'a4', patientId: 'p1', patientName: 'Alex Thompson', doctorId: 'd2', doctorName: 'Dr. James Chen', doctorSpecialty: 'Neurology', date: dayAfter, time: '14:00', duration: 30, status: 'scheduled', type: 'video', reason: 'Migraine consultation', createdAt: new Date().toISOString() },
  { id: 'a5', patientId: 'p2', patientName: 'Jennifer Walsh', doctorId: 'd3', doctorName: 'Dr. Priya Sharma', doctorSpecialty: 'Pediatrics', date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0], time: '15:00', duration: 30, status: 'completed', type: 'in-person', reason: 'Child wellness checkup', notes: 'Patient doing well. Growth on track.', createdAt: new Date().toISOString() },
  { id: 'a6', patientId: 'p4', patientName: 'Maria Santos', doctorId: 'd5', doctorName: 'Dr. Elena Rodriguez', doctorSpecialty: 'Dermatology', date: tomorrow, time: '10:30', duration: 30, status: 'scheduled', type: 'in-person', reason: 'Skin rash evaluation', createdAt: new Date().toISOString() },
  { id: 'a7', patientId: 'p5', patientName: 'Robert Chen', doctorId: 'd2', doctorName: 'Dr. James Chen', doctorSpecialty: 'Neurology', date: tomorrow, time: '09:00', duration: 30, status: 'confirmed', type: 'video', reason: 'Headache and dizziness follow-up', createdAt: new Date().toISOString() }
]

const INITIAL_EHR: EHRRecord[] = [
  {
    id: 'ehr1', patientId: 'p1', appointmentId: 'a5', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell',
    date: new Date(Date.now() - 86400000 * 30).toISOString(),
    chiefComplaint: 'Chest discomfort and shortness of breath on exertion',
    diagnosis: 'Stable Angina Pectoris', icdCode: 'I20.9',
    notes: 'Patient reports intermittent chest tightness during moderate physical activity. ECG shows mild ST changes.',
    vitals: { bp: '138/88', pulse: 78, temp: 98.6, weight: 82, height: 175, spo2: 97 },
    prescriptions: [
      { id: 'rx1', medication: 'Metoprolol Succinate', dosage: '50mg', frequency: 'Once daily', duration: '90 days', instructions: 'Take with or without food.' },
      { id: 'rx2', medication: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: 'Ongoing', instructions: 'Take with food.' }
    ],
    followUpDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]
  }
]

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      appointments: INITIAL_APPOINTMENTS,
      doctors: INITIAL_DOCTORS,
      patients: INITIAL_PATIENTS,
      ehrRecords: INITIAL_EHR,
      waitlist: [],
      optimizerEvents: [],

      // ── Appointments ──────────────────────────────────────────────────────
      addAppointment: (appt) => {
        const newAppt: Appointment = { ...appt, id: uuidv4(), createdAt: new Date().toISOString() }
        set((s) => ({ appointments: [...s.appointments, newAppt] }))
        return newAppt
      },

      updateAppointment: (id, updates) => {
        set((s) => ({
          appointments: s.appointments.map(a => a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a)
        }))
      },

      cancelAppointment: (id, reason) => {
        set((s) => ({
          appointments: s.appointments.map(a =>
            a.id === id ? { ...a, status: 'cancelled', cancelReason: reason, cancelledAt: new Date().toISOString() } : a
          )
        }))
        // Run AI optimizer after cancellation to free the slot
        const appt = get().appointments.find(a => a.id === id)
        if (appt) {
          setTimeout(() => get().runSlotOptimizer(appt.doctorId, appt.date), 100)
        }
      },

      confirmAppointment: (id) => {
        set((s) => ({
          appointments: s.appointments.map(a => a.id === id ? { ...a, status: 'confirmed' } : a)
        }))
      },

      completeAppointment: (id) => {
        set((s) => ({
          appointments: s.appointments.map(a => a.id === id ? { ...a, status: 'completed', completedAt: new Date().toISOString() } : a)
        }))
        // Run AI optimizer — patient finished, slot may be freed early
        const appt = get().appointments.find(a => a.id === id)
        if (appt) {
          setTimeout(() => get().runSlotOptimizer(appt.doctorId, appt.date), 100)
        }
      },

      deleteAppointment: (id) => {
        set((s) => ({ appointments: s.appointments.filter(a => a.id !== id) }))
      },

      // ── Doctors ───────────────────────────────────────────────────────────
      addDoctor: (doc) => {
        const newDoc: Doctor = { ...doc, id: uuidv4(), createdAt: new Date().toISOString() }
        set((s) => ({ doctors: [...s.doctors, newDoc] }))
        return newDoc
      },

      updateDoctor: (id, updates) => {
        set((s) => ({ doctors: s.doctors.map(d => d.id === id ? { ...d, ...updates } : d) }))
      },

      toggleDoctorAvailability: (id) => {
        set((s) => ({
          doctors: s.doctors.map(d => d.id === id ? { ...d, isAvailable: !d.isAvailable } : d)
        }))
      },

      deleteDoctor: (id) => {
        set((s) => ({ doctors: s.doctors.filter(d => d.id !== id) }))
      },

      // ── Patients ──────────────────────────────────────────────────────────
      addPatient: (p) => {
        const newP: Patient = { ...p, id: uuidv4(), createdAt: new Date().toISOString() }
        set((s) => ({ patients: [...s.patients, newP] }))
        return newP
      },

      updatePatient: (id, updates) => {
        set((s) => ({ patients: s.patients.map(p => p.id === id ? { ...p, ...updates } : p) }))
      },

      // ── EHR ───────────────────────────────────────────────────────────────
      addEHR: (record) => {
        const newRecord: EHRRecord = { ...record, id: uuidv4() }
        set((s) => ({ ehrRecords: [...s.ehrRecords, newRecord] }))
        return newRecord
      },

      updateEHR: (id, updates) => {
        set((s) => ({ ehrRecords: s.ehrRecords.map(r => r.id === id ? { ...r, ...updates } : r) }))
      },

      // ── Waitlist ──────────────────────────────────────────────────────────
      addToWaitlist: (entry) => {
        const newEntry: WaitlistEntry = { ...entry, id: uuidv4(), addedAt: new Date().toISOString(), notified: false }
        set((s) => ({ waitlist: [...s.waitlist, newEntry] }))
      },

      removeFromWaitlist: (id) => {
        set((s) => ({ waitlist: s.waitlist.filter(w => w.id !== id) }))
      },

      // ── AI Slot Optimizer ─────────────────────────────────────────────────
      // Core logic: when a slot is freed (cancellation or early completion),
      // find the next waitlisted patient for that doctor/date and shift them in.
      runSlotOptimizer: (doctorId, date) => {
        const { appointments, waitlist } = get()
        const events: SlotOptimizerEvent[] = []
        const doctor = get().doctors.find(d => d.id === doctorId)
        if (!doctor) return events

        // Find all booked slots for this doctor/date
        const bookedSlots = appointments
          .filter(a => a.doctorId === doctorId && a.date === date && !['cancelled', 'no-show'].includes(a.status))
          .map(a => a.time)
          .sort()

        // Find free slots
        const freeSlots = ALL_SLOTS.filter(s => !bookedSlots.includes(s))

        // Find next waitlist entry for this doctor/date
        const nextWaiting = waitlist.find(w => w.doctorId === doctorId && w.date === date && !w.notified)

        if (freeSlots.length > 0 && nextWaiting) {
          // Pick earliest free slot
          const bestSlot = freeSlots[0]

          // Auto-book the waitlisted patient into the freed slot
          const newAppt: Appointment = {
            id: uuidv4(),
            patientId: nextWaiting.patientId,
            patientName: nextWaiting.patientName,
            doctorId,
            doctorName: doctor.name,
            doctorSpecialty: doctor.specialty,
            date,
            time: bestSlot,
            duration: 30,
            status: 'confirmed',
            type: 'in-person',
            reason: nextWaiting.reason,
            notes: '🤖 AI Optimizer: Auto-scheduled from waitlist due to freed slot',
            createdAt: new Date().toISOString()
          }

          set((s) => ({
            appointments: [...s.appointments, newAppt],
            waitlist: s.waitlist.map(w => w.id === nextWaiting.id ? { ...w, notified: true } : w)
          }))

          const event: SlotOptimizerEvent = {
            id: uuidv4(),
            type: 'slot_offered',
            doctorId,
            doctorName: doctor.name,
            date,
            freedSlot: bestSlot,
            newSlot: bestSlot,
            affectedPatient: nextWaiting.patientName,
            message: `🤖 AI Optimizer: Freed slot ${bestSlot} auto-assigned to ${nextWaiting.patientName} from waitlist`,
            timestamp: new Date().toISOString()
          }
          events.push(event)
          set((s) => ({ optimizerEvents: [event, ...s.optimizerEvents].slice(0, 100) }))
        } else if (freeSlots.length > 0) {
          // Slots freed but no waitlist — shift remaining appointments earlier if possible
          const scheduledAppts = appointments
            .filter(a => a.doctorId === doctorId && a.date === date && a.status === 'scheduled')
            .sort((a, b) => a.time.localeCompare(b.time))

          scheduledAppts.forEach((appt, idx) => {
            const earlierSlot = freeSlots[idx]
            if (earlierSlot && earlierSlot < appt.time) {
              set((s) => ({
                appointments: s.appointments.map(a =>
                  a.id === appt.id ? { ...a, time: earlierSlot, notes: (a.notes || '') + `\n🤖 AI: Shifted earlier from ${appt.time} to ${earlierSlot}` } : a
                )
              }))
              const event: SlotOptimizerEvent = {
                id: uuidv4(),
                type: 'schedule_shifted',
                doctorId,
                doctorName: doctor.name,
                date,
                freedSlot: appt.time,
                newSlot: earlierSlot,
                affectedPatient: appt.patientName,
                message: `🤖 AI Optimizer: ${appt.patientName}'s appointment shifted earlier from ${appt.time} → ${earlierSlot}`,
                timestamp: new Date().toISOString()
              }
              events.push(event)
              set((s) => ({ optimizerEvents: [event, ...s.optimizerEvents].slice(0, 100) }))
            }
          })
        }

        return events
      },

      getAvailableSlots: (doctorId, date) => {
        const { appointments, optimizerEvents } = get()
        const booked = appointments
          .filter(a => a.doctorId === doctorId && a.date === date && !['cancelled', 'no-show'].includes(a.status))
          .map(a => a.time)

        const freedByAI = optimizerEvents
          .filter(e => e.doctorId === doctorId && e.date === date && e.type === 'slot_freed')
          .map(e => e.freedSlot)

        return ALL_SLOTS.map(time => ({
          time,
          available: !booked.includes(time),
          freedByAI: freedByAI.includes(time)
        }))
      },

      getNextWaitlistForDoctor: (doctorId, date) => {
        return get().waitlist.find(w => w.doctorId === doctorId && w.date === date && !w.notified) || null
      }
    }),
    {
      name: 'medicore-data-store',
      partialize: (s) => ({
        appointments: s.appointments,
        doctors: s.doctors,
        patients: s.patients,
        ehrRecords: s.ehrRecords,
        waitlist: s.waitlist,
        optimizerEvents: s.optimizerEvents
      })
    }
  )
)
