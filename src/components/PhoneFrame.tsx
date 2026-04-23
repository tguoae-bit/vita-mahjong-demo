import type { ReactNode } from 'react';
import './PhoneFrame.css';

interface Props {
  children: ReactNode;
}

export function PhoneFrame({ children }: Props) {
  return <div className="phone-frame">{children}</div>;
}
