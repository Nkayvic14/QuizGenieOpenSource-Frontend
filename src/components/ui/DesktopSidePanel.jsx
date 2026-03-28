import React from "react";
import Logo from "../../assets/logo.svg?react";
import Teacher from "../../assets/teacher.png";
import Educator from "../../assets/educators2.svg?react";
import Time from "../../assets/time.svg?react";

const DesktopSidePanel = () => {
  return (
    <div className="hidden md:flex flex-col items-center justify-center w-full h-full bg-linear-to-br from-blue-600 to-blue-700 p-12">
      <div className="max-w-md text-center">
        <div className="mb-8 relative mx-auto w-64 h-64">
          <div className="absolute inset-0 bg-white/10 rounded-2xl overflow-hidden">
            <div className="absolute left-8 top-8 w-48 h-48 bg-white/20 rounded-lg flex items-center justify-center">
              <img
                src={Teacher}
                alt="Teacher Illustration"
                className="w-full h-full object-cover text-white/40"
              />
            </div>
          </div>
        </div>
        <h3 className="font-bold text-2xl text-white mb-4">
          Transform Your Learning
        </h3>
        <p className="text-base text-blue-100 leading-relaxed mb-6">
          Join thousands of educators creating engaging quizzes from lecture
          notes with AI.
        </p>
        <div className="flex justify-center items-center gap-6">
          <div className="flex text-white text-base justify-center items-center gap-2">
            <Educator className="w-5 h-5" /> <span>10,000+ Educators</span>
          </div>
          <div className="flex text-white text-base justify-center items-center gap-2">
            <Time className="w-5 h-5" /> <span>Save 80% Time</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesktopSidePanel;
