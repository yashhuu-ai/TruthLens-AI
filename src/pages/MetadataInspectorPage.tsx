import { useRef, useState } from "react";
import { UploadCloud, FileSearch, AlertTriangle, ExternalLink, Info } from "lucide-react";
import type { ExifData } from "../types";
import { extractExifMetadata } from "../lib/exifExtractor";
import { fileToDataUrl } from "../lib/cvAnalysis";

export function MetadataInspectorPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [claimedDate, setClaimedDate] = useState("");
  const [claimedLocation, setClaimedLocation] = useState("");
  const [exif, setExif] = useState<ExifData | null>(null);
  const [loading, setLoading] = useState(false);

  const inspectFile = async (selected: File | null, dateVal = claimedDate, locVal = claimedLocation) => {
    if (!selected) return;
    setLoading(true);
    try {
      const dataUrl = await fileToDataUrl(selected);
      setFile(selected);
      setPreview(dataUrl);
      const result = await extractExifMetadata(selected, dateVal, locVal);
      setExif(result);
    } finally {
      setLoading(false);
    }
  };

  const recheckFlags = async () => {
    if (!file) return;
    const result = await extractExifMetadata(file, claimedDate, claimedLocation);
    setExif(result);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">EXIF Metadata Inspector</h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Extract embedded camera make, model, capture timestamps, editing software, and GPS coordinates directly inside your browser. Missing metadata is never treated as proof of misinformation.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-5 glass-panel rounded-xl p-5 space-y-4">
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              inspectFile(e.dataTransfer.files?.[0] || null);
            }}
            className="border-2 border-dashed border-blue-500/25 hover:border-blue-400/50 rounded-xl p-6 text-center cursor-pointer transition-colors space-y-2"
          >
            {preview ? (
              <img src={preview} alt={file?.name || "Uploaded"} className="max-h-56 mx-auto rounded-lg object-contain" />
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-blue-400 mx-auto" />
                <p className="text-sm font-medium text-white">Drop an image file to inspect EXIF</p>
                <p className="text-xs text-slate-400">JPG, JPEG, PNG, or WEBP (processed locally in browser)</p>
              </>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => inspectFile(e.target.files?.[0] || null)}
          />

          <div className="space-y-3 pt-2 border-t border-blue-500/10">
            <p className="text-xs font-medium text-slate-300">Optional Cross-Check Against Claim</p>
            <div className="space-y-1.5">
              <label htmlFor="exif-claim-date" className="text-xs text-slate-400">
                Claimed Incident Date
              </label>
              <input
                id="exif-claim-date"
                type="date"
                value={claimedDate}
                onChange={(e) => setClaimedDate(e.target.value)}
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="exif-claim-loc" className="text-xs text-slate-400">
                Claimed City / Location
              </label>
              <input
                id="exif-claim-loc"
                type="text"
                value={claimedLocation}
                onChange={(e) => setClaimedLocation(e.target.value)}
                placeholder="e.g., New Delhi, India"
                className="w-full rounded-lg bg-slate-950/75 border border-blue-500/20 px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
            </div>
            {file && (
              <button
                type="button"
                onClick={recheckFlags}
                className="w-full py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
              >
                Re-check Discrepancies
              </button>
            )}
          </div>
        </div>

        <div className="xl:col-span-7 glass-panel rounded-xl p-6 space-y-5">
          {!exif && !loading && (
            <div className="py-12 text-center space-y-2 text-slate-400">
              <FileSearch className="w-8 h-8 mx-auto opacity-60" />
              <p className="text-sm">Upload an image on the left to read its embedded EXIF metadata.</p>
            </div>
          )}

          {loading && <p className="text-sm text-slate-300 py-8 text-center">Reading EXIF & TIFF headers…</p>}

          {exif && !loading && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-blue-500/15">
                <div>
                  <h2 className="text-base font-semibold text-white">Extracted Metadata Report</h2>
                  <p className="text-xs text-slate-400 font-mono">{file?.name}</p>
                </div>
                <span className={`text-xs font-medium ${exif.available ? "text-emerald-400" : "text-amber-400"}`}>
                  {exif.available ? `${exif.rawCount} metadata tags found` : "No EXIF records found"}
                </span>
              </div>

              {!exif.available ? (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                  <p className="text-sm font-medium text-amber-200 inline-flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                    <span>{exif.message}</span>
                  </p>
                  <p className="text-xs text-slate-300 pl-6 leading-relaxed">
                    Social media platforms, messaging apps, and screenshots routinely remove camera metadata to protect user privacy. Missing metadata alone does not indicate manipulation or falsehood.
                  </p>
                </div>
              ) : (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
                  <div>
                    <dt className="text-slate-400">Camera Manufacturer</dt>
                    <dd className="text-white text-sm mt-0.5 font-medium">{exif.make || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Camera Model</dt>
                    <dd className="text-white text-sm mt-0.5 font-medium">{exif.model || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Original Capture Date</dt>
                    <dd className="text-white text-sm mt-0.5 font-mono tabular-nums">{exif.dateTimeOriginal || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Modification Date</dt>
                    <dd className="text-white text-sm mt-0.5 font-mono tabular-nums">{exif.modifyDate || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Software / Editor</dt>
                    <dd className="text-white text-sm mt-0.5">{exif.software || "Not recorded"}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Recorded Dimensions</dt>
                    <dd className="text-white text-sm mt-0.5 font-mono tabular-nums">
                      {exif.width && exif.height ? `${exif.width} × ${exif.height} px` : "Not recorded"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Exposure / Aperture / ISO</dt>
                    <dd className="text-white text-sm mt-0.5 font-mono tabular-nums">
                      {[exif.exposureTime, exif.fNumber, exif.iso ? `ISO ${exif.iso}` : undefined, exif.focalLength]
                        .filter(Boolean)
                        .join(" · ") || "Not recorded"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">GPS Coordinates</dt>
                    <dd className="text-white text-sm mt-0.5 font-mono tabular-nums">
                      {exif.gps ? (
                        <span className="inline-flex flex-wrap items-center gap-2">
                          {exif.gps.latitude.toFixed(6)}, {exif.gps.longitude.toFixed(6)}
                          <a
                            href={`https://www.google.com/maps?q=${exif.gps.latitude},${exif.gps.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 font-sans"
                          >
                            Map <ExternalLink className="w-3 h-3" />
                          </a>
                        </span>
                      ) : (
                        "Not embedded in file"
                      )}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="pt-4 border-t border-blue-500/15 space-y-2">
                <h3 className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-400" />
                  Integrity Observations & Consistency Checks
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {exif.flags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
