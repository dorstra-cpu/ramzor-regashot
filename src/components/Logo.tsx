import logo from '../assets/issho-logo.png';

// The ISSHO method logo.
export function Logo({ size = 96, className = '' }: { size?: number; className?: string }) {
  return <img src={logo} alt="ISSHO" width={size} height={size} className={`issho-logo ${className}`} />;
}
