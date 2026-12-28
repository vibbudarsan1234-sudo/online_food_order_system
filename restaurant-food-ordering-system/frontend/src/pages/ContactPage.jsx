import { useState } from "react";
import { useForm } from "react-hook-form";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = () => {
    setSubmitted(true);
    reset();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="border-b border-beige-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Contact &amp; Hours
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
          Get in Touch With Our Kitchen
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slateink">
          Questions about allergens, group catering orders, or private dining? Reach us by phone,
          email, or the inquiry form below.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="surface-card p-6">
            <h2 className="font-serif text-xl font-semibold text-charcoal">Restaurant Details</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <dt className="font-semibold text-charcoal">Location</dt>
                  <dd className="text-slateink">
                    742 South Congress Ave
                    <br />
                    Austin, TX 78704
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <dt className="font-semibold text-charcoal">Opening Hours</dt>
                  <dd className="text-slateink">
                    Monday – Thursday: 11:00 AM – 10:00 PM
                    <br />
                    Friday – Sunday: 11:00 AM – 11:00 PM
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <dt className="font-semibold text-charcoal">Phone</dt>
                  <dd className="text-slateink">+1 (512) 555-0190</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <dt className="font-semibold text-charcoal">Email</dt>
                  <dd className="text-slateink">hello@hearthandspice.com</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="surface-card p-6 sm:p-8">
            <h2 className="font-serif text-xl font-semibold text-charcoal">Send an Inquiry</h2>
            {submitted ? (
              <div className="mt-6 rounded-md border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Message Received
                </div>
                <p className="mt-1">
                  Thank you for contacting Hearth &amp; Spice Kitchen. For urgent active-order
                  questions, please call +1 (512) 555-0190.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-secondary mt-4"
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal">Full Name</label>
                    <input
                      type="text"
                      {...register("name", { required: "Name is required" })}
                      className="input-field mt-1"
                      placeholder="Your name"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal">Email</label>
                    <input
                      type="email"
                      {...register("email", { required: "Email is required" })}
                      className="input-field mt-1"
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal">Subject</label>
                  <input
                    type="text"
                    {...register("subject", { required: "Subject is required" })}
                    className="input-field mt-1"
                    placeholder="Catering inquiry, dietary question, feedback..."
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-700">{errors.subject.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal">Message</label>
                  <textarea
                    rows={4}
                    {...register("message", {
                      required: "Please enter your message",
                      minLength: { value: 10, message: "Please provide at least 10 characters" },
                    })}
                    className="input-field mt-1"
                    placeholder="Tell us how our kitchen team can help..."
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-700">{errors.message.message}</p>
                  )}
                </div>
                <button type="submit" className="btn-primary">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
