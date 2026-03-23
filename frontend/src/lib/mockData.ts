import type { Doctor, Patient, Appointment, EHRRecord, Analytics, PredictionData } from '../types'

export const mockDoctors: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Mitchell', email: 'sarah.mitchell@medicore.com', role: 'doctor', specialty: 'Cardiology', qualification: 'MD, FACC', experience: 12, rating: 4.9, reviewCount: 284, consultationFee: 150, isAvailable: true, bio: 'Board-certified cardiologist specializing in preventive cardiology and heart failure management.', languages: ['English', 'Spanish'], hospital: 'MediCore General Hospital', department: 'Cardiology', phone: '+1-555-0101', createdAt: '2020-01-15', avatar: '' },
  { id: 'd2', name: 'Dr. James Chen', email: 'james.chen@medicore.com', role: 'doctor', specialty: 'Neurology', qualification: 'MD, PhD', experience: 15, rating: 4.8, reviewCount: 312, consultationFee: 180, isAvailable: true, bio: 'Neurologist with expertise in epilepsy, stroke, and neurodegenerative diseases.', languages: ['English', 'Mandarin'], hospital: 'MediCore General Hospital', department: 'Neurology', phone: '+1-555-0102', createdAt: '2019-03-20', avatar: '' },
  { id: 'd3', name: 'Dr. Priya Sharma', email: 'priya.sharma@medicore.com', role: 'doctor', specialty: 'Pediatrics', qualification: 'MD, FAAP', experience: 8, rating: 4.9, reviewCount: 198, consultationFee: 120, isAvailable: false, bio: 'Dedicated pediatrician focused on child development and preventive care.', languages: ['English', 'Hindi'], hospital: 'MediCore General Hospital', department: 'Pediatrics', phone: '+1-555-0103', createdAt: '2021-06-10', avatar: '' },
  { id: 'd4', name: 'Dr. Marcus Williams', email: 'marcus.williams@medicore.com', role: 'doctor', specialty: 'Orthopedics', qualification: 'MD, FAAOS', experience: 18, rating: 4.7, reviewCount: 421, consultationFee: 160, isAvailable: true, bio: 'Orthopedic surgeon specializing in sports medicine and joint replacement.', languages: ['English'], hospital: 'MediCore General Hospital', department: 'Orthopedics', phone: '+1-555-0104', createdAt: '2018-09-05', avatar: '' },
  { id: 'd5', name: 'Dr. Elena Rodriguez', email: 'elena.rodriguez@medicore.com', role: 'doctor', specialty: 'Dermatology', qualification: 'MD, FAAD', experience: 10, rating: 4.8, reviewCount: 267, consultationFee: 140, isAvailable: true, bio: 'Dermatologist specializing in medical and cosmetic dermatology.', languages: ['English', 'Spanish'], hospital: 'MediCore General Hospital', department: 'Dermatology', phone: '+1-555-0105', createdAt: '2020-11-22', avatar: '' },
  { id: 'd6', name: 'Dr. Robert Kim', email: 'robert.kim@medicore.com', role: 'doctor', specialty: 'Psychiatry', qualification: 'MD, FAPA', experience: 14, rating: 4.9, reviewCount: 156, consultationFee: 200, isAvailable: true, bio: 'Psychiatrist specializing in mood disorders, anxiety, and trauma-informed care.', languages: ['English', 'Korean'], hospital: 'MediCore General Hospital', department: 'Psychiatry', phone: '+1-555-0106', createdAt: '2019-07-14', avatar: '' }
]

export const mockPatients: Patient[] = [
  { id: 'p1', name: 'Alex Thompson', email: 'alex.thompson@email.com', role: 'patient', phone: '+1-555-1001', dob: '1990-05-15', bloodGroup: 'O+', allergies: ['Penicillin', 'Sulfa drugs'], chronicConditions: ['Hypertension', 'Type 2 Diabetes'], insuranceProvider: 'BlueCross BlueShield', insuranceId: 'BCB-2024-001', emergencyContact: { name: 'Maria Thompson', phone: '+1-555-1002', relation: 'Spouse' }, createdAt: '2022-03-10', avatar: '' },
  { id: 'p2', name: 'Jennifer Walsh', email: 'jennifer.walsh@email.com', role: 'patient', phone: '+1-555-1003', dob: '1985-11-22', bloodGroup: 'A+', allergies: ['Latex'], chronicConditions: ['Asthma'], insuranceProvider: 'Aetna', insuranceId: 'AET-2024-002', emergencyContact: { name: 'Tom Walsh', phone: '+1-555-1004', relation: 'Husband' }, createdAt: '2021-08-15', avatar: '' },
  { id: 'p3', name: 'David Park', email: 'david.park@email.com', role: 'patient', phone: '+1-555-1005', dob: '1978-03-08', bloodGroup: 'B-', allergies: [], chronicConditions: ['Chronic Back Pain'], insuranceProvider: 'United Health', insuranceId: 'UH-2024-003', emergencyContact: { name: 'Lisa Park', phone: '+1-555-1006', relation: 'Wife' }, createdAt: '2023-01-20', avatar: '' }
]

