'use client';

import React from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import UploadZone from '../components/UploadZone';
import DashboardLayout from '../components/DashboardLayout';
import ExecutiveDashboard from '../components/ExecutiveDashboard';
import OverviewTab from '../components/OverviewTab';
import ActiveBranchesTab from '../components/ActiveBranchesTab';
import ComplianceTab from '../components/ComplianceTab';
import ChangesTab from '../components/ChangesTab';
import ExpiryTimeline from '../components/ExpiryTimeline';
import BranchDetailDrawer from '../components/BranchDetailDrawer';

export default function Home() {
  const { datasets, activeTab } = useDashboardStore();

  if (datasets.length === 0) {
    return <UploadZone />;
  }

  return (
    <DashboardLayout>
      {activeTab === 0 && <ExecutiveDashboard />}
      {activeTab === 1 && <OverviewTab />}
      {activeTab === 2 && <ActiveBranchesTab />}
      {activeTab === 3 && <ComplianceTab />}
      {activeTab === 4 && <ChangesTab />}
      {activeTab === 6 && <ExpiryTimeline />}
      
      {/* Global Detail Drawer */}
      <BranchDetailDrawer />
    </DashboardLayout>
  );
}
