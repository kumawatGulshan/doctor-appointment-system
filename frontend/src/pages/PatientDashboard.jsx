import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Video, 
  CreditCard, 
  FileText, 
  Star, 
  Search, 
  Clock, 
  AlertCircle,
  Building,
  UserCheck
} from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('book');
  const [specializations, setSpecializations] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [selectedSpecId, setSelectedSpecId] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [patientRecords, setPatientRecords] = useState([]);
  const [patientPrescriptions, setPatientPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Booking Modal State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [doctorAvailabilities, setDoctorAvailabilities] = useState([]);
  const [selectedAvailabilityId, setSelectedAvailabilityId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentType, setAppointmentType] = useState('PHYSICAL');

  // Feedback State
  const [feedbackAppointmentId, setFeedbackAppointmentId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const initData = async () => {
      try {
        const [specRes, clinicRes] = await Promise.all([
          api.get('/specialization'),
          api.get('/clinics')
        ]);
        setSpecializations(specRes.data || []);
        setClinics(clinicRes.data?.data || []);
      } catch (err) {
        console.error('Error loading patient options', err);
      }
    };
    initData();
  }, []);

  const handleSearchDoctors = async (specId) => {
    setSelectedSpecId(specId);
    if (!specId) return;
    try {
      setLoading(true);
      const res = await api.get(`/doctors/specialization/${specId}`);
      setDoctors(res.data?.data || []);
    } catch (err) {
      console.error('Error fetching doctors by specialization', err);
    } finally {
      setLoading(false);
    }
  };

  const openBookingModal = async (doctor) => {
    setSelectedDoctor(doctor);
    try {
      const res = await api.get(`/availability/all/${doctor.user_id || doctor.userId || doctor.doctorId}`);
      setDoctorAvailabilities(res.data?.data || []);
    } catch (err) {
      console.warn('Could not load slots', err);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/appointment/book', {
        doctorAvailabilityId: parseInt(selectedAvailabilityId),
        appointmentDate,
        appointmentTime: appointmentTime.length === 5 ? `${appointmentTime}:00` : appointmentTime,
        appointmentType
      });

      const appointment = res.data?.data;
      setMessage(`Appointment held successfully! Token #${appointment?.tokenNo}. Redirecting to payment...`);

      // Initiate Stripe payment
      if (appointment?.appointmentId) {
        const payRes = await api.post(`/payment/appointment/${appointment.appointmentId}`);
        if (payRes.data?.sessionUrl) {
          window.location.href = payRes.data.sessionUrl;
        }
      }
    } catch (err) {
      alert('Booking error: ' + (err.response?.data?.massage || err.message));
    }
  };

  const fetchPatientHistory = async () => {
    try {
      const [recordsRes, prescRes] = await Promise.all([
        api.get(`/medical-records/patients/${user.id}`).catch(() => ({ data: { data: [] } })),
        api.get(`/prescriptions/patients/${user.id}`).catch(() => ({ data: { data: [] } }))
      ]);
      setPatientRecords(recordsRes.data?.data || []);
      setPatientPrescriptions(prescRes.data?.data || []);
    } catch (err) {
      console.error('Error loading patient records', err);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/feedback/appointments/${feedbackAppointmentId}`, {
        rating: parseInt(rating),
        comment
      });
      setMessage('Thank you! Feedback submitted successfully.');
      setFeedbackAppointmentId('');
      setComment('');
    } catch (err) {
      alert('Feedback error: ' + (err.response?.data?.massage || err.message));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="h-7 w-7 text-blue-600" />
          Patient Health Portal
        </h1>
        <p className="text-gray-500 text-sm mt-1">Book doctor visits, join video calls, and access your health records</p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-green-700 font-bold">&times;</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('book')}
          className={`pb-3 border-b-2 transition ${activeTab === 'book' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Find Doctors & Book
        </button>
        <button
          onClick={() => {
            setActiveTab('history');
            fetchPatientHistory();
          }}
          className={`pb-3 border-b-2 transition ${activeTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Medical Records & Prescriptions
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={`pb-3 border-b-2 transition ${activeTab === 'feedback' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Review a Doctor
        </button>
      </div>

      {/* Tab 1: Book Consultation */}
      {activeTab === 'book' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="w-full sm:w-1/2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Select Specialization</label>
              <select
                value={selectedSpecId}
                onChange={(e) => handleSearchDoctors(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Choose Medical Specialty --</option>
                {specializations.map((s) => (
                  <option key={s.specializationId || s.id} value={s.specializationId || s.id}>
                    {s.specializationName}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-500">
              Browse approved doctors for online video consultations or physical clinic visits.
            </p>
          </div>

          {/* Doctors Listing */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <p className="text-sm text-gray-500 col-span-3 text-center py-8">Searching for doctors...</p>
            ) : doctors.length === 0 ? (
              <p className="text-sm text-gray-400 col-span-3 text-center py-8">
                Select a specialization above to view available doctors.
              </p>
            ) : (
              doctors.map((doc) => (
                <div key={doc.doctorId || doc.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-gray-900 text-base">{doc.name || `Dr. Specialist`}</h3>
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        ₹{doc.consultationFee}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium">{doc.qualificationDegree}</p>
                    <p className="text-xs text-gray-400">License: {doc.licenseNumber}</p>
                    <div className="flex gap-2 text-[11px] pt-1">
                      {doc.videoConsultationEnabled && (
                        <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                          <Video className="h-3 w-3" /> Online Video
                        </span>
                      )}
                      {doc.physicalConsultationEnabled && (
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                          <Building className="h-3 w-3" /> In-Clinic
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => openBookingModal(doc)}
                    className="mt-4 w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition"
                  >
                    Book Consultation
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Medical History & Prescriptions */}
      {activeTab === 'history' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Medical Records */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Your Diagnosis Records
            </h3>
            <div className="divide-y divide-gray-100">
              {patientRecords.length === 0 ? (
                <p className="text-xs text-gray-400 py-4">No diagnostic records on file.</p>
              ) : (
                patientRecords.map((rec) => (
                  <div key={rec.recordId || rec.id} className="py-3 space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-gray-800">
                      <span>Diagnosis: {rec.diagnosis}</span>
                      <span className="text-gray-400 text-[10px]">{rec.createdAt?.split('T')[0]}</span>
                    </div>
                    <p className="text-gray-600">Symptoms: {rec.symptoms}</p>
                    {rec.notes && <p className="text-gray-500 italic">Notes: {rec.notes}</p>}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Digital Prescriptions */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              Digital Prescriptions
            </h3>
            <div className="divide-y divide-gray-100">
              {patientPrescriptions.length === 0 ? (
                <p className="text-xs text-gray-400 py-4">No prescriptions issued yet.</p>
              ) : (
                patientPrescriptions.map((presc) => (
                  <div key={presc.prescriptionId || presc.id} className="py-3 space-y-2 text-xs">
                    <div className="flex justify-between items-center font-semibold text-gray-800">
                      <span>Prescription #{presc.prescriptionId || presc.id}</span>
                      <span className="text-[10px] text-gray-400">{presc.createdAt?.split('T')[0]}</span>
                    </div>
                    {presc.notes && <p className="text-gray-500">Doctor instructions: {presc.notes}</p>}
                    <div className="bg-gray-50 p-2.5 rounded-lg space-y-1">
                      {presc.medicines?.map((m, i) => (
                        <div key={i} className="flex justify-between text-gray-700">
                          <span className="font-medium">{m.medicineName}</span>
                          <span className="text-[11px] text-gray-500">{m.dosage} ({m.foodInstruction})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Feedback Form */}
      {activeTab === 'feedback' && (
        <div className="max-w-md mx-auto bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
          <h3 className="font-bold text-gray-900 text-base mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Review Your Doctor Visit
          </h3>
          <form onSubmit={handleSubmitFeedback} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-gray-700 mb-1">Appointment ID</label>
              <input
                type="number"
                required
                value={feedbackAppointmentId}
                onChange={(e) => setFeedbackAppointmentId(e.target.value)}
                placeholder="e.g. 101"
                className="w-full px-3 py-2 border rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1">Rating (1 to 5 Stars)</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
              >
                <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
                <option value="4">⭐⭐⭐⭐ 4 - Very Good</option>
                <option value="3">⭐⭐⭐ 3 - Good</option>
                <option value="2">⭐⭐ 2 - Fair</option>
                <option value="1">⭐ 1 - Poor</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1">Review Comments</label>
              <textarea
                rows="3"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with the consultation..."
                className="w-full px-3 py-2 border rounded-lg text-xs"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Submit Doctor Review
            </button>
          </form>
        </div>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-gray-900 text-base">
                Book with {selectedDoctor.name || 'Doctor'}
              </h3>
              <button onClick={() => setSelectedDoctor(null)} className="text-gray-400 hover:text-gray-600 font-bold">&times;</button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Consultation Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAppointmentType('PHYSICAL')}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold ${appointmentType === 'PHYSICAL' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-200'}`}
                  >
                    In-Clinic Visit
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppointmentType('VIDEO')}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold ${appointmentType === 'VIDEO' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-gray-200'}`}
                  >
                    Online Video Call
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Doctor Availability Slot</label>
                <select
                  required
                  value={selectedAvailabilityId}
                  onChange={(e) => setSelectedAvailabilityId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                >
                  <option value="">-- Choose Available Slot Window --</option>
                  {doctorAvailabilities.map((slot) => (
                    <option key={slot.doctorAvailabilityId || slot.id} value={slot.doctorAvailabilityId || slot.id}>
                      {slot.dayOfWeek}: {slot.startTime} - {slot.endTime}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Appointment Date</label>
                <input
                  type="date"
                  required
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Appointment Time</label>
                <input
                  type="time"
                  required
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition"
                >
                  Pay with Stripe & Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
