import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Video, PhoneOff, Mic, MicOff, Camera, CameraOff, AlertCircle } from 'lucide-react';

const VideoCall = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [meetingData, setMeetingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const joinMeeting = async () => {
      try {
        setLoading(true);
        // Call backend API to join and obtain 8x8 JaaS meeting URL and JWT token
        const res = await api.post(`/video-consultations/${appointmentId}/join`);
        setMeetingData(res.data?.data);
      } catch (err) {
        setError(err.response?.data?.massage || 'Unable to join video consultation room.');
      } finally {
        setLoading(false);
      }
    };

    if (appointmentId) {
      joinMeeting();
    }
  }, [appointmentId]);

  const handleEndCall = async () => {
    try {
      await api.post(`/video-consultations/${appointmentId}/end`);
    } catch (err) {
      console.warn('Error ending call on server:', err);
    }
    navigate(-1);
  };

  return (
    <div className="h-[90vh] bg-gray-950 text-white flex flex-col">
      {/* Top Bar */}
      <div className="px-6 py-4 bg-gray-900 border-b border-gray-800 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Video className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Telehealth Consultation Room</h2>
            <p className="text-xs text-gray-400">Appointment #{appointmentId}</p>
          </div>
        </div>
        <button
          onClick={handleEndCall}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition"
        >
          <PhoneOff className="h-4 w-4" /> End Call
        </button>
      </div>

      {/* Main Video View / JaaS IFrame */}
      <div className="flex-1 relative flex items-center justify-center p-4">
        {loading ? (
          <div className="text-center space-y-2">
            <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto"></div>
            <p className="text-xs text-gray-400">Connecting to secure encrypted meeting room...</p>
          </div>
        ) : error ? (
          <div className="bg-red-950 border border-red-800 p-6 rounded-2xl max-w-md text-center space-y-3">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 bg-gray-800 text-white text-xs rounded-lg hover:bg-gray-700"
            >
              Go Back
            </button>
          </div>
        ) : meetingData?.meetingUrl ? (
          <iframe
            src={`${meetingData.meetingUrl}?jwt=${meetingData.token}`}
            allow="camera; microphone; fullscreen; display-capture"
            className="w-full h-full rounded-xl border border-gray-800 shadow-2xl"
            title="Video Consultation"
          />
        ) : (
          <div className="text-center text-xs text-gray-400">
            Meeting room initialized. Room ID: {meetingData?.meetingRoomId}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoCall;
