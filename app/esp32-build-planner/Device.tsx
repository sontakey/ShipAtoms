// Illustrations identify the reviewed variants. They are not mechanical drawings.
export default function Device({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 144 110"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern
          id={"dots" + index}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".65" fill="currentColor" stroke="none" />
        </pattern>
      </defs>
      <path d="M9 94h123M24 99h72" opacity=".35" strokeDasharray="2 4" />
      {index === 0 ? (
        <g>
          <path
            d="M56 68l-5 14-17 6v3h76l9-4v-3l-19-4-5-12M34 88h75l10-4m-10 4v3M62 68v12l-5 4h32l8-3"
            fill="var(--panel)"
          />
          <path
            d="M25 27l12-6h82q5 0 5 5v33q0 5-4 7l-10 5M112 28l10-5"
            fill="var(--panel)"
          />
          <rect
            x="20"
            y="26"
            rx="5"
            width="94"
            height="46"
            fill="var(--panel)"
          />
          <rect x="25" y="31" rx="2" width="84" height="36" />
          <path d="M31 38h17m-17 4h9m-9 19h17m-17-4h11M95 37h8" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={56 + (i % 3) * 16}
              y={37 + Math.floor(i / 3) * 13}
              width="12"
              height="10"
              rx="2"
              fill={i === 0 || i === 4 ? "currentColor" : "none"}
              opacity={i === 0 ? 1 : 0.6}
            />
          ))}
          <path d="M118 39v14m3-15v14" opacity=".6" />
        </g>
      ) : index === 1 ? (
        <g>
          <path d="M17 22l10-5h97l5 4v52l-9 6M119 23l8-4M37 80l-6 10h80l5-3-5-8M31 90v2h80l5-3" />
          <rect
            x="15"
            y="22"
            width="106"
            height="58"
            rx="3"
            fill="var(--panel)"
          />
          <rect x="20" y="27" width="96" height="48" rx="1" />
          <circle cx="39" cy="43" r="7" />
          <path d="M39 31v2m-10 10h-3m5-9 2 2m14 0 2-2m-19 17 2-2M61 34h31m-31 5h22m-22 6h15M25 60h85M28 65h12m5 0h11m5 0h12m6 0h12m5 0h12" />
          <path
            d="M36 55a5 5 0 0 1 1-10 8 8 0 0 1 15 2 4 4 0 0 1 0 8z"
            fill="var(--panel)"
          />
          <path d="M61 54l12-4 10 3 11-4 11 1 5-3" />
        </g>
      ) : index === 2 ? (
        <g>
          <path d="M34 20l15-7h64v68l-15 8M98 20l15-7M103 26v53m5-55v53" />
          <rect
            x="31"
            y="20"
            width="67"
            height="69"
            rx="2"
            fill="var(--panel)"
          />
          <rect
            x="34"
            y="23"
            width="61"
            height="63"
            fill="url(#dots2)"
            opacity=".5"
          />
          <path
            d="M41 48l4-3v17m6-17h9v8h-9v9h9m11-17h9v17h-9zM86 48l4-3v17"
            strokeWidth="3"
            strokeDasharray="1.5 2"
          />
          <path d="M65 50v1m0 7v1" strokeWidth="2.8" />
        </g>
      ) : (
        <g>
          <rect
            x="8"
            y="26"
            width="128"
            height="58"
            rx="4"
            fill="var(--panel)"
          />
          <path d="M8 80v5l4 4h120l4-4v-5M20 34h24l6 5h26l5-5h16M26 75h31l5-5h23l5 5h16" />
          {[14, 130].map((x) => (
            <g key={x}>
              <circle cx={x} cy="32" r="2" />
              <circle cx={x} cy="78" r="2" />
            </g>
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g
              key={i}
              transform={
                "translate(" + (14 + i * 18 + Math.floor(i / 2) * 4) + " 41)"
              }
            >
              <rect width="18" height="26" rx="2" />
              <rect x="2" y="3" width="14" height="20" fill="url(#dots3)" />
            </g>
          ))}
          <path d="M51 51v1m0 5v1m40-7v1m0 5v1" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
