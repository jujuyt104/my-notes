import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact: React.FC = () => {
  return (
    <div className="pt-24 pb-20 min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="text-center mb-16 animate-fade-in-up">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Get in Touch</h1>
            <p className="text-gray-600">Have questions? We'd love to hear from you.</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="space-y-8 animate-fade-in-up delay-100">
               <div className="bg-blue-50 p-8 rounded-2xl">
                  <h2 className="text-2xl font-bold text-blue-900 mb-6">Contact Information</h2>
                  <div className="space-y-6">
                     <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 flex-shrink-0">
                           <MapPin size={20} />
                        </div>
                        <div>
                           <h3 className="font-semibold text-gray-900">Our Location</h3>
                           <p className="text-gray-600">60 feet, Mirpur, Dhaka.</p>
                        </div>
                     </div>

                     <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 flex-shrink-0">
                           <Phone size={20} />
                        </div>
                        <div>
                           <h3 className="font-semibold text-gray-900">WhatsApp Number</h3>
                           <p className="text-gray-600">01795-180615</p>
                           <p className="text-gray-500 text-sm">Mon - Fri, 9am - 6pm</p>
                        </div>
                     </div>

                     <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 flex-shrink-0">
                           <Mail size={20} />
                        </div>
                        <div>
                           <h3 className="font-semibold text-gray-900">Email Address</h3>
                           <p className="text-gray-600">iamjahidul.info@gmail.com</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Form */}
            <div className="animate-fade-in-up delay-200">
               <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                        <input type="text" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="John" />
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                        <input type="text" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="Doe" />
                     </div>
                  </div>
                  
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                     <input type="email" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="john@example.com" />
                  </div>

                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                     <textarea rows={5} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="How can we help you?"></textarea>
                  </div>

                  <button className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition transform active:scale-95 flex items-center justify-center gap-2">
                     Send Message <Send size={18} />
                  </button>
               </form>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Contact;