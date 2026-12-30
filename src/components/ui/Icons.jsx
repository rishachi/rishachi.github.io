function SvgIcon({ className = '', size = 14, children, ...props }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconPlay({ size = 13, className = '' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 2.5 L13.5 8 L4 13.5 Z" />
    </svg>
  );
}

export function IconPause({ size = 13, className = '' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="3.5" y="2.5" width="3.2" height="11" />
      <rect x="9.3" y="2.5" width="3.2" height="11" />
    </svg>
  );
}

export function IconStepBack({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M4 3 V13" />
      <path d="M12.5 3.2 L6.8 8 L12.5 12.8" />
    </SvgIcon>
  );
}

export function IconStepForward({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 3 V13" />
      <path d="M3.5 3.2 L9.2 8 L3.5 12.8" />
    </SvgIcon>
  );
}

export function IconVolumeOff({ size = 14, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M2.5 6 H5.2 L8.8 3 V13 L5.2 10 H2.5 Z" fill="currentColor" stroke="none" />
      <path d="M11 6 L14.5 10 M14.5 6 L11 10" />
    </SvgIcon>
  );
}

export function IconVolumeOn({ size = 14, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M2.5 6 H5.2 L8.8 3 V13 L5.2 10 H2.5 Z" fill="currentColor" stroke="none" />
      <path d="M11 5.5 C12.4 6.9 12.4 9.1 11 10.5" />
      <path d="M12.8 3.6 C15.2 6 15.2 10 12.8 12.4" />
    </SvgIcon>
  );
}

export function IconGrid({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="2" y="2" width="12" height="12" />
      <path d="M6 2 V14 M10 2 V14 M2 6 H14 M2 10 H14" strokeWidth="1.2" />
    </SvgIcon>
  );
}

export function IconArrowUpRight({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M4.5 11.5 L11.5 4.5" />
      <path d="M5.5 4.5 H11.5 V10.5" />
    </SvgIcon>
  );
}

export function IconArrowLeft({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M13 8 H3.5" />
      <path d="M7.5 4 L3.2 8 L7.5 12" />
    </SvgIcon>
  );
}

export function IconArrowRight({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M3 8 H12.5" />
      <path d="M8.5 4 L12.8 8 L8.5 12" />
    </SvgIcon>
  );
}

export function IconSwap({ size = 14, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M2.5 5.5 H12.5 M10 3 L12.8 5.5 L10 8" />
      <path d="M13.5 10.5 H3.5 M6 8 L3.2 10.5 L6 13" />
    </SvgIcon>
  );
}

export function IconCopy({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="5.5" y="5.5" width="8" height="8" />
      <path d="M3 10.5 V3 H10.5" />
    </SvgIcon>
  );
}

export function IconCheck({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M3 8.4 L6.4 11.8 L13.2 4.5" strokeWidth="2.1" />
    </SvgIcon>
  );
}

export function IconLayers({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M8 2 L14 5.3 L8 8.6 L2 5.3 Z" />
      <path d="M2 8.4 L8 11.7 L14 8.4" />
      <path d="M2 11.3 L8 14.5 L14 11.3" />
    </SvgIcon>
  );
}

export function IconPrint({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M4.5 5.5 V2.5 H11.5 V5.5" />
      <rect x="2.5" y="5.5" width="11" height="5.5" />
      <rect x="4.5" y="9" width="7" height="4.5" fill="var(--bg-elevated)" />
    </SvgIcon>
  );
}

export function IconDownload({ size = 13, className = '' }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M8 2.5 V10.5" />
      <path d="M4.5 7.5 L8 11 L11.5 7.5" />
      <path d="M3 13.5 H13" />
    </SvgIcon>
  );
}
