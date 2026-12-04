interface BikeImageProps {
  /** CSS colour the outline is drawn in. */
  tint: string;
  label: string;
}

/** One bike outline for every Bike, tinted with the Bike's colour. */
export function BikeImage({ tint, label }: BikeImageProps) {
  return (
    <svg
      viewBox="0 0 200 120"
      role="img"
      aria-label={label}
      fill="none"
      stroke={tint}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* wheels */}
      <circle cx="45" cy="80" r="32" />
      <circle cx="155" cy="80" r="32" />
      <circle cx="45" cy="80" r="3" fill={tint} />
      <circle cx="155" cy="80" r="3" fill={tint} />
      {/* frame: chainstay, seat tube, top tube, down tube, seatstay */}
      <path d="M45 80 L95 80 L75 35 L140 35 L95 80" />
      <path d="M45 80 L75 35" />
      {/* fork and front wheel */}
      <path d="M140 35 L155 80" />
      {/* handlebar */}
      <path d="M136 22 L140 35 M130 22 L146 22" />
      {/* saddle */}
      <path d="M71 26 L75 35 M62 26 L82 26" />
      {/* crank */}
      <circle cx="95" cy="80" r="6" />
    </svg>
  );
}
