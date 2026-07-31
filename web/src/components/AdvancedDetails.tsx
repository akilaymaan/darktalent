import type { ReactNode } from 'react';
import { useProgress } from './ProgressProvider';

type Props = {
  children: ReactNode;
  label?: string;
};

/** Developer / auditor details. Only when Settings → Show advanced is on. */
export function AdvancedDetails({ children, label = 'Advanced details' }: Props) {
  const { state } = useProgress();
  if (!state.showAdvanced) return null;

  return (
    <details className="advanced">
      <summary>{label}</summary>
      <div className="advanced__body mono">{children}</div>
    </details>
  );
}
