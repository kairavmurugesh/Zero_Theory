
"use client";

import { useState } from "react";

type ScanResult = {
  patient: string;
  patientId: string;
  finding: string;
  confidence: string;
  urgency: number;
  priority: string;
  summary: string;
  token: string;
};

export default function Home() {
  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!file) {
      alert("Please upload a chest X-ray first.");
      return;
    }

    // Temporary demonstration data.
    // This will be replaced by the connected AI backend.
    setResult({
      patient: patientName,
      patientId,
      finding: "Possible Pneumothorax",
      confidence: "94.2%",
      urgency: 92,
      priority: "CRITICAL",
      summary:
        "AI screening has flagged a possible abnormality requiring prompt radiologist review.",
      token: `T-${Math.floor(100 + Math.random() * 900)}`,
    });
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-900">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-xl font-bold text-white">
            T
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">triax</h1>
            <p className="text-xs text-slate-500">
              Radiology Intelligence Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-medium text-teal-800">
            Receptionist Portal
          </span>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 font-semibold">
            R
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-teal-700">
            HOSPITAL OPERATIONS / RECEPTION
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            Patient Registration & Screening
          </h2>
          <p className="mt-2 text-slate-500">
            Register patients, upload chest X-rays and manage appointment tokens.
          </p>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Today's registrations</p>
            <p className="mt-2 text-3xl font-bold">24</p>
            <p className="mt-1 text-xs text-slate-400">Demo dashboard data</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Awaiting review</p>
            <p className="mt-2 text-3xl font-bold">08</p>
            <p className="mt-1 text-xs text-slate-400">Demo dashboard data</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Critical alerts</p>
            <p className="mt-2 text-3xl font-bold text-red-600">02</p>
            <p className="mt-1 text-xs text-slate-400">Demo dashboard data</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-xl font-bold">Register a patient</h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter patient details and upload the chest X-ray.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Patient full name
                </label>
                <input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Patient ID
                  </label>
                  <input
                    required
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="e.g. PT-1024"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Age
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Patient age"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-600"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Chest X-ray image
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-teal-600 hover:bg-teal-50">
                  <span className="text-3xl">↑</span>
                  <span className="mt-2 font-semibold">
                    {file ? file.name : "Upload chest X-ray"}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    PNG or JPEG files
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-teal-700 px-5 py-4 font-semibold text-white transition hover:bg-teal-800"
              >
                Submit & Run AI Screening →
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-xl font-bold">Screening results</h3>
              <p className="mt-1 text-sm text-slate-500">
                AI decision-support output and token allocation.
              </p>
            </div>

            {!result ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl bg-slate-50 p-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-3xl">
                  ✚
                </div>
                <h4 className="font-semibold">No patient screened yet</h4>
                <p className="mt-2 max-w-xs text-sm text-slate-500">
                  Complete the registration form and submit an X-ray to view
                  the screening results here.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-red-800">
                      {result.priority} PRIORITY
                    </span>
                    <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                      {result.urgency}/100
                    </span>
                  </div>
                  <h4 className="mt-3 text-lg font-bold text-red-900">
                    {result.finding}
                  </h4>
                  <p className="mt-2 text-sm text-red-800">
                    {result.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Model confidence</p>
                    <p className="mt-1 text-xl font-bold">
                      {result.confidence}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Patient ID</p>
                    <p className="mt-1 text-xl font-bold">
                      {result.patientId}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-teal-200 bg-teal-50 p-5">
                  <p className="text-sm font-medium text-teal-800">
                    Appointment token
                  </p>
                  <p className="mt-2 text-4xl font-bold text-teal-900">
                    {result.token}
                  </p>
                  <p className="mt-2 text-xs text-teal-700">
                    Demonstration token — hospital allocation rules will be
                    connected through the backend.
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 text-sm">
                  <p><strong>Patient:</strong> {result.patient}</p>
                  <p className="mt-1"><strong>Patient ID:</strong> {result.patientId}</p>
                  <p className="mt-1"><strong>Age:</strong> {age}</p>
                  <p className="mt-1"><strong>Gender:</strong> {gender}</p>
                </div>

                <button
                  onClick={() => {
                    setResult(null);
                    setPatientName("");
                    setPatientId("");
                    setAge("");
                    setGender("Male");
                    setFile(null);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 font-medium transition hover:bg-slate-50"
                >
                  Register next patient
                </button>
              </div>
            )}
          </section>
        </div>

        <footer className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
          <strong>Clinical safety notice:</strong> Triax provides AI-assisted
          decision-support prioritisation only. Screening outputs are not a
          diagnosis and must be reviewed by a qualified radiologist.
          Demonstration results are simulated and must not be used for
          clinical decisions.
        </footer>
      </div>
    </main>
  );
}
