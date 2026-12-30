import { useId, useLayoutEffect, useMemo, useRef } from "react";
import { agingChecklistCaptureHtml, initializeApprovedCapture } from "@shared/website-20261230/capture";

type ChecklistCaptureProps = {
  id?: string;
  source: string;
  relatedTitle?: string;
};

export default function ChecklistCapture({ id, source, relatedTitle }: ChecklistCaptureProps) {
  const generatedId = useId();
  const captureId = id || `approved-checklist-${generatedId}`;
  const root = useRef<HTMLDivElement>(null);
  // Preserve visitor input and status across unrelated React renders.
  const markup = useMemo(() => ({ __html: agingChecklistCaptureHtml(captureId, source, relatedTitle) }), [captureId, source, relatedTitle]);
  useLayoutEffect(() => {
    if (!root.current) return;
    return initializeApprovedCapture(root.current);
  }, [markup]);
  return <div ref={root} dangerouslySetInnerHTML={markup} />;
}
