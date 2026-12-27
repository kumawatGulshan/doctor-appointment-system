import React from 'react';
import { Award, Shield, Users, Clock } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-bold text-gray-900">About MedPulse Healthcare</h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-sm">
          Bridging the gap between patients, healthcare professionals, and medical clinics through state-of-the-art telecommunications and clinical records management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-3">
          <Award className="h-6 w-6 text-blue-600" />
          <h3 className="font-bold text-gray-900">Our Clinical Mission</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            We empower doctors to manage flexible availability across multiple verified clinics while enabling patients to access rapid virtual care and physical consultations on demand.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-3">
          <Shield className="h-6 w-6 text-indigo-600" />
          <h3 className="font-bold text-gray-900">Security & Compliance</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            All consultations, diagnosis records, and digital prescriptions are encrypted and guarded by granular Spring Security role-based access controls and Stripe-backed escrow payments.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
