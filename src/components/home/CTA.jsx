import Button from "../ui/Button";
import AddPerson from "../../assets/addPerson.svg?react";
import Login from "../../assets/login.svg?react";
import { Link } from "react-router-dom";
const CTA = () => {
  const { VariantButton } = Button;
  return (
    <section className="bg-linear-to-r from-blue-600 to-blue-700 py-12 md:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">
          Ready to Transform Your Teaching?
        </h2>
        <p className=" text-base md:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
          Join thousands of educators who are already saving time and improving
          student engagement with QuizGenie.
        </p>
        <div className="flex flex-row sm:flex-row gap-4 justify-center">
          <Link to="/login">
            <VariantButton
              variant="outline"
              className="flex items-center gap-2 justify-center mx-auto sm:mx-0"
            >
              <AddPerson className="" />
              <span>Sign Up Free</span>
            </VariantButton>
          </Link>
          <Link to="/signup">
            <VariantButton
              variant="ghost"
              className="flex items-center gap-2 justify-center mx-auto sm:mx-0"
            >
              <Login className="" />
              <span>Login</span>
            </VariantButton>
          </Link>
        </div>
      </div>
    </section>
  );
};
export default CTA;
