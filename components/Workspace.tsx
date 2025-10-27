import React from 'react';
import { useParams } from 'react-router-dom';
import HomeDashboard from './HomeDashboard';
import PageEditor from './PageEditor';

const Workspace: React.FC = () => {
  const { pageId } = useParams<{ pageId: string }>();

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Fix: PageEditor gets pageId via `useParams` and requires an `onToggleComments` prop. */}
      {pageId ? <PageEditor onToggleComments={() => {}} /> : <HomeDashboard />}
    </div>
  );
};

export default Workspace;