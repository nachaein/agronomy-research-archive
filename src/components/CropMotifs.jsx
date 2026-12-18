// Custom botanical SVG motifs for Soybean (콩), Corn (옥수수), and Wheat (밀)

export function SoybeanIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Curved soybean pod */}
      <path
        d="M36.5 9.5C32 9 25.5 11.8 19.5 17.8C13.5 23.8 10.5 30.5 11 35.8C11.3 38.2 13.5 39.2 16 38.5C21.8 36.8 28.4 33 33.4 27.2C38.4 21.4 40.3 14.5 39.3 11.2C38.9 10 37.8 9.6 36.5 9.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stem & small calyx */}
      <path
        d="M37.5 10.5C39.2 8.8 41.2 7.5 43 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Three plump soybean seeds inside pod */}
      <circle cx="31.5" cy="17.5" r="3.4" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="24.5" cy="24.5" r="3.8" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="31.5" r="3.3" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.8" />
      {/* Subtle leaf accent */}
      <path
        d="M11 22C7.5 19.5 6.5 14.5 9.5 11.5C13 11.5 16 14 16 18.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CornIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Corn cob body */}
      <path
        d="M24 7C29.5 7 32.5 13 32 23.5C31.7 30 29 36 24 38C19 36 16.3 30 16 23.5C15.5 13 18.5 7 24 7Z"
        fill="#d9a74a"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Kernel lattice lines */}
      <path
        d="M20.5 11.5V33.5M24 8.5V36.5M27.5 11.5V33.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M17.2 15.5H30.8M16.4 20.5H31.6M16.8 25.5H31.2M18.4 30.5H29.6"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Sweeping left & right husk leaves */}
      <path
        d="M24 41C16.5 40 10.5 34.5 9 24.5C13.8 26 17.8 30.2 21.5 36.5"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 41C31.5 40 37.5 34.5 39 24.5C34.2 26 30.2 30.2 26.5 36.5"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stem */}
      <path
        d="M24 39V43"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function WheatIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Central stalk */}
      <path
        d="M12 41C17 35 23 26 34 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Delicate awns (까끄라기) */}
      <path
        d="M34 11L39 6M30 13L33 6.5M35 16L41.5 13.5M26 17L28 10.5M31 21L38 19.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      {/* Alternating wheat grains along the ear */}
      <ellipse
        cx="31.5"
        cy="14.5"
        rx="2.3"
        ry="4.2"
        transform="rotate(35 31.5 14.5)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="25.8"
        cy="17.8"
        rx="2.3"
        ry="4.4"
        transform="rotate(-12 25.8 17.8)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="29.5"
        cy="21.8"
        rx="2.3"
        ry="4.4"
        transform="rotate(75 29.5 21.8)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="21.5"
        cy="23.5"
        rx="2.3"
        ry="4.4"
        transform="rotate(-12 21.5 23.5)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="25.2"
        cy="27.5"
        rx="2.3"
        ry="4.4"
        transform="rotate(75 25.2 27.5)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="17.5"
        cy="29.2"
        rx="2.2"
        ry="4.2"
        transform="rotate(-10 17.5 29.2)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <ellipse
        cx="21.2"
        cy="33"
        rx="2.2"
        ry="4.2"
        transform="rotate(75 21.2 33)"
        fill="#d9a74a"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  )
}

