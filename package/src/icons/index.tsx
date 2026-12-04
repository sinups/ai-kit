import React from 'react';
import { Spinner } from '../Spinner/Spinner';

export type IconProps = React.SVGProps<SVGSVGElement> & { size?: number | string };

export function IconSpinner({ size = 16, children: _children, ...rest }: IconProps) {
  return <Spinner size={size} data-variant="bold" {...rest} />;
}

export function IconThinSpinner({ size = 12, children: _children, ...rest }: IconProps) {
  return <Spinner size={size} data-variant="thin" {...rest} />;
}

export function CheckIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      {...props}
    >
      <path
        d="M5 12.75L10 19L19 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconArrowRight({ size = 24, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" width={size} height={size} {...props}>
      <path
        d="M14 6L20 12L14 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M19 12H4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
