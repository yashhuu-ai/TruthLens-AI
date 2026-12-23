export function TruthLensLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle outer scanner corner brackets */}
      <path d="M7 13V8.5C7 7.67157 7.67157 7 8.5 7H13" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M27 7H31.5C32.3284 7 33 7.67157 33 8.5V13" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M33 27V31.5C33 32.3284 32.3284 33 31.5 33H27" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13 33H8.5C7.67157 33 7 32.3284 7 31.5V27" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Geometric Eye Contour */}
      <path
        d="M5.5 20C8.8 14.3 14 11.2 20 11.2C26 11.2 31.2 14.3 34.5 20C31.2 25.7 26 28.8 20 28.8C14 28.8 8.8 25.7 5.5 20Z"
        stroke="#E2E8F0"
        strokeWidth="1.75"
        strokeLinejoin="round"
        fill="rgba(37, 99, 235, 0.14)"
      />

      {/* Precision Lens Iris */}
      <circle cx="20" cy="20" r="6" stroke="#3B82F6" strokeWidth="1.8" fill="rgba(14, 165, 233, 0.18)" />

      {/* Verification Crosshair & Check Aperture */}
      <path d="M17.2 20.1L19.1 22L23.1 17.8" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Subtle scan line ticks */}
      <line x1="20" y1="9" x2="20" y2="11.5" stroke="#60A5FA" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="20" y1="28.5" x2="20" y2="31" stroke="#60A5FA" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