// Brand crest combining Wheat, Corn, and Soybean in one clean emblem
export function CropTriadEmblem({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Center Corn Cob */}
      <path
        d="M20 7C23.5 7 25 11.2 24.7 18.5C24.5 23 22.8 27 20 28.5C17.2 27 15.5 23 15.3 18.5C15 11.2 16.5 7 20 7Z"
        fill="#f2d28b"
        fillOpacity="0.9"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M20 8.5V27M16.4 14.5H23.6M16.2 19.5H23.8M17.2 24H22.8"
        stroke="#1b4332"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Left Wheat Stalk curving gracefully */}
      <path
        d="M15 33C11.5 27.5 9.2 20.5 8.5 11.5"
        stroke="#f2d28b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx="9.2" cy="14.5" rx="1.6" ry="3" transform="rotate(-18 9.2 14.5)" fill="#f2d28b" />
      <ellipse cx="10.2" cy="20.2" rx="1.6" ry="3" transform="rotate(-12 10.2 20.2)" fill="#f2d28b" />
      <ellipse cx="12" cy="25.5" rx="1.5" ry="2.8" transform="rotate(-5 12 25.5)" fill="#f2d28b" />
      {/* Right Soybean Pod curving gracefully */}
      <path
        d="M25 33C29.5 29.8 32.5 23.5 31.8 14.5C29.2 15.8 26.8 20.5 25.4 27.5"
        fill="#95d5b2"
        fillOpacity="0.88"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="29.7" cy="19.5" r="1.4" fill="#1b4332" fillOpacity="0.65" />
      <circle cx="28.7" cy="24.2" r="1.5" fill="#1b4332" fillOpacity="0.65" />
      <circle cx="27.2" cy="28.6" r="1.3" fill="#1b4332" fillOpacity="0.65" />
      {/* Base stem */}
      <path
        d="M15 33C18.2 31.5 21.8 31.5 25 33M20 29V34.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Fine-line botanical herbarium backdrop illustration for hero banners
export function BotanicalHeroBackdrop({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft organic botanical aura circles */}
      <circle cx="295" cy="95" r="82" fill="#f2f7f4" />
      <circle cx="245" cy="128" r="56" fill="#fdf9ef" fillOpacity="0.9" />

      {/* 1. Tall Swaying Wheat Ear (Left) */}
      <g stroke="#a8761c" strokeOpacity="0.55" strokeWidth="1.5">
        <path d="M136 184C144 142 156 96 176 34" strokeLinecap="round" />
        {/* Awns */}
        <path d="M176 34L185 12M169 44L174 20M181 50L196 34M162 62L165 36M175 68L192 54" strokeWidth="1.1" strokeLinecap="round" />
        {/* Wheat kernels */}
        <ellipse cx="171" cy="48" rx="4" ry="8.5" transform="rotate(24 171 48)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="161" cy="60" rx="4" ry="9" transform="rotate(-14 161 60)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="170" cy="70" rx="4" ry="9" transform="rotate(56 170 70)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="155" cy="78" rx="4" ry="9" transform="rotate(-14 155 78)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="164" cy="88" rx="4" ry="9" transform="rotate(56 164 88)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="149" cy="97" rx="3.8" ry="8.5" transform="rotate(-12 149 97)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="158" cy="107" rx="3.8" ry="8.5" transform="rotate(56 158 107)" fill="#ebd6a4" fillOpacity="0.48" />
        <ellipse cx="144" cy="116" rx="3.5" ry="8" transform="rotate(-10 144 116)" fill="#ebd6a4" fillOpacity="0.48" />
      </g>

      {/* 2. Upright Corn Cob with Husk Leaves (Center) */}
      <g>
        {/* Corn cob */}
        <path
          d="M236 38C252 38 260 56 258.5 92C257.5 114 250 132 236 138C222 132 214.5 114 213.5 92C212 56 220 38 236 38Z"
          fill="#f7ecd2"
          stroke="#a8761c"
          strokeOpacity="0.65"
          strokeWidth="1.6"
        />
        {/* Kernel grid */}
        <path
          d="M225 48V128M236 41V135M247 48V128M216 62H256M214 78H258M214.5 94H257.5M217.5 110H254.5M223 124H249"
          stroke="#c6922d"
          strokeOpacity="0.4"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Corn silk at top */}
        <path
          d="M232 38C229 28 223 22 216 19M236 38C236 27 239 19 245 14M240 38C245 29 252 25 258 24"
          stroke="#c6922d"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Sweeping green husk leaves */}
        <path
          d="M236 152C212 148 193 128 189 94C204 99 216 113 227 136"
          fill="#dfece4"
          fillOpacity="0.85"
          stroke="#1b4332"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M236 152C260 148 279 128 283 94C268 99 256 113 245 136"
          fill="#dfece4"
          fillOpacity="0.85"
          stroke="#1b4332"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M236 140V184"
          stroke="#1b4332"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* 3. Graceful Soybean Branch with Two Pods (Right) */}
      <g>
        {/* Main stem */}
        <path
          d="M312 184C314 148 320 112 332 62"
          stroke="#1b4332"
          strokeOpacity="0.5"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Upper soybean leaf */}
        <path
          d="M326 86C342 74 352 56 346 42C330 46 318 62 322 82"
          fill="#dfece4"
          fillOpacity="0.7"
          stroke="#1b4332"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        {/* Primary soybean pod (hanging diagonally) */}
        <path
          d="M321 98C310 99 298 109 291 124C284 139 283 153 288 160C293 165 304 162 314 150C324 138 330 120 328 106C327 101 325 98 321 98Z"
          fill="#c0d9ca"
          fillOpacity="0.65"
          stroke="#1b4332"
          strokeOpacity="0.6"
          strokeWidth="1.6"
        />
        {/* Three soybean beans inside */}
        <circle cx="315" cy="115" r="6" fill="#f2f7f4" stroke="#1b4332" strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="306" cy="132" r="6.5" fill="#f2f7f4" stroke="#1b4332" strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="297" cy="148" r="5.5" fill="#f2f7f4" stroke="#1b4332" strokeOpacity="0.55" strokeWidth="1.4" />

        {/* Smaller secondary pod on right */}
        <path
          d="M326 116C335 120 344 132 346 146C348 158 344 167 338 168C332 168 326 158 323 145C320 132 321 120 326 116Z"
          fill="#dfece4"
          fillOpacity="0.75"
          stroke="#1b4332"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <circle cx="332" cy="136" r="4.2" fill="#f2f7f4" stroke="#1b4332" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="337" cy="151" r="4.4" fill="#f2f7f4" stroke="#1b4332" strokeOpacity="0.45" strokeWidth="1.2" />
      </g>
    </svg>
  )
}

