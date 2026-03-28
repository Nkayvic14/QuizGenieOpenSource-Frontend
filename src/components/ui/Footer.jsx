import Logo from "../../assets/logo.svg?react";
const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 w-8 h-8 rounded-lg flex items-center justify-center">
              <Logo className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold">QuizGenie</span>
          </div>

          <nav className="flex gap-6 text-sm text-gray-400">
            <a href="#dashboard" className="hover:text-white">
              Dashboard
            </a>
            <a href="#profile" className="hover:text-white">
              Profile
            </a>
          </nav>
        </div>

        <div className="border-t border-gray-800 mt-6 pt-6 text-center text-sm text-gray-400">
          © 2025 QuizGenie. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
export default Footer;
