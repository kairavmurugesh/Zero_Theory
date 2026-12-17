
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Patient = {
  id: number;
  name: string;
  patientId: string;
  age: string;
  gender: string;
  fileName: string;
  token: string;
};

export default function ReceptionistDashboard() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [file, setFile] = useState<File | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [message, setMessage] = useState("");

  function registerPatient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name || !patientId || !age || !file) {
      setMessage("Please complete all fields and upload an X-ray.");
      return;
    }

    const newPatient: Patient = {
      id: Date.now(),
      name,
      patientId,
      age,
      gender,
      fileName: file.name,
      token: `T-${String(patients.length + 1).padStart(3, "0")}`,
    };

    setPatients((previous) => [newPatient, ...previous]);

    setName("");
    setPatientId("");
    setAge("");
    setGender("Male");
    setFile(null);
    setMessage(`Patient registered successfully. Token: ${newPatient.token}`);

    const input = document.getElementById("xray-file") as HTMLInputElement;
    if (input) input.value = "";
  }

  function logout() {
    sessionStorage.removeItem("triax_role");
    router.push("/");
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5] text-[#0A0A0A]">

      {/* HEADER */}
      <header className="bg-white border-b border-neutral-200 px-6 lg:px-10 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-xl">
            T
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              triax<span className="text-[#F97316]">.</span>
            </h1>
            <p className="text-xs text-neutral-500">Receptionist workspace</p>
          </div>
        </div>

        <button onClick={logout} className="secondary-btn">
          Sign out
        </button>
      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-9">

        {/* PAGE TITLE */}
        <div className="mb-8">
          <p className="text-[#F97316] text-xs font-bold tracking-widest">
            RECEPTION
          </p>

          <h2 className="text-3xl font-semibold mt-2">
            Patient registration
          </h2>

          <p className="text-neutral-500 text-sm mt-2">
            Register patients and upload chest X-rays for radiology review.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* REGISTRATION FORM */}
          <section className="lg:col-span-2 bg-white border border-neutral-200 rounded-2xl p-6 lg:p-8">

            <h3 className="text-lg font-semibold">New patient</h3>

            <p className="text-sm text-neutral-500 mt-1 mb-7">
              Enter patient details and attach the chest X-ray image.
            </p>

            <form onSubmit={registerPatient} className="space-y-5">

              <div className="grid sm:grid-cols-2 gap-5">

                <div>
                  <label className="field-label">Patient name</label>
                  <input
                    className="field"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Patient ID</label>
                  <input
                    className="field"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="Enter patient ID"
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Age</label>
                  <input
                    className="field"
                    type="number"
                    min="0"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Enter age"
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Gender</label>
                  <select
                    className="field"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>

              </div>

              {/* X-RAY UPLOAD */}
              <div>
                <label className="field-label">Chest X-ray image</label>

                <label className="block border-2 border-dashed border-neutral-300 hover:border-[#F97316] rounded-xl p-8 text-center cursor-pointer transition">
                  <div className="text-3xl text-[#F97316] mb-3">↑</div>

                  <p className="text-sm font-semibold">
                    {file ? file.name : "Click to upload X-ray"}
                  </p>

                  <p className="text-xs text-neutral-500 mt-2">
                    PNG or JPEG image
                  </p>

                  <input
                    id="xray-file"
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={(e) =>
                      setFile(e.target.files?.[0] || null)
                    }
                    required
                  />
                </label>
              </div>

              {message && (
                <div className="bg-orange-50 text-[#C2410C] rounded-xl p-3 text-sm">
                  {message}
                </div>
              )}

              <button type="submit" className="primary-btn w-full sm:w-auto">
                Register patient →
              </button>

            </form>
          </section>

          {/* WORKFLOW SUMMARY */}
          <section className="bg-white border border-neutral-200 rounded-2xl p-6 h-fit">

            <p className="text-sm text-neutral-500">
              Registered in this session
            </p>

            <h3 className="text-4xl font-semibold mt-3">
              {patients.length}
            </h3>

            <div className="h-px bg-neutral-100 my-6" />

            <p className="text-sm font-semibold">
              Registration workflow
            </p>

            <div className="space-y-5 mt-5">

              {[
                "Enter patient details",
                "Upload chest X-ray",
                "Assign registration token",
              ].map((step, index) => (
                <div key={step} className="flex gap-3 items-center">
                  <span className="w-7 h-7 rounded-full bg-orange-100 text-[#F97316] flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="text-sm">{step}</span>
                </div>
              ))}

            </div>
          </section>

        </div>

        {/* RECENT REGISTRATIONS */}
        <section className="bg-white border border-neutral-200 rounded-2xl p-6 mt-7">

          <h3 className="text-lg font-semibold mb-5">
            Recent registrations
          </h3>

          {patients.length === 0 ? (
            <p className="text-sm text-neutral-500 py-8 text-center">
              No patients registered in this session yet.
            </p>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b text-neutral-500">
                    <th className="py-3 pr-4">Token</th>
                    <th className="py-3 pr-4">Patient</th>
                    <th className="py-3 pr-4">Patient ID</th>
                    <th className="py-3 pr-4">Age</th>
                    <th className="py-3">X-ray file</th>
                  </tr>
                </thead>

                <tbody>
                  {patients.map((patient) => (
                    <tr key={patient.id} className="border-b border-neutral-100">
                      <td className="py-4 pr-4 font-semibold text-[#F97316]">
                        {patient.token}
                      </td>
                      <td className="py-4 pr-4">{patient.name}</td>
                      <td className="py-4 pr-4">{patient.patientId}</td>
                      <td className="py-4 pr-4">{patient.age}</td>
                      <td className="py-4">{patient.fileName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          )}

        </section>

        <p className="text-xs text-neutral-400 mt-6">
          Demo interface. Patient records and uploaded images are not yet saved to the backend.
        </p>

      </div>
    </main>
  );
}
