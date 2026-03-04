export const Logo = () => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 320 80" 
    className="w-48 h-auto"
  >
    {/* Dark Brutalist Background Box */}
    <rect width="320" height="80" fill="#09090b" rx="4" />
    
    {/* Left Tech Bracket (Bitcoin Orange) */}
    <path d="M 30 20 L 45 20 L 45 25 L 35 25 L 35 55 L 45 55 L 45 60 L 30 60 Z" fill="#f97316" />
    
    {/* Right Tech Bracket (Bitcoin Orange) */}
    <path d="M 290 20 L 275 20 L 275 25 L 285 25 L 285 55 L 275 55 L 275 60 L 290 60 Z" fill="#f97316" />
    
    {/* Main Typography - Monospace Hacker Font */}
    <text 
      x="160" 
      y="52" 
      fontFamily="'Courier New', Courier, monospace" 
      fontSize="32" 
      fontWeight="900" 
      fill="#ffffff" 
      textAnchor="middle" 
      letterSpacing="3"
    >
      SIGNAL<tspan fill="#22c55e">_</tspan>FI
    </text>

    {/* Decorative Scanlines */}
    <line x1="0" y1="10" x2="320" y2="10" stroke="#18181b" strokeWidth="2" />
    <line x1="0" y1="30" x2="320" y2="30" stroke="#18181b" strokeWidth="2" />
    <line x1="0" y1="50" x2="320" y2="50" stroke="#18181b" strokeWidth="2" />
    <line x1="0" y1="70" x2="320" y2="70" stroke="#18181b" strokeWidth="2" />
  </svg>
);