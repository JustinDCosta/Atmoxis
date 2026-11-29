import type { SVGProps } from "react";

/*
  Atmoxis line icons. 20px grid, 1.5 stroke, square caps and mitred joins
  so they sit with the chart-like drawings instead of a rounded UI kit.
*/
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="8.5" cy="8.5" r="5.25" />
      <path d="M12.5 12.5 17 17" />
    </Base>
  );
}

export function LocateIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="10" cy="10" r="5" />
      <circle cx="10" cy="10" r="1.25" fill="currentColor" stroke="none" />
      <path d="M10 2v3M10 15v3M2 10h3M15 10h3" />
    </Base>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10 17.5s-5.25-5.1-5.25-9.1a5.25 5.25 0 0 1 10.5 0c0 4-5.25 9.1-5.25 9.1Z" />
      <circle cx="10" cy="8.25" r="1.75" />
    </Base>
  );
}

export function BookmarkIcon({
  filled,
  ...props
}: IconProps & { filled?: boolean }) {
  return (
    <Base {...props}>
      <path
        d="M5.5 3h9v14l-4.5-3.25L5.5 17V3Z"
        fill={filled ? "currentColor" : "none"}
      />
    </Base>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4.25l2.75 1.75" />
    </Base>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 1.75v2M10 16.25v2M1.75 10h2M16.25 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" />
    </Base>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M15.75 12.4A6.75 6.75 0 0 1 7.6 4.25 6.75 6.75 0 1 0 15.75 12.4Z" />
    </Base>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M7 4.5v11M13 4.5v11" />
    </Base>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M6.5 4.25v11.5L15.5 10 6.5 4.25Z" />
    </Base>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10 16V4.5M5 9l5-5 5 5" />
    </Base>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10 4v11.5M5 11l5 5 5-5" />
    </Base>
  );
}

export function GripIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 7h12M4 10h12M4 13h12" />
    </Base>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="m5 5 10 10M15 5 5 15" />
    </Base>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10 2.75 18 17H2L10 2.75Z" />
      <path d="M10 8v4" />
      <circle cx="10" cy="14.5" r="0.6" fill="currentColor" />
    </Base>
  );
}

export function DropIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10 2.5S4.75 8.6 4.75 12a5.25 5.25 0 0 0 10.5 0C15.25 8.6 10 2.5 10 2.5Z" />
    </Base>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M16 10a6 6 0 1 1-1.76-4.24" />
      <path d="M16 3.5v3.25h-3.25" />
    </Base>
  );
}
