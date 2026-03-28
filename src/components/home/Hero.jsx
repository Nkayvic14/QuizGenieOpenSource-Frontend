import Button from "../ui/Button";
import Bulb from "../../assets/bulb.svg?react";
import Hat from "../../assets/hat.svg?react";
import Educators from "../../assets/educators.svg?react";
import Play from "../../assets/play.svg?react";
import Rocket from "../../assets/rocket.svg?react";
import HeroImage from "../../assets/hero.png";
import { Link } from "react-router-dom";

const Hero = () => {
  const { VariantButton } = Button;
  return (
    <section className="bg-linear-to-br from-blue-50 to-indigo-100 py-12 md:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              Transform Your{" "}
              <span className="text-blue-600">Lecture Notes</span> into Engaging
              Quizzes
            </h1>

            <p className=" text-base md:text-xl text-gray-600 leading-relaxed">
              Generate quizzes instantly from your lecture notes with AI-powered
              automation. Save time, enhance learning, and track student
              progress effortlessly.
            </p>

            <div className="flex flex-row sm:flex-row gap-4">
              <Link to="/login">
                <VariantButton className="justify-center flex items-center gap-2">
                  <Rocket className="w-5 h-5" />
                  <span>Login</span>
                </VariantButton>
              </Link>
              <Link to="/signup">
                <VariantButton
                  variant="secondary"
                  className="justify-center flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  <span>Sign Up</span>
                </VariantButton>
              </Link>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                  <svg
                    className="w-3 h-3 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <Educators />
                <span>Join 10,000+ educators</span>
              </div>
            </div>
          </div>

          {/* Right Image/Illustration */}
          <div className="relative w-72 h-72 md:w-auto md:h-auto mx-auto">
            <div className="relative  bg-white rounded-2xl shadow-xl aspect-square">
              <div className="relative z-0 justify-center w-full h-full">
                <div className="text-center">
                  <img
                    src={HeroImage}
                    alt="Hero"
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Floating badges */}
            <div className="absolute -top-4 -right-4 bg-cyan-400 rounded-full w-15 h-15 md:w-20 md:h-20 flex items-center justify-center shadow-lg">
              <Bulb className=" w-5 h-5 md:w-10 md:h-10 text-white" />
            </div>
            <div className="absolute -bottom-4 -left-4 bg-green-500 rounded-full w-15 h-15 md:w-20 md:h-20 flex items-center justify-center shadow-lg">
              <Hat className="w-5 h-5 md:w-10 md:h-10 text-white" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default Hero;
