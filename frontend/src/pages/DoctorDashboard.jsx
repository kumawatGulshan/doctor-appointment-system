import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Stethoscope, 
  Clock, 
  Calendar, 
  Video, 
  Play, 
  CheckCircle2, 
  FileText, 
  Check, 
  X, 
  Plus, 
  Building 
} from 'lucide-react';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('appointments');
  const [scheduledAppointments, setScheduledAppointments] = useState([]);
  const [pendingOffers, setPendingOffers] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // Availability form state
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: 'MONDAY',
    startTime: '09:00:00',
    endTime: '13:00:00',
    clinicId: ''
  });

  // Medical Record modal state
  const [activeAppointment, setActiveAppointment] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');

  // Prescription builder state
  const [medicines, setMedicines] = useState([
    { medicineName: '', medicineType: 'TABLET', dosage: '1 tablet', doseUnit: 'TABLET', foodInstruction: 'AFTER_FOOD', durationInDays: 5, instructions: 'Twice daily' }
  ]);

  const fetchDoctorData = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      
      const [offersRes, availRes] = await Promise.all([
        api.get('/doctor-clinics/pending'),
        api.get(`/availability/all/${user.id}`).catch(() => ({ data: { data: [] } }))
      ]);

      setPendingOffers(offersRes.data?.data || []);
      setAvailabilities(availRes.data?.data || []);

      // Fetch scheduled visits for today
      try {
        const appRes = await api.get('/appointment/scheduled', {
          params: {
            userId: user.id,
            date: today,
            startTime: '00:00:00',
            endTime: '23:59:59'
          }
        });
        setScheduledAppointments(appRes.data?.data || []);
      } catch (err) {
        console.warn('Scheduled visits lookup failed:', err);
      }
    } catch (err) {
      console.error('Error loading doctor data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchDoctorData();
  }, [user]);

  const handleRespondOffer = async (associationId, action) => {
    try {
      await api.patch(`/doctor-clinics/${associationId}/respond`, { action });
      setMessage(`Offer successfully ${action.toLowerCase()}ed!`);
      setPendingOffers((prev) => prev.filter((o) => o.associationId !== associationId && o.id !== associationId));
    } catch (err) {
      alert('Error responding to offer: ' + (err.response?.data?.massage || err.message));
    }
  };

  const handleAddAvailability = async (e) => {
    e.preventDefault();
    try {
      await api.post('/availability', {
        ...newSlot,
        clinicId: newSlot.clinicId ? parseInt(newSlot.clinicId) : null
      });
      setMessage('Availability slot created successfully!');
      const res = await api.get(`/availability/all/${user.id}`);
      setAvailabilities(res.data?.data || []);
    } catch (err) {
      alert('Error adding slot: ' + (err.response?.data?.massage || err.message));
    }
  };

  const handleStartConsultation = async (appointmentId) => {
    try {
      await api.patch(`/appointment/${appointmentId}/start`);
      setMessage(`Physical consultation #${appointmentId} started!`);
      fetchDoctorData();
    } catch (err) {
      alert('Error starting consultation: ' + (err.response?.data?.massage || err.message));
    }
  };

  const handleEndConsultation = async (appointmentId) => {
    try {
      await api.patch(`/appointment/${appointmentId}/end`);
      setMessage(`Consultation #${appointmentId} completed!`);
      fetchDoctorData();
    } catch (err) {
      alert('Error completing consultation: ' + (err.response?.data?.massage || err.message));
    }
  };

  const handleSaveMedicalRecordAndPrescription = async (e) => {
    e.preventDefault();
    if (!activeAppointment) return;
    try {
      // 1. Create Medical Record
      const recordRes = await api.post(`/medical-records/appointments/${activeAppointment.appointmentId}`, {
        diagnosis,
        symptoms,
        notes: clinicalNotes
      });
      const recordId = recordRes.data?.data?.recordId || recordRes.data?.data?.id;

      // 2. Create Prescription
      if (recordId && medicines[0].medicineName) {
        await api.post(`/prescriptions/medical-records/${recordId}`, {
          notes: clinicalNotes,
          medicines
        });
      }

      setMessage('Medical record and prescription drafted successfully!');
      setActiveAppointment(null);
      setDiagnosis('');
      setSymptoms('');
      setClinicalNotes('');
    } catch (err) {
      alert('Error saving record: ' + (err.response?.data?.massage || err.message));
    }
  };

  const addMedicineRow = () => {
    setMedicines([
      ...medicines,
      { medicineName: '', medicineType: 'TABLET', dosage: '1 tablet', doseUnit: 'TABLET', foodInstruction: 'AFTER_FOOD', durationInDays: 5, instructions: 'Twice daily' }
    ]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Stethoscope className="h-7 w-7 text-blue-600" />
            Doctor Clinical Workspace
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage scheduled patients, clinic offers, and consultation records</p>
        </div>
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
          onClick={() => setActiveTab('appointments')}
          className={`pb-3 border-b-2 transition ${activeTab === 'appointments' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Today's Appointments
        </button>
        <button
          onClick={() => setActiveTab('offers')}
          className={`pb-3 border-b-2 transition flex items-center gap-1.5 ${activeTab === 'offers' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Clinic Invitations
          {pendingOffers.length > 0 && (
            <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {pendingOffers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('availability')}
          className={`pb-3 border-b-2 transition ${activeTab === 'availability' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Availability Slots
        </button>
      </div>

      {/* Tab 1: Scheduled Visits */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Patient Queue & Visits</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {scheduledAppointments.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">
                No patients scheduled for today.
              </div>
            ) : (
              scheduledAppointments.map((app) => (
                <div key={app.appointmentId} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">Token #{app.tokenNo || '1'}</span>
                      <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md font-semibold">
                        {app.appointmentType || 'PHYSICAL'}
                      </span>
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md font-semibold">
                        {app.appointmentStatus}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Patient ID: {app.patientId || 'Patient'}</p>
                    <p className="text-xs text-gray-400">Time: {app.appointmentTime}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {app.appointmentType === 'VIDEO' ? (
                      <button
                        onClick={() => navigate(`/video-call/${app.appointmentId}`)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition"
                      >
                        <Video className="h-4 w-4" /> Join Video Call
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => handleStartConsultation(app.appointmentId)}
                          className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition"
                        >
                          <Play className="h-3.5 w-3.5" /> Start
                        </button>
                        <button
                          onClick={() => handleEndConsultation(app.appointmentId)}
                          className="flex items-center gap-1 px-3 py-2 bg-gray-800 text-white rounded-lg text-xs font-medium hover:bg-gray-900 transition"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => setActiveAppointment(app)}
                      className="flex items-center gap-1 px-3 py-2 border border-blue-600 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-50 transition"
                    >
                      <FileText className="h-3.5 w-3.5" /> Write Record
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Clinic Invitations */}
      {activeTab === 'offers' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Pending Clinic Association Offers</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {pendingOffers.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">
                No pending clinic invitations.
              </div>
            ) : (
              pendingOffers.map((offer) => {
                const id = offer.associationId || offer.id;
                return (
                  <div key={id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                        <Building className="h-4 w-4 text-indigo-600" />
                        {offer.clinicName || `Clinic #${offer.clinicId}`}
                      </h4>
                      <p className="text-xs text-gray-600 mt-1">Proposed Consultation Fee: ₹{offer.consultationFee}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRespondOffer(id, 'ACCEPT')}
                        className="flex items-center gap-1 px-3.5 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleRespondOffer(id, 'REJECT')}
                        className="flex items-center gap-1 px-3.5 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Availability Management */}
      {activeTab === 'availability' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs h-fit">
            <h3 className="font-bold text-gray-900 text-sm mb-4">Add Weekly Availability Slot</h3>
            <form onSubmit={handleAddAvailability} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Day of Week</label>
                <select
                  value={newSlot.dayOfWeek}
                  onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                >
                  {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    step="1"
                    required
                    value={newSlot.startTime}
                    onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                    className="w-full px-2 py-2 border rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    step="1"
                    required
                    value={newSlot.endTime}
                    onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                    className="w-full px-2 py-2 border rounded-lg text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Clinic ID (Leave blank for Virtual/Private)</label>
                <input
                  type="number"
                  value={newSlot.clinicId}
                  onChange={(e) => setNewSlot({ ...newSlot, clinicId: e.target.value })}
                  placeholder="Optional clinic ID"
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition"
              >
                Add Availability Slot
              </button>
            </form>
          </div>

          <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm">Configured Availability Windows</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {availabilities.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-xs">No slots created yet.</div>
              ) : (
                availabilities.map((slot) => (
                  <div key={slot.doctorAvailabilityId || slot.id} className="p-4 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-gray-900">{slot.dayOfWeek}</span>
                      <span className="text-gray-500 ml-3">{slot.startTime} - {slot.endTime}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md text-[10px]">
                      {slot.clinicId ? `Clinic #${slot.clinicId}` : 'Virtual / Direct'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Write Medical Record & Prescription */}
      {activeAppointment && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-gray-900 text-base">
                Clinical Documentation — Appointment #{activeAppointment.appointmentId}
              </h3>
              <button onClick={() => setActiveAppointment(null)} className="text-gray-400 hover:text-gray-600 font-bold text-lg">&times;</button>
            </div>

            <form onSubmit={handleSaveMedicalRecordAndPrescription} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Primary Diagnosis</label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Acute Pharyngitis"
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Clinical Symptoms</label>
                <textarea
                  rows="2"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Sore throat, mild fever for 2 days..."
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                ></textarea>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Doctor Advice & Notes</label>
                <textarea
                  rows="2"
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Rest and warm fluids advised..."
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                ></textarea>
              </div>

              {/* Prescription builder */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-gray-800">Prescribed Medications</h4>
                  <button
                    type="button"
                    onClick={addMedicineRow}
                    className="flex items-center gap-1 text-blue-600 font-semibold"
                  >
                    <Plus className="h-3 w-3" /> Add Drug
                  </button>
                </div>
                {medicines.map((med, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2 bg-gray-50 p-2.5 rounded-lg mb-2">
                    <input
                      type="text"
                      placeholder="Medicine Name (e.g. Paracetamol 500mg)"
                      value={med.medicineName}
                      onChange={(e) => {
                        const updated = [...medicines];
                        updated[idx].medicineName = e.target.value;
                        setMedicines(updated);
                      }}
                      className="px-2 py-1.5 border rounded-md text-xs bg-white col-span-2"
                    />
                    <select
                      value={med.foodInstruction}
                      onChange={(e) => {
                        const updated = [...medicines];
                        updated[idx].foodInstruction = e.target.value;
                        setMedicines(updated);
                      }}
                      className="px-2 py-1.5 border rounded-md text-xs bg-white"
                    >
                      <option value="AFTER_FOOD">After Food</option>
                      <option value="BEFORE_FOOD">Before Food</option>
                      <option value="WITH_FOOD">With Food</option>
                    </select>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveAppointment(null)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Save Record & Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
