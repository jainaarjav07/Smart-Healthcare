export type Role = 'patient' | 'doctor' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  avatar?: string
  phone?: string
  createdAt: string
}

export interface Patient extends User {
  role: 'patient'
  dob: string
  bloodGroup: string
  allergies: string[]
  chronicConditions: string[]
  insuranceProvider?: string
  insuranceId?: string
  emergencyContact?: { name: string; phone: string; relation: string }
}

export interface Doctor extends User {
  role: 'doctor'
  specialty: string
  qualification: string
  experience: number
  rating: number
  reviewCount: number
  consultationFee: number
  isAvailable: boolean
  bio: string
  languages: string[]
  hospital: string
  department: string
}

export interface Appointment {
  updatedAt?: string
  cancelledAt?: string
  cancelReason?: string
  completedAt?: string
  id: string
  patientId: string
  patientName: string
  patientAvatar?: string
  doctorId: string
  doctorName: string
  doctorSpecialty: string
  doctorAvatar?: string
  date: string
  time: string
  duration: number
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show'
  type: 'in-person' | 'video' | 'phone'
  reason: string
  notes?: string
  diagnosis?: string
  prescription?: Prescription[]
  createdAt: string
}

export interface Prescription {
  id: string
  medication: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

export interface EHRRecord {
  id: string
  patientId: string
  appointmentId: string
  doctorId: string
  doctorName: string
  date: string
  chiefComplaint: string
  diagnosis: string
  icdCode: string
  notes: string
  vitals: {
    bp: string
    pulse: number
    temp: number
    weight: number
    height: number
    spo2: number
  }
  prescriptions: Prescription[]
  labOrders?: string[]
  followUpDate?: string
}

export interface TimeSlot {
  time: string
  available: boolean
  appointmentId?: string
}

export interface DoctorSchedule {
  doctorId: string
  date: string
  slots: TimeSlot[]
}

export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error' | 'urgent'
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

export interface Analytics {
  totalPatients: number
  activePatients: number
  totalDoctors: number
  activeDoctors: number
  todayAppointments: number
  completedToday: number
  occupancyRate: number
  avgWaitTime: number
  weeklyData: { day: string; appointments: number; completed: number }[]
  departmentLoad: { department: string; load: number; capacity: number }[]
  peakHours: { hour: string; load: number }[]
}

export interface PredictionData {
  department: string
  date: string
  hour: number
  predictedLoad: number
  actualLoad?: number
  capacity: number
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}
