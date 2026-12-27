import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  UserPlus, 
  Users, 
  Send, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

const ClinicDashboard = () => {
  const { user } = useAuth();
  const [myClinics, setMyClinics] = useState([]);
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [clinicDoctors, setClinicDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // New Clinic Form State
  const [newClinic, setNewClinic] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    email: ''
  });

  // Doctor Offer State
  const [offerDoctorId, setOfferDoctorId] = useState('');
  const [offerFee, setOfferFee] = useState('');

  const fetchClinics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/clinics/my_clinics');
      const clinics = res.data?.data || [];
      setMyClinics(clinics);
      if (clinics.length > 0 && !selectedClinic) {
        setSelectedClinic(clinics[0]);
      }
    } catch (err) {
      console.error('Error fetching clinics', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClinicDoctors = async (clinicId) => {
    try {
      const res = await api.get(`/doctor-clinics/clinics/${clinicId}/doctors`);
      setClinicDoctors(res.data?.data || []);
    } catch (err) {
      console.error('Error fetching clinic doctors', err);
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  useEffect(() => {
    if (selectedClinic) {
      fetchClinicDoctors(selectedClinic.id || selectedClinic.clinicId);
    }
  }, [selectedClinic]);

  const handleCreateClinic = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clinics', newClinic);
      setMessage('Clinic registered successfully! Waiting for Admin verification.');
      setNewClinic({
        name: '', description: '', address: '', city: '',
        state: '', pincode: '', phone: '', email: ''
      });
      fetchClinics();
    } catch (err) {
      alert('Registration error: ' + (err.response?.data?.massage || err.message));
    }
  };

  const handleSendOffer = async (e) => {
    e.preventDefault();
    if (!selectedClinic) return;
    const clinicId = selectedClinic.id || selectedClinic.clinicId;
    try {
      await api.post(`/doctor-clinics/clinics/${clinicId}/doctors/${offerDoctorId}`, {
        consultationFee: parseFloat(offerFee),
        physicalConsultationEnabled: true
      });
      setMessage('Recruitment offer sent to doctor successfully!');
      setOfferDoctorId('');
      setOfferFee('');
      fetchClinicDoctors(clinicId);
    } catch (err) {
      alert('Offer error: ' + (err.response?.data?.massage || err.message));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Building2 className="h-7 w-7 text-indigo-600" />
          Clinic Management Portal
        </h1>
        <p className="text-gray-500 text-sm mt-1">Manage your health centers, facility profiles, and doctor affiliations</p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-green-700 font-bold">&times;</button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Registered Clinics & New Clinic Form */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>Your Clinics</span>
              <span className="text-xs bg-indigo-50 text-indigo-600 font-semibold px-2 py-1 rounded-md">
                {myClinics.length} Listed
              </span>
            </h2>

            {loading ? (
              <p className="text-sm text-gray-500">Loading clinics...</p>
            ) : myClinics.length === 0 ? (
              <p className="text-sm text-gray-400">No clinics registered yet.</p>
            ) : (
              <div className="space-y-3">
                {myClinics.map((clinic) => {
                  const id = clinic.id || clinic.clinicId;
                  const isSelected = selectedClinic && (selectedClinic.id === id || selectedClinic.clinicId === id);
                  return (
                    <div
                      key={id}
                      onClick={() => setSelectedClinic(clinic)}
                      className={`p-4 rounded-xl border cursor-pointer transition ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-600'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-gray-900 text-sm">{clinic.name}</h4>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          clinic.approvalStatus === 'APPROVED'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {clinic.approvalStatus}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {clinic.city}, {clinic.state}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Register New Clinic Form */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Register New Clinic</h2>
            <form onSubmit={handleCreateClinic} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Clinic Name</label>
                <input
                  type="text"
                  required
                  value={newClinic.name}
                  onChange={(e) => setNewClinic({ ...newClinic, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
                  placeholder="Apex Care Center"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={newClinic.address}
                  onChange={(e) => setNewClinic({ ...newClinic, address: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
                  placeholder="12 Main Boulevard"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={newClinic.city}
                    onChange={(e) => setNewClinic({ ...newClinic, city: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="Bengaluru"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={newClinic.state}
                    onChange={(e) => setNewClinic({ ...newClinic, state: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="Karnataka"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Pincode (6-digit)</label>
                  <input
                    type="text"
                    required
                    maxLength="6"
                    value={newClinic.pincode}
                    onChange={(e) => setNewClinic({ ...newClinic, pincode: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="560001"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={newClinic.phone}
                    onChange={(e) => setNewClinic({ ...newClinic, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="9876543210"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Clinic Email</label>
                <input
                  type="email"
                  required
                  value={newClinic.email}
                  onChange={(e) => setNewClinic({ ...newClinic, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="contact@apexcare.com"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition"
              >
                Submit for Approval
              </button>
            </form>
          </div>
        </div>

        {/* Right Columns: Selected Clinic Details & Doctor Association Management */}
        <div className="lg:col-span-2 space-y-6">
          {selectedClinic ? (
            <>
              {/* Selected Clinic Details Card */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedClinic.name}</h2>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {selectedClinic.address}, {selectedClinic.city}, {selectedClinic.state} - {selectedClinic.pincode}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {selectedClinic.phone}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {selectedClinic.email}
                    </span>
                  </div>
                </div>

                {/* Offer Recruitment to Doctor */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
                  <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4 text-indigo-600" />
                    Invite Doctor to Clinic
                  </h3>
                  <form onSubmit={handleSendOffer} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <input
                        type="number"
                        required
                        placeholder="Doctor ID"
                        value={offerDoctorId}
                        onChange={(e) => setOfferDoctorId(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        required
                        placeholder="Consultation Fee (₹)"
                        value={offerFee}
                        onChange={(e) => setOfferFee(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="flex items-center justify-center gap-1.5 py-2 px-4 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition"
                    >
                      <Send className="h-3.5 w-3.5" /> Send Offer
                    </button>
                  </form>
                </div>

                {/* Active Doctors Roster */}
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-indigo-600" />
                    Associated Doctors Roster
                  </h3>
                  <div className="divide-y divide-gray-100">
                    {clinicDoctors.length === 0 ? (
                      <p className="text-xs text-gray-400 py-4 text-center">No active or pending doctor associations yet.</p>
                    ) : (
                      clinicDoctors.map((doc) => (
                        <div key={doc.associationId || doc.id} className="py-3 flex justify-between items-center text-xs">
                          <div>
                            <span className="font-semibold text-gray-800">
                              {doc.doctorName || `Doctor #${doc.doctorId}`}
                            </span>
                            <span className="text-gray-500 ml-2">Fee: ₹{doc.consultationFee}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            doc.status === 'ACCEPTED'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center text-gray-400 text-sm">
              Select or register a clinic to manage its operations.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicDashboard;
