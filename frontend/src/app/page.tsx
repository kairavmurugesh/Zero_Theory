
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState("receptionist");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    sessionStorage.setItem("triax_role", role);

    if (role === "receptionist") {
      router.push("/receptionist");
    } else {
      router.push("/radiologist");
    }
  }

  return (
    <main className="min-h-screen bg-white flex flex-col lg:flex-row">

      {/* BRANDING PANEL */}
      <section className="hidden lg:flex lg:w-1/2 bg-[#0A0A0A] text-white p-14 flex-col justify-between relative overflow-hidden">

        <div className="absolute -right-40 -bottom-40 w-[550px] h-[550px] rounded-full border border-white/10" />
        <div className="absolute -right-20 -bottom-20 w-[400px] h-[400px] rounded-full border border-white/10" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 bg-[#F97316] rounded-xl flex items-center justify-center text-2xl font-bold">
            T
          </div>
          <span className="text-3xl font-bold">
            triax<span className="text-[#F97316]">.</span>
          </span>
        </div>

        <div className="relative z-10 max-w-xl">
          <p className="text-[#F97316] text-xs font-bold tracking-[0.3em] mb-6">
            RADIOLOGY INTELLIGENCE PLATFORM
          </p>

          <h1 className="text-5xl xl:text-6xl font-semibold leading-tight">
            Every scan.
            <br />
            The right priority.
            <br />
            <span className="text-[#F97316]">Faster decisions.</span>
          </h1>

          <p className="text-neutral-400 text-base leading-7 mt-7 max-w-md">
            An intelligent radiology workflow designed to help healthcare
            teams identify critical findings and prioritise scans efficiently.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-12">
            <div className="border border-white/10 rounded-2xl p-5">
              <div className="text-[#F97316] text-2xl font-semibold">AI</div>
              <p className="text-neutral-400 text-sm mt-2">
                Assisted scan prioritisation
              </p>
            </div>

            <div className="border border-white/10 rounded-2xl p-5">
              <div className="text-[#F97316] text-2xl font-semibold">24/7</div>
              <p className="text-neutral-400 text-sm mt-2">
                Workflow visibility
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-neutral-500 text-xs">
          © 2026 Triax. All rights reserved.
        </p>
      </section>

      {/* LOGIN PANEL */}
      <section className="flex-1 min-h-screen flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16">

        <div className="w-full max-w-md">

          {/* MOBILE LOGO */}
          <div className="flex items-center gap-3 mb-14 lg:hidden">
            <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center text-xl font-bold">
              T
            </div>
            <span className="text-3xl font-bold text-black">
              triax<span className="text-[#F97316]">.</span>
            </span>
          </div>

          <div className="mb-10">
            <div className="w-12 h-1 bg-[#F97316] rounded-full mb-7" />

            <p className="text-[#F97316] text-xs font-bold tracking-[0.22em] mb-3">
              WELCOME TO TRIAX
            </p>

            <h2 className="text-4xl font-semibold text-[#0A0A0A]">
              Sign in to your
              <br />
              workspace.
            </h2>

            <p className="text-neutral-500 text-sm mt-4">
              Enter your credentials to continue.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            {/* ROLE SELECTION */}
            <div>
              <label className="block text-sm font-semibold mb-3">
                Select your workspace
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("receptionist")}
                  className={`p-4 rounded-xl border text-left transition ${
                    role === "receptionist"
                      ? "border-[#F97316] bg-orange-50"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="text-xl text-[#F97316] mb-3">▤</div>
                  <p className="text-sm font-semibold text-black">Receptionist</p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Patient registration
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("radiologist")}
                  className={`p-4 rounded-xl border text-left transition ${
                    role === "radiologist"
                      ? "border-[#F97316] bg-orange-50"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <div className="text-xl text-[#F97316] mb-3">✚</div>
                  <p className="text-sm font-semibold text-black">Radiologist</p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Scan review
                  </p>
                </button>
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Email address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hospital.com"
                className="w-full h-13 px-4 rounded-xl border border-neutral-200 text-black text-sm outline-none focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-13 px-4 pr-20 rounded-xl border border-neutral-200 text-black text-sm outline-none focus:border-[#F97316] focus:ring-4 focus:ring-orange-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-500"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              className="w-full h-13 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-xl font-semibold text-sm transition"
            >
              Sign in to Triax →
            </button>

          </form>

          <div className="mt-10 pt-6 border-t border-neutral-100 text-center">
            <p className="text-xs text-neutral-400">
              Secure workspace for authorised personnel
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}
