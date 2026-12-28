import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { extractApiError } from "../../utils/format";

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await adminLogin({ email: values.email, password: values.password });
      navigate("/admin", { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, "Administrator sign-in failed."));
    }
  };

  return (
    <div className="min-h-screen bg-beige-50 px-4 py-16">
      <div className="mx-auto max-w-md">
        <div className="surface-card p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-terracotta">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-widest">
              Administrator Portal
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-charcoal">
            Kitchen Management Sign In
          </h1>
          <p className="mt-1 text-sm text-slateink">
            Restricted to authorized Hearth &amp; Spice administrators.
          </p>

          {serverError && (
            <div className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-charcoal">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                {...register("email", { required: "Email is required." })}
                className="input-field mt-1"
                placeholder="admin@hearthandspice.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-charcoal">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                {...register("password", { required: "Password is required." })}
                className="input-field mt-1"
                placeholder="Enter administrator password"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-dark w-full py-2.5">
              {isSubmitting ? "Verifying..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="mt-6 border-t border-beige-200 pt-4 text-center">
            <Link to="/" className="text-xs font-medium text-slateink hover:text-charcoal">
              &larr; Return to Customer Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
