import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Video, Building2, Calendar, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';

const Home = () => {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100">
              <Activity className="h-3.5 w-3.5" /> Next-Gen Health Platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">
              Compassionate Care, <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Connected Seamlessly.
              </span>
            </h1>
            <p className="text-gray-600 text-base leading-relaxed">
              Book in-clinic appointments or connect directly via HD encrypted telehealth video calls. Integrated with digital prescriptions, electronic medical records, and verified clinic networks.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition flex items-center gap-2 shadow-sm text-sm"
              >
                Get Started Today <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition text-sm"
              >
                Learn More
              </Link>
            </div>
          </div>

          <div className="bg-gradient-to-tr from-blue-100 to-indigo-50 p-8 rounded-3xl border border-blue-50 relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-xs space-y-2">
                <Video className="h-6 w-6 text-indigo-600" />
                <h3 className="font-bold text-gray-900 text-sm">Online Video Visits</h3>
                <p className="text-xs text-gray-500">8x8 JaaS high-definition telehealth consultations.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-xs space-y-2">
                <Building2 className="h-6 w-6 text-blue-600" />
                <h3 className="font-bold text-gray-900 text-sm">Clinic Network</h3>
                <p className="text-xs text-gray-500">Verified physical multi-specialty healthcare centers.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-xs space-y-2">
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
                <h3 className="font-bold text-gray-900 text-sm">Stripe Payments</h3>
                <p className="text-xs text-gray-500">Automated slot holds and instant refunds on cancellation.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-xs space-y-2">
                <HeartHandshake className="h-6 w-6 text-rose-600" />
                <h3 className="font-bold text-gray-900 text-sm">Verified Doctors</h3>
                <p className="text-xs text-gray-500">Credentialed specialists across every healthcare field.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
