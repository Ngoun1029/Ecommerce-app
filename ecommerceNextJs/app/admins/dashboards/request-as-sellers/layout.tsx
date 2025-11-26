'use client';

import React from 'react';

export default function RequestAsSellersLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-grow p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow">{children}</div>
        </div>
      </div>
    </div>
  );
}
