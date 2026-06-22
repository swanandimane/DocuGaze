import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { formatBytes, formatDate } from '@/utils/format';
import { getFileMeta } from '@/utils/fileTypes';

/**
 * Catches render errors from any child (e.g. a corrupted file preview) and
 * shows a graceful fallback instead of taking the whole app down. If a `file`
 * prop is provided, we surface its metadata so the user still gets context.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In a real app this would report to Sentry/Datadog.
    // eslint-disable-next-line no-console
    console.warn('Preview render failed:', error?.message, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    // Reset when the previewed item changes so a new file can try again.
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      const file = this.props.file;
      const meta = file ? getFileMeta(file.fileType) : null;
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-brand-warning/30 bg-brand-warning/10 p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-warning/20">
            <AlertTriangle className="h-7 w-7 text-brand-warning" />
          </div>
          <div>
            <p className="text-lg font-semibold text-brand-warning">Unable to preview this file</p>
            <p className="mt-1 text-sm text-muted">
              The file appears to be corrupted, but your data is safe and the app keeps running.
            </p>
          </div>
          {file && (
            <dl className="w-full max-w-sm divide-y divide-white/10 rounded-xl bg-white/5 text-left text-sm">
              <Row label="File type" value={meta?.label || 'Unknown'} />
              <Row label="Last modified" value={formatDate(file.modified)} />
              <Row label="Size" value={formatBytes(file.size)} />
              <Row label="Owner" value={file.owner} />
            </dl>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
