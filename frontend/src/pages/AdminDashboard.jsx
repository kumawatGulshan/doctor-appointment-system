import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Building2, CheckCircle2, XCircle, Stethoscope, Clock, ShieldCheck } from 'lucide-react';

const AdminDashboard = () => {
  const [pendingClinics, setPendingClinics] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [newSpecName, setNewSpecName] = useState('');
  const [newSpecDesc, setNewSpecDesc] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [clinicsRes, specsRes] = await Promise.all([
        api.get('/clinics/pending'),
        api.get('/specialization')
      ]);
      setPendingClinics(clinicsRes.data?.data || []);
      setSpecializations(specsRes.data || []);
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproval = async (clinicId, status) => {
    try {
      await api.patch(`/clinics/${clinicId}/approval?status=${status}`);
      setMessage(`Clinic successfully ${status.toLowerCase()}!`);
      setPendingClinics((prev) => prev.filter((c) => c.clinicId !== clinicId && c.id !== clinicId));
    } catch (err) {
      alert('Action failed: ' + (err.response?.data?.massage || err.message));
    }
  };

  const handleAddSpecialization = async (e) => {
    e.preventDefault();
    try {
      await api.post('/specialization', {
        specializationName: newSpecName,
        description: newSpecDesc
      });
      setNewSpecName('');
      setNewSpecDesc('');
      setMessage('Specialization added successfully!');
      const res = await api.get('/specialization');
      setSpecializations(res.data || []);
    } catch (err) {
      alert('Error adding specialization: ' + (err.response?.data?.massage || err.message));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-blue-600" />
          Admin Governance Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">Review pending clinic approvals and manage platform clinical taxonomy</p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-green-700 font-bold">&times;</button>
        </div>
      )}

      {/* Pending Clinics Review Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Pending Clinic Verifications</h2>
              <p className="text-xs text-gray-500">Clinics submitted by owners awaiting approval</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full">
            {pendingClinics.length} Pending
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="p-8 text-center text-gray-500 text-sm">Loading clinics...</div>
          ) : pendingClinics.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm flex flex-col items-center gap-2">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
              All clinic requests have been reviewed!
            </div>
          ) : (
            pendingClinics.map((clinic) => {
              const id = clinic.clinicId || clinic.id;
              return (
                <div key={id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50/50 transition">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-gray-900">{clinic.name}</h3>
                    <p className="text-sm text-gray-600">{clinic.address}, {clinic.city}, {clinic.state} - {clinic.pincode}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
                      <span>Phone: {clinic.phone}</span>
                      <span>•</span>
                      <span>Email: {clinic.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApproval(id, 'APPROVED')}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleApproval(id, 'REJECTED')}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100 transition"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Specialization Management */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Stethoscope className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900">Add Specialization</h2>
          </div>
          <form onSubmit={handleAddSpecialization} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                required
                value={newSpecName}
                onChange={(e) => setNewSpecName(e.target.value)}
                placeholder="e.g. Cardiology"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
              <textarea
                rows="3"
                value={newSpecDesc}
                onChange={(e) => setNewSpecDesc(e.target.value)}
                placeholder="Specialty details..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Save Specialization
            </button>
          </form>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Registered Medical Specializations</h2>
          </div>
          <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
            {specializations.map((spec) => (
              <div key={spec.specializationId || spec.id} className="p-4 hover:bg-gray-50">
                <h4 className="font-semibold text-gray-800 text-sm">{spec.specializationName}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{spec.description || 'No description provided.'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
