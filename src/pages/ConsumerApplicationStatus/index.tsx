import React from 'react';

export default function ConsumerApplicationStatus() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Application Status</h1>
        <p className="text-muted-foreground">
          Track the status of your new connection applications.
        </p>
      </div>
      <div className="rounded-lg border bg-card p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold mb-2">No active applications</h2>
        <p className="text-muted-foreground">You haven't applied for a new connection recently.</p>
      </div>
    </div>
  );
}
