const s = { width: '1em', height: '1em', fill: 'currentColor', verticalAlign: '-0.125em' };

export function EggIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M12 2C8.5 2 5 8.5 5 14a7 7 0 0014 0C19 8.5 15.5 2 12 2z"/>
    </svg>
  );
}

export function BrokenEggIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M12 2C8.5 2 5 8.5 5 14a7 7 0 0014 0C19 8.5 15.5 2 12 2z" opacity="0.3"/>
      <path d="M8 11l2-2 1.5 1.5L14 8l2 3" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function ChickenIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <circle cx="8" cy="6" r="4"/>
      <ellipse cx="12" cy="14" rx="8" ry="6"/>
      <polygon points="3,5 1,6.5 3,8" fill="currentColor"/>
      <circle cx="6.5" cy="5.5" r="0.8" fill="white"/>
      <path d="M7.5,1.5 Q8.5,0 9.5,1.5 Q10.5,0 11,2" stroke="currentColor" strokeWidth="1.2" fill="none"/>
    </svg>
  );
}

export function SkullIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M12 2a9 9 0 00-9 9c0 3.1 1.6 5.8 4 7.4V21a1 1 0 001 1h8a1 1 0 001-1v-2.6c2.4-1.6 4-4.3 4-7.4a9 9 0 00-9-9zM9 13a2 2 0 110-4 2 2 0 010 4zm6 0a2 2 0 110-4 2 2 0 010 4zm-5 4h4v1h-4v-1z"/>
    </svg>
  );
}

export function FeedIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M5 22V7a2 2 0 012-2h10a2 2 0 012 2v15l-3-2-2 2-2-2-2 2-2-2-3 2z"/>
      <rect x="8" y="1" width="8" height="4" rx="1"/>
      <line x1="8" y1="10" x2="16" y2="10" stroke="white" strokeWidth="1.5"/>
      <line x1="8" y1="13" x2="14" y2="13" stroke="white" strokeWidth="1.5"/>
      <line x1="8" y1="16" x2="12" y2="16" stroke="white" strokeWidth="1.5"/>
    </svg>
  );
}

export function WaterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M12 2l-5.5 9A6.5 6.5 0 0012 22a6.5 6.5 0 005.5-11L12 2z"/>
    </svg>
  );
}

export function MedicineIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <rect x="3" y="10" width="18" height="10" rx="5" ry="5"/>
      <line x1="12" y1="10" x2="12" y2="20" stroke="white" strokeWidth="1.5"/>
      <rect x="9" y="3" width="6" height="7" rx="2"/>
      <line x1="12" y1="4" x2="12" y2="9" stroke="white" strokeWidth="1"/>
      <line x1="9.5" y1="6.5" x2="14.5" y2="6.5" stroke="white" strokeWidth="1"/>
    </svg>
  );
}

export function ThermometerIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z"/>
      <circle cx="11.5" cy="17.5" r="2" fill="white"/>
    </svg>
  );
}

export function NoteIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M4 4a2 2 0 012-2h8l6 6v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"/>
      <path d="M14 2v6h6" fill="none" stroke="white" strokeWidth="1.5"/>
      <line x1="8" y1="12" x2="16" y2="12" stroke="white" strokeWidth="1.2"/>
      <line x1="8" y1="15" x2="14" y2="15" stroke="white" strokeWidth="1.2"/>
      <line x1="8" y1="18" x2="12" y2="18" stroke="white" strokeWidth="1.2"/>
    </svg>
  );
}

export function HospitalIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <rect x="2" y="6" width="20" height="16" rx="2"/>
      <path d="M9 2h6v4H9z"/>
      <path d="M12 10v6M9 13h6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export function HomeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V10"/>
    </svg>
  );
}

export function ClockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 6v6l4 2" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

export function DashboardIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <rect x="2" y="2" width="9" height="11" rx="2"/>
      <rect x="13" y="2" width="9" height="7" rx="2"/>
      <rect x="2" y="15" width="9" height="7" rx="2"/>
      <rect x="13" y="11" width="9" height="11" rx="2"/>
    </svg>
  );
}

export function RoomIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M3 21V8l9-6 9 6v13H3z"/>
      <rect x="9" y="13" width="6" height="8" fill="white" rx="0.5"/>
      <line x1="12" y1="17" x2="12" y2="17.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export function WorkerIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <circle cx="12" cy="7" r="5"/>
      <path d="M2 21a10 10 0 0120 0"/>
    </svg>
  );
}

export function LogIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <rect x="3" y="2" width="18" height="20" rx="2"/>
      <line x1="7" y1="7" x2="17" y2="7" stroke="white" strokeWidth="1.5"/>
      <line x1="7" y1="11" x2="17" y2="11" stroke="white" strokeWidth="1.5"/>
      <line x1="7" y1="15" x2="13" y2="15" stroke="white" strokeWidth="1.5"/>
    </svg>
  );
}

export function PlusIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

export function MinusIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

export function ExportIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" fill="none" stroke="currentColor" strokeWidth="2"/>
      <polyline points="7,10 12,15 17,10" fill="none" stroke="currentColor" strokeWidth="2"/>
      <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2"/>
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <circle cx="12" cy="12" r="10"/>
      <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function WarningIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M12 2L1 21h22L12 2z"/>
      <line x1="12" y1="9" x2="12" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="12" cy="18" r="1.2" fill="white"/>
    </svg>
  );
}

export function EditIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  );
}

export function LogoutIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
      <polyline points="16,17 21,12 16,7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  );
}

export function SyncIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M23 4v6h-6"/>
      <path d="M1 20v-6h6"/>
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
    </svg>
  );
}

export function FilterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"/>
    </svg>
  );
}

export function BirdIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M23 6.5c-2-1-5-.5-7 1l-3-3-5 5 3 3c-1.5 2-2 5-1 7l-5 5h7c3 0 6-1 8-3s3-5 3-8V6.5z"/>
      <circle cx="17" cy="8" r="1.5" fill="white"/>
    </svg>
  );
}

export function ChartIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <rect x="2" y="13" width="4" height="9" rx="1"/>
      <rect x="8" y="8" width="4" height="14" rx="1"/>
      <rect x="14" y="4" width="4" height="18" rx="1"/>
      <rect x="20" y="10" width="4" height="12" rx="1" opacity="0.6"/>
    </svg>
  );
}

export function TrendingUpIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/>
      <polyline points="17,6 23,6 23,12"/>
    </svg>
  );
}

export function AlertTriangleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  );
}

export function CalendarIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <line x1="8" y1="2" x2="8" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <line x1="3" y1="10" x2="21" y2="10" stroke="white" strokeWidth="1.5"/>
    </svg>
  );
}

export function FlockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <ellipse cx="8" cy="16" rx="6" ry="5"/>
      <circle cx="5" cy="10" r="3"/>
      <polygon points="1,9 -1,10.5 1,12" fill="currentColor"/>
      <circle cx="4" cy="9.5" r="0.6" fill="white"/>
      <ellipse cx="17" cy="14" rx="5" ry="4" opacity="0.6"/>
      <circle cx="14.5" cy="9" r="2.5" opacity="0.6"/>
    </svg>
  );
}

export function SproutIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M7 20h10" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M12 20v-8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M12 12C12 8 8 4 4 4c0 4 4 8 8 8z"/>
      <path d="M12 10c0-4 4-8 8-8-4 0-8 4-8 8z" opacity="0.6"/>
    </svg>
  );
}

export function DownloadIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className}>
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 15V3" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function SunIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
    </svg>
  );
}

export function MoonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" style={{ ...s, ...props.style }} className={props.className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>
    </svg>
  );
}