// Helper to determine which crop watermark fits a research item best
export function getCropTypeForItem(item, index = 0) {
  const text = `${item?.title || ''} ${item?.summary || ''} ${(item?.tags || []).join(' ')}`
  if (text.includes('콩') || text.includes('대두') || text.toLowerCase().includes('soy')) {
    return 'soybean'
  }
  if (text.includes('옥수수') || text.toLowerCase().includes('corn') || text.toLowerCase().includes('maize')) {
    return 'corn'
  }
  if (text.includes('밀') || text.includes('맥류') || text.includes('벼') || text.toLowerCase().includes('wheat')) {
    return 'wheat'
  }
  const cycle = ['soybean', 'corn', 'wheat']
  return cycle[index % 3]
}

export function CropCardWatermark({ type, className = 'h-16 w-16' }) {
  if (type === 'soybean') {
    return <SoybeanIcon className={`text-forest-700/12 ${className}`} />
  }
  if (type === 'corn') {
    return <CornIcon className={`text-wheat-600/15 ${className}`} />
  }
  return <WheatIcon className={`text-wheat-600/15 ${className}`} />
}

export const FOCUS_CROPS = [
  {
    id: 'soybean',
    name: '콩',
    scientific: 'Glycine max',
    query: '콩',
    Icon: SoybeanIcon,
    pillStyle:
      'border-forest-200 bg-forest-50/90 text-forest-800 hover:border-forest-600/50 hover:bg-forest-100/70',
    activeStyle: 'border-forest-800 bg-forest-800 text-white',
  },
  {
    id: 'corn',
    name: '옥수수',
    scientific: 'Zea mays',
    query: '옥수수',
    Icon: CornIcon,
    pillStyle:
      'border-wheat-200 bg-wheat-50 text-wheat-600 hover:border-wheat-500/60 hover:bg-wheat-100/80',
    activeStyle: 'border-wheat-600 bg-wheat-600 text-white',
  },
  {
    id: 'wheat',
    name: '밀',
    scientific: 'Triticum aestivum',
    query: '밀',
    Icon: WheatIcon,
    pillStyle:
      'border-wheat-200 bg-wheat-50 text-wheat-600 hover:border-wheat-500/60 hover:bg-wheat-100/80',
    activeStyle: 'border-wheat-600 bg-wheat-600 text-white',
  },
]