export const mockAppointments: Appointment[] = [
  { id: 'a1', patientId: 'p1', patientName: 'Alex Thompson', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell', doctorSpecialty: 'Cardiology', date: new Date().toISOString().split('T')[0], time: '09:00', duration: 30, status: 'confirmed', type: 'in-person', reason: 'Annual cardiac checkup and ECG review', createdAt: new Date().toISOString() },
  { id: 'a2', patientId: 'p2', patientName: 'Jennifer Walsh', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell', doctorSpecialty: 'Cardiology', date: new Date().toISOString().split('T')[0], time: '10:00', duration: 30, status: 'in-progress', type: 'in-person', reason: 'Follow-up for hypertension management', createdAt: new Date().toISOString() },
  { id: 'a3', patientId: 'p3', patientName: 'David Park', doctorId: 'd4', doctorName: 'Dr. Marcus Williams', doctorSpecialty: 'Orthopedics', date: new Date().toISOString().split('T')[0], time: '11:30', duration: 45, status: 'scheduled', type: 'in-person', reason: 'Lower back pain evaluation', createdAt: new Date().toISOString() },
  { id: 'a4', patientId: 'p1', patientName: 'Alex Thompson', doctorId: 'd2', doctorName: 'Dr. James Chen', doctorSpecialty: 'Neurology', date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], time: '14:00', duration: 30, status: 'scheduled', type: 'video', reason: 'Migraine consultation', createdAt: new Date().toISOString() },
  { id: 'a5', patientId: 'p2', patientName: 'Jennifer Walsh', doctorId: 'd3', doctorName: 'Dr. Priya Sharma', doctorSpecialty: 'Pediatrics', date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0], time: '15:00', duration: 30, status: 'completed', type: 'in-person', reason: 'Child wellness checkup', notes: 'Patient doing well. Growth on track.', createdAt: new Date().toISOString() }
]

export const mockEHR: EHRRecord[] = [
  {
    id: 'ehr1', patientId: 'p1', appointmentId: 'a5', doctorId: 'd1', doctorName: 'Dr. Sarah Mitchell',
    date: new Date(Date.now() - 86400000 * 30).toISOString(),
    chiefComplaint: 'Chest discomfort and shortness of breath on exertion',
    diagnosis: 'Stable Angina Pectoris', icdCode: 'I20.9',
    notes: 'Patient reports intermittent chest tightness during moderate physical activity. ECG shows mild ST changes. Advised lifestyle modifications and medication adjustment.',
    vitals: { bp: '138/88', pulse: 78, temp: 98.6, weight: 82, height: 175, spo2: 97 },
    prescriptions: [
      { id: 'rx1', medication: 'Metoprolol Succinate', dosage: '50mg', frequency: 'Once daily', duration: '90 days', instructions: 'Take with or without food. Do not crush or chew.' },
      { id: 'rx2', medication: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: 'Ongoing', instructions: 'Take with food to reduce stomach upset.' }
    ],
    followUpDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]
  }
]

export const mockAnalytics: Analytics = {
  totalPatients: 3847,
  activePatients: 1203,
  totalDoctors: 48,
  activeDoctors: 42,
  todayAppointments: 127,
  completedToday: 89,
  occupancyRate: 78,
  avgWaitTime: 14,
  weeklyData: [
    { day: 'Mon', appointments: 142, completed: 138 },
    { day: 'Tue', appointments: 168, completed: 161 },
    { day: 'Wed', appointments: 155, completed: 149 },
    { day: 'Thu', appointments: 189, completed: 178 },
    { day: 'Fri', appointments: 201, completed: 187 },
    { day: 'Sat', appointments: 98, completed: 94 },
    { day: 'Sun', appointments: 67, completed: 65 }
  ],
  departmentLoad: [
    { department: 'Cardiology', load: 89, capacity: 100 },
    { department: 'Neurology', load: 72, capacity: 80 },
    { department: 'Pediatrics', load: 65, capacity: 90 },
    { department: 'Orthopedics', load: 78, capacity: 85 },
    { department: 'Dermatology', load: 55, capacity: 70 },
    { department: 'Psychiatry', load: 48, capacity: 60 }
  ],
  peakHours: [
    { hour: '8AM', load: 45 }, { hour: '9AM', load: 78 }, { hour: '10AM', load: 92 },
    { hour: '11AM', load: 88 }, { hour: '12PM', load: 65 }, { hour: '1PM', load: 55 },
    { hour: '2PM', load: 82 }, { hour: '3PM', load: 90 }, { hour: '4PM', load: 75 },
    { hour: '5PM', load: 48 }
  ]
}

export const mockPredictions: PredictionData[] = Array.from({ length: 7 }, (_, dayIdx) => {
  const departments = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry']
  return departments.map(dept => ({
    department: dept,
    date: new Date(Date.now() + 86400000 * dayIdx).toISOString().split('T')[0],
    hour: 10,
    predictedLoad: Math.floor(Math.random() * 40) + 50,
    capacity: 100
  }))
}).flat()
