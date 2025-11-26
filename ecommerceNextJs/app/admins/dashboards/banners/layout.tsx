'use client';

import React, { useState } from 'react';

interface BannersLayoutProps {
  children: React.ReactNode;
}

export default function BannersLayout({ children }: BannersLayoutProps) {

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
