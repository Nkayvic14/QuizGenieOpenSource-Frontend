import Card from "../ui/Card";
import Header from "../ui/Header";
import DesktopSidePanel from "../ui/DesktopSidePanel";
import LoginForm from "./LoginForm";

const { FormCard } = Card;

const LoginPage = () => {
  return (
    <div className="min-h-screen bg-blue-50">
      <Header showAuthButtons={true} />
      <main className="flex items-center justify-center p-5 md:p-12 min-h-[calc(100vh-80px)]">
        <div className="md:hidden w-full max-w-md">
          <FormCard>
            <LoginForm />
          </FormCard>
        </div>
        <div className="hidden md:block w-full max-w-6xl">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="grid md:grid-cols-2 h-187.5">
              <div className="flex items-center justify-center p-12">
                <LoginForm />
              </div>
              <DesktopSidePanel />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
