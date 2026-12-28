import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { extractApiError } from "../utils/format";

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/menu";

  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const passwordValue = watch("password");

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, "Unable to create account."));
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="surface-card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Create Account
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-charcoal">
          Join Hearth &amp; Spice
        </h1>
        <p className="mt-1 text-sm text-slateink">
          Save delivery addresses, place orders online, and follow kitchen preparation live.
        </p>

        {serverError && (
          <div className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-charcoal">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              {...register("name", {
                required: "Full name is required.",
                minLength: { value: 2, message: "Name must be at least 2 characters." },
              })}
              className="input-field mt-1"
              placeholder="Aarav Mehta"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-charcoal">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              {...register("email", {
                required: "Email address is required.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              })}
              className="input-field mt-1"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-charcoal">
              Phone Number
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              {...register("phone", {
                required: "Phone number is required.",
                pattern: {
                  value: /^[0-9+\-\s()]{7,20}$/,
                  message: "Enter a valid phone number (7-20 characters).",
                },
              })}
              className="input-field mt-1"
              placeholder="+1 512 555 0142"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-charcoal">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              {...register("password", {
                required: "Password is required.",
                minLength: { value: 8, message: "Password must be at least 8 characters." },
                validate: (val) =>
                  (/[A-Za-z]/.test(val) && /\d/.test(val)) ||
                  "Password must include at least one letter and one number.",
              })}
              className="input-field mt-1"
              placeholder="Minimum 8 characters"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-charcoal">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword", {
                required: "Please confirm your password.",
                validate: (val) => val === passwordValue || "Passwords do not match.",
              })}
              className="input-field mt-1"
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-700">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 border-t border-beige-200 pt-4 text-center text-sm text-slateink">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: redirectTo }}
            className="font-semibold text-terracotta hover:text-terracotta-hover"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
