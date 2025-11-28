import React from 'react';

const About: React.FC = () => {
  return (
    <div className="pt-24 pb-20 min-h-screen">
       <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in-up">
             <h1 className="text-5xl font-bold mb-6 text-gray-900">About <span className="text-blue-600">JuZu's Academy</span></h1>
             <p className="text-xl text-gray-600 leading-relaxed">
               We are dedicated to democratizing education by providing high-quality resources to students everywhere, completely free of charge.
             </p>
          </div>

          <div className="grid gap-12">
             <div className="flex flex-col md:flex-row gap-8 items-center animate-fade-in-up delay-100">
                <div className="w-full md:w-1/2 rounded-2xl overflow-hidden shadow-lg h-64 bg-gray-200">
                   <img src="https://picsum.photos/800/600?random=10" alt="Our Mission" className="w-full h-full object-cover" />
                </div>
                <div className="w-full md:w-1/2">
                   <h2 className="text-2xl font-bold mb-4 text-gray-800">Our Mission</h2>
                   <p className="text-gray-600 leading-relaxed">
                      To bridge the gap between classroom learning and self-study. We believe every student deserves access to premium educational content regardless of their background. Our platform combines technology with pedagogy to make learning engaging and effective.
                   </p>
                </div>
             </div>

             <div className="flex flex-col md:flex-row-reverse gap-8 items-center animate-fade-in-up delay-200">
                <div className="w-full md:w-1/2 rounded-2xl overflow-hidden shadow-lg h-64 bg-gray-200">
                   <img src="https://picsum.photos/800/600?random=11" alt="Our Vision" className="w-full h-full object-cover" />
                </div>
                <div className="w-full md:w-1/2">
                   <h2 className="text-2xl font-bold mb-4 text-gray-800">Our Vision</h2>
                   <p className="text-gray-600 leading-relaxed">
                      To become the leading digital learning companion for students across the nation. We aim to constantly innovate our teaching methods and expand our library to cover every possible topic a student might need.
                   </p>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

export default About;
