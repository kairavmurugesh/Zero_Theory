
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Scan = {
  id: number;
  patient: string;
  patientId: string;
  finding: string;
  urgency: number;
  confidence: number;
  priority: "Critical" | "High" | "Routine";
  status: string;
};

type ScanImages = {
  original: string;
  heatmap: string;
};

type ViewMode = "original" | "heatmap" | "overlay";

const initialScans: Scan[] = [
  {
    id: 1,
    patient: "Patient A",
    patientId: "TRX-1001",
    finding: "Possible pneumothorax",
    urgency: 96,
    confidence: 94,
    priority: "Critical",
    status: "Pending review",
  },
  {
    id: 2,
    patient: "Patient B",
    patientId: "TRX-1002",
    finding: "Possible lung opacity",
    urgency: 78,
    confidence: 89,
    priority: "High",
    status: "Pending review",
  },
  {
    id: 3,
    patient: "Patient C",
    patientId: "TRX-1003",
    finding: "No critical finding flagged",
    urgency: 24,
    confidence: 91,
    priority: "Routine",
    status: "Pending review",
  },
  {
    id: 4,
    patient: "Patient D",
    patientId: "TRX-1004",
    finding: "Possible consolidation",
    urgency: 67,
    confidence: 86,
    priority: "High",
    status: "Pending review",
  },
];

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function getImageUrl(path?: string): string {
  if (!path) return "";

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_BASE}/${path.replace(/^\/+/, "")}`;
}

export default function RadiologistDashboard() {
  const router = useRouter();

  const [scans, setScans] = useState<Scan[]>(initialScans);
  const [selectedId, setSelectedId] = useState(1);
  const [note, setNote] = useState("");

  // Image viewer states
  const [viewMode, setViewMode] = useState<ViewMode>("overlay");
  const [opacity, setOpacity] = useState(50);

  // Image loading states
  const [scanImages, setScanImages] = useState<ScanImages>({
    original: "",
    heatmap: "",
  });

  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState("");

  const selectedScan = scans.find(
    (scan) => scan.id === selectedId
  );

  const pendingCount = scans.filter(
    (scan) => scan.status === "Pending review"
  ).length;

  const criticalCount = scans.filter(
    (scan) =>
      scan.priority === "Critical" &&
      scan.status === "Pending review"
  ).length;

  // Load original X-ray and generated heatmap
  useEffect(() => {
    if (!selectedScan) return;

    let cancelled = false;

    async function loadScanImages() {
      setImageLoading(true);
      setImageError("");

      setScanImages({
        original: "",
        heatmap: "",
      });

      try {
        const response = await fetch(
          `${API_BASE}/api/scans/${selectedScan!.id}`
        );

        if (!response.ok) {
          throw new Error("Unable to load scan details.");
        }

        const data = await response.json();

        // Backend response fields expected:
        // image_path
        // heatmap_path

        const originalUrl = getImageUrl(data.image_path);
        const heatmapUrl = getImageUrl(data.heatmap_path);

        if (!cancelled) {
          setScanImages({
            original: originalUrl,
            heatmap: heatmapUrl,
          });

          if (!originalUrl || !heatmapUrl) {
            setImageError(
              "Original X-ray or generated AI heatmap is unavailable."
            );
          }
        }
      } catch (error) {
        if (!cancelled) {
          setImageError(
            error instanceof Error
              ? error.message
              : "Unable to connect to the backend."
          );
        }
      } finally {
        if (!cancelled) {
          setImageLoading(false);
        }
      }
    }

    loadScanImages();

    return () => {
      cancelled = true;
    };
  }, [selectedScan?.id]);

  function updateStatus(status: string) {
    setScans((previous) =>
      previous.map((scan) =>
        scan.id === selectedId
          ? { ...scan, status }
          : scan
      )
    );

    setNote("");
  }

  function logout() {
    sessionStorage.removeItem("triax_role");
    router.push("/");
  }

  function priorityStyle(priority: string) {
    if (priority === "Critical") {
      return "bg-red-50 text-red-700 border-red-200";
    }

    if (priority === "High") {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }

    return "bg-neutral-100 text-neutral-600 border-neutral-200";
  }

  // Reusable image viewer panel
  function ImagePanel({
    title,
    src,
    alt,
  }: {
    title: string;
    src: string;
    alt: string;
  }) {
    return (
      <div className="min-w-0">
        <p className="text-xs text-neutral-300 mb-2">
          {title}
        </p>

        <div className="w-full aspect-[4/5] bg-black rounded-lg overflow-hidden flex items-center justify-center">
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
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

            <p className="text-xs text-neutral-500">
              Radiologist workspace
            </p>
          </div>

        </div>

        <button
          onClick={logout}
          className="secondary-btn"
        >
          Sign out
        </button>

      </header>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-9">

        {/* PAGE TITLE */}
        <div className="mb-8">

          <p className="text-[#F97316] text-xs font-bold tracking-widest">
            RADIOLOGY
          </p>

          <h2 className="text-3xl font-semibold mt-2">
            Scan review dashboard
          </h2>

          <p className="text-sm text-neutral-500 mt-2">
            Review the prioritised chest X-ray queue and record your decisions.
          </p>

        </div>

        {/* SUMMARY CARDS */}
        <div className="grid sm:grid-cols-3 gap-4 mb-7">

          <div className="bg-white border border-neutral-200 rounded-2xl p-5">
            <p className="text-sm text-neutral-500">
              Total scans
            </p>

            <h3 className="text-3xl font-semibold mt-2">
              {scans.length}
            </h3>
          </div>

          <div className="bg-white border border-neutral-200 rounded-2xl p-5">
            <p className="text-sm text-neutral-500">
              Pending review
            </p>

            <h3 className="text-3xl font-semibold mt-2">
              {pendingCount}
            </h3>
          </div>

          <div className="bg-white border border-neutral-200 rounded-2xl p-5">
            <p className="text-sm text-neutral-500">
              Critical pending
            </p>

            <h3 className="text-3xl font-semibold text-red-600 mt-2">
              {criticalCount}
            </h3>
          </div>

        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* PRIORITY QUEUE */}
          <section className="lg:col-span-2 bg-white border border-neutral-200 rounded-2xl p-6">

            <h3 className="text-lg font-semibold">
              Priority queue
            </h3>

            <p className="text-sm text-neutral-500 mt-1 mb-5">
              Select a scan to review.
            </p>

            <div className="space-y-3">

              {scans
                .slice()
                .sort((a, b) => b.urgency - a.urgency)
                .map((scan) => (

                  <button
                    key={scan.id}
                    onClick={() => {
                      setSelectedId(scan.id);
                      setNote("");
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      selectedId === scan.id
                        ? "border-[#F97316] bg-orange-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >

                    <div className="flex justify-between items-center gap-2">

                      <span className="font-semibold text-sm">
                        {scan.patient}
                      </span>

                      <span
                        className={`text-xs px-2 py-1 rounded-full border ${priorityStyle(
                          scan.priority
                        )}`}
                      >
                        {scan.priority}
                      </span>

                    </div>

                    <p className="text-xs text-neutral-500 mt-2">
                      {scan.patientId}
                    </p>

                    <p className="text-sm mt-3">
                      {scan.finding}
                    </p>

                    <div className="flex justify-between mt-3 text-xs">

                      <span className="text-neutral-500">
                        Urgency score
                      </span>

                      <span className="font-semibold">
                        {scan.urgency}/100
                      </span>

                    </div>

                    <div className="h-1.5 bg-neutral-100 rounded-full mt-2 overflow-hidden">

                      <div
                        className="h-full bg-[#F97316] rounded-full"
                        style={{ width: `${scan.urgency}%` }}
                      />

                    </div>

                    <p className="text-xs text-neutral-500 mt-3">
                      {scan.status}
                    </p>

                  </button>

                ))}

            </div>

          </section>

          {/* SCAN REVIEW */}
          <section className="lg:col-span-3 bg-white border border-neutral-200 rounded-2xl p-6 lg:p-8">

            {selectedScan ? (
              <>

                {/* SCAN DETAILS */}
                <div className="flex flex-wrap justify-between gap-3">

                  <div>

                    <p className="text-xs font-bold text-[#F97316] tracking-widest">
                      SCAN DETAILS
                    </p>

                    <h3 className="text-xl font-semibold mt-2">
                      {selectedScan.patient}
                    </h3>

                    <p className="text-sm text-neutral-500 mt-1">
                      {selectedScan.patientId}
                    </p>

                  </div>

                  <span
                    className={`h-fit text-xs px-3 py-2 rounded-full border ${priorityStyle(
                      selectedScan.priority
                    )}`}
                  >
                    {selectedScan.priority} priority
                  </span>

                </div>

                {/* X-RAY AND AI HEATMAP VIEWER */}
                <div className="mt-7 bg-[#111111] rounded-xl p-5 text-white">

                  <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>
                      <h4 className="font-semibold">
                        Diagnostic image viewer
                      </h4>

                      <p className="text-xs text-neutral-400 mt-1">
                        Original X-ray and AI-generated Grad-CAM++ heatmap
                      </p>
                    </div>

                    {/* VIEW MODE BUTTONS */}
                    <div className="flex flex-wrap gap-2">

                      {(
                        ["original", "heatmap", "overlay"] as ViewMode[]
                      ).map((mode) => (

                        <button
                          key={mode}
                          onClick={() => setViewMode(mode)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize ${
                            viewMode === mode
                              ? "bg-[#F97316] text-white"
                              : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                          }`}
                        >
                          {mode}
                        </button>

                      ))}

                    </div>

                  </div>

                  {/* LOADING */}
                  {imageLoading && (
                    <div className="h-64 flex items-center justify-center text-neutral-400">
                      Loading X-ray and AI heatmap...
                    </div>
                  )}

                  {/* ERROR */}
                  {!imageLoading && imageError && (
                    <div className="h-64 flex flex-col items-center justify-center text-center">

                      <p className="text-sm text-neutral-300">
                        {imageError}
                      </p>

                      <p className="text-xs text-neutral-500 mt-2">
                        Check the backend connection and image paths.
                      </p>

                    </div>
                  )}

                  {/* IMAGE VIEWER */}
                  {!imageLoading &&
                    !imageError &&
                    scanImages.original &&
                    scanImages.heatmap && (
                      <>

                        {/* ORIGINAL AND HEATMAP SIDE BY SIDE */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                          {(viewMode === "original" ||
                            viewMode === "overlay") && (
                            <ImagePanel
                              title="Original X-ray"
                              src={scanImages.original}
                              alt="Original chest X-ray"
                            />
                          )}

                          {(viewMode === "heatmap" ||
                            viewMode === "overlay") && (
                            <ImagePanel
                              title="AI Grad-CAM++ Heatmap"
                              src={scanImages.heatmap}
                              alt="AI-generated Grad-CAM++ heatmap"
                            />
                          )}

                        </div>

                        {/* OVERLAY VIEW */}
                        {viewMode === "overlay" && (

                          <div className="mt-6">

                            <p className="text-xs text-neutral-300 mb-3">
                              Combined X-ray and heatmap
                            </p>

                            <div className="w-full max-w-md mx-auto aspect-[4/5] bg-black rounded-lg overflow-hidden relative">

                              {/* ORIGINAL IMAGE */}
                              <img
                                src={scanImages.original}
                                alt="Original X-ray background"
                                className="absolute inset-0 w-full h-full object-contain"
                              />

                              {/* TRANSPARENT HEATMAP */}
                              <img
                                src={scanImages.heatmap}
                                alt="AI heatmap overlay"
                                className="absolute inset-0 w-full h-full object-contain"
                                style={{
                                  opacity: opacity / 100,
                                }}
                              />

                            </div>

                            {/* OPACITY SLIDER */}
                            <div className="mt-4 max-w-md mx-auto">

                              <div className="flex justify-between text-xs text-neutral-300 mb-2">

                                <span>
                                  Heatmap opacity
                                </span>

                                <span>
                                  {opacity}%
                                </span>

                              </div>

                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={opacity}
                                onChange={(e) =>
                                  setOpacity(Number(e.target.value))
                                }
                                className="w-full accent-[#F97316]"
                              />

                            </div>

                          </div>

                        )}

                        <p className="text-[11px] text-neutral-400 mt-5">
                          AI heatmap is a visualisation aid. Final interpretation remains with the radiologist.
                        </p>

                      </>
                    )}

                </div>

                {/* AI METRICS */}
                <div className="grid sm:grid-cols-2 gap-4 mt-6">

                  <div className="bg-neutral-50 rounded-xl p-4">

                    <p className="text-xs text-neutral-500">
                      AI urgency score
                    </p>

                    <p className="text-2xl font-semibold mt-2">
                      {selectedScan.urgency}/100
                    </p>

                  </div>

                  <div className="bg-neutral-50 rounded-xl p-4">

                    <p className="text-xs text-neutral-500">
                      Model confidence
                    </p>

                    <p className="text-2xl font-semibold mt-2">
                      {selectedScan.confidence}%
                    </p>

                  </div>

                </div>

                {/* AI FINDING */}
                <div className="mt-5 border border-neutral-200 rounded-xl p-5">

                  <p className="text-xs text-neutral-500 font-semibold">
                    AI-ASSISTED FINDING
                  </p>

                  <p className="font-semibold mt-2">
                    {selectedScan.finding}
                  </p>

                  <p className="text-xs text-neutral-500 mt-2">
                    This is an AI-generated prioritisation aid, not a diagnosis.
                  </p>

                </div>

                {/* RADIOLOGIST NOTES */}
                <div className="mt-6">

                  <label className="field-label">
                    Radiologist notes
                  </label>

                  <textarea
                    className="field min-h-24 resize-y"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enter your review notes..."
                  />

                </div>

                {/* REVIEW ACTIONS */}
                <div className="flex flex-wrap gap-3 mt-5">

                  <button
                    onClick={() => updateStatus("Reviewed")}
                    disabled={selectedScan.status === "Reviewed"}
                    className="primary-btn disabled:opacity-50"
                  >
                    Mark reviewed
                  </button>

                  <button
                    onClick={() => updateStatus("False positive")}
                    disabled={selectedScan.status === "False positive"}
                    className="secondary-btn disabled:opacity-50"
                  >
                    Mark false positive
                  </button>

                  <button
                    onClick={() => updateStatus("Pending review")}
                    className="secondary-btn"
                  >
                    Keep in review
                  </button>

                </div>

              </>
            ) : (

              <p className="text-neutral-500">
                Select a scan from the queue.
              </p>

            )}

          </section>

        </div>

        <p className="text-xs text-neutral-400 mt-6">
          Demonstration data only. AI findings are not diagnoses. A radiologist must make the final clinical decision.
        </p>

      </div>

    </main>
  );
}
