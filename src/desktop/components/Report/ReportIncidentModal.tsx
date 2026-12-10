import type { ComponentProps } from 'react';
import { ReportIncidentModal as SharedReportForm } from '../../../components/Report/ReportIncidentModal';
import { useAuth } from '../../context/AuthContext';

export function ReportIncidentModal(props: Omit<ComponentProps<typeof SharedReportForm>, 'currentUser'>) {
  const { currentUser } = useAuth();
  return <SharedReportForm {...props} currentUser={currentUser} />;
}
