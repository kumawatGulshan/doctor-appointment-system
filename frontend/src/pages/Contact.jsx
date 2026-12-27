import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Contact Us</h1>
        <p className="text-gray-500 text-sm">Have questions about our clinical network or onboarding your practice?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6">
          <h3 className="font-bold text-gray-900 text-base">Support Channels</h3>
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 text-gray-600">
              <Mail className="h-4 w-4 text-blue-600" />
              <span>support@medpulse-health.com</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Phone className="h-4 w-4 text-blue-600" />
              <span>+91 (800) 123-4567</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span>Healthcare Technology Park, Bengaluru, India</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto" />
              <h4 className="font-bold text-gray-900 text-sm">Message Received</h4>
              <p className="text-xs text-gray-500">Our medical support team will reach back out within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Your Name</label>
                <input required type="text" className="w-full px-3 py-2 border rounded-lg text-xs" placeholder="John Doe" />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Email Address</label>
                <input required type="email" className="w-full px-3 py-2 border rounded-lg text-xs" placeholder="john@example.com" />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Inquiry / Message</label>
                <textarea required rows="3" className="w-full px-3 py-2 border rounded-lg text-xs" placeholder="How can we help?"></textarea>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;
