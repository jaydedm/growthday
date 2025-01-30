'use client';

import ErrorBoundary, { ErrorBoundaryProps } from '@/components/error-boundary';

export default function ErrorPage(props: ErrorBoundaryProps) {
  return <ErrorBoundary {...props} PaperProps={{ elevation: 0 }} />;
}
