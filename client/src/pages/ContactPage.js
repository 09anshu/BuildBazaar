import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Phone, Mail, MapPin, Send, MessageSquare, CheckCircle2, X } from 'lucide-react';

const ContactPage = () => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!userInfo) {
      // Redirect to login if not authenticated
      navigate('/login?redirect=/contact');
    }
  }, [navigate, userInfo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      console.error('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      };
      // Submit query as a new ticket
      await axios.post('/api/tickets', { subject, description }, config);
      setShowSuccessModal(true);
      setSubject('');
      setDescription('');
    } catch (error) {
      console.error('Failed to submit query. Please try again.');
      console.error('Error submitting query:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!userInfo) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="bg-background min-h-screen py-xl text-on-background font-body-md antialiased">
      <main className="max-w-6xl mx-auto px-margin-mobile md:px-margin-desktop w-full">
        
        {/* Header */}
        <div className="text-center mb-xl">
          <h1 className="font-display-lg text-display-lg mb-xs text-on-surface">Contact Us</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Have a question or need assistance? We're here to help!
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          
          {/* Get in Touch Panel */}
          <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-lg">
            <h2 className="font-headline-md text-headline-md text-on-surface border-b border-outline-variant pb-sm">Get in Touch</h2>
            
            <div className="flex flex-col gap-md">
              {/* Phone */}
              <div className="flex gap-sm items-start">
                <div className="p-sm rounded flex items-center justify-center shrink-0 bg-primary">
                  <Phone className="w-6 h-6 text-on-primary" />
                </div>
                <div>
                  <h3 className="font-label-sm text-label-sm text-on-surface uppercase mb-base">Phone</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">+91 1800-123-4567</p>
                  <p className="font-label-sm text-label-sm text-outline mt-base">Mon-Fri, 9am to 6pm IST</p>
                </div>
              </div>
              
              {/* Email */}
              <div className="flex gap-sm items-start">
                <div className="p-sm rounded flex items-center justify-center shrink-0 bg-primary">
                  <Mail className="w-6 h-6 text-on-primary" />
                </div>
                <div>
                  <h3 className="font-label-sm text-label-sm text-on-surface uppercase mb-base">Email</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">support@buildbazaar.com</p>
                  <p className="font-label-sm text-label-sm text-outline mt-base">We aim to reply within 24 hours.</p>
                </div>
              </div>
              
              {/* Location */}
              <div className="flex gap-sm items-start">
                <div className="p-sm rounded flex items-center justify-center shrink-0 bg-primary">
                  <MapPin className="w-6 h-6 text-on-primary" />
                </div>
                <div>
                  <h3 className="font-label-sm text-label-sm text-on-surface uppercase mb-base">Office Location</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">123 Industrial Area, Phase 1</p>
                  <p className="font-body-md text-body-md text-on-surface-variant">Mumbai, Maharashtra 400001, India</p>
                </div>
              </div>
            </div>
          </div>

          {/* Register Query Form */}
          <div className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-lg p-lg relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-multiply"></div>
            
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-sm mb-xs">
                <MessageSquare className="w-6 h-6 text-secondary-container" />
                <h2 className="font-headline-md text-headline-md text-on-surface">Register your Query</h2>
              </div>
              
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-lg">
                Submitting as <span className="font-bold text-on-surface">{userInfo.name}</span> ({userInfo.email})
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-md flex-grow">
                
                {/* Subject Field */}
                <div className="flex flex-col gap-base">
                  <label htmlFor="subject" className="font-label-sm text-label-sm text-on-surface uppercase">Subject</label>
                  <input
                    type="text"
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Briefly describe your query"
                    className="bg-surface-container-lowest border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
                    required
                  />
                </div>
                
                {/* Message Field */}
                <div className="flex flex-col gap-base flex-grow">
                  <label htmlFor="description" className="font-label-sm text-label-sm text-on-surface uppercase">Message</label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide detailed information about your inquiry..."
                    className="bg-surface-container-lowest border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none resize-none flex-grow min-h-[160px]"
                    required
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-auto bg-[#0F172A] text-white font-headline-md text-headline-md text-base py-sm px-lg rounded flex items-center justify-center gap-xs hover:bg-[#1E293B] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-5 h-5" /> Submit Query
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

        </div>
      </main>

      {/* Centered Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm relative overflow-hidden transform transition-all p-8 flex flex-col items-center text-center">
            
            <button 
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Query Submitted!</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-8 px-2">
              Your query has been successfully registered. Our team will get back to you shortly.
            </p>
            
            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full bg-[#0f172a] hover:bg-[#1e293b] text-white font-medium py-3 px-4 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-[#0f172a] focus:ring-offset-2"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactPage;
