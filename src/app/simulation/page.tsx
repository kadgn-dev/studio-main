"use client"

import React, { useState } from 'react';

import { SimulationConfigDialog } from '@/components/simulation/simulation-config';
import { SimulationDashboard } from '@/components/simulation/simulation-dashboard';
import { SimulationResults } from '@/components/simulation/simulation-results';

export default function SimulationPage() {
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [selectedSimulationId, setSelectedSimulationId] = useState<string | null>(null);

  const handleSimulationStarted = (simulationId: string) => {
    setSelectedSimulationId(simulationId);
  };

  const handleCloseResults = () => {
    setSelectedSimulationId(null);
  };

  if (selectedSimulationId) {
    return (
      <div className="container mx-auto p-6">
        <SimulationResults 
          simulationId={selectedSimulationId} 
          onClose={handleCloseResults}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <SimulationDashboard />
      
      <SimulationConfigDialog
        open={showConfigDialog}
        onOpenChange={setShowConfigDialog}
        onSimulationStarted={handleSimulationStarted}
      />
    </div>
  );
}
