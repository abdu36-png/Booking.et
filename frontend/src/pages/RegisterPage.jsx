import { useNavigate } from "react-router-dom";
import LanguageSwitcher from "../components/LanguageSwitcher";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../hooks/useAuth";

function RegisterPage() {
  const navigate = useNavigate();
  const { register, user } = useAuth();

  const handleRegister = async (formData) => {
    await register(formData);
    navigate("/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="space-y-6">
        <div className="flex justify-end">
          <LanguageSwitcher />
        </div>
        <AuthForm
          isAuthenticated={Boolean(user)}
          mode="register"
          onSubmit={handleRegister}
        />
      </div>
    </main>
  );
}

export default RegisterPage;
