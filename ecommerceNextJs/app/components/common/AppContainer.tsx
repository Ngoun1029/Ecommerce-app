'use client';
import React from 'react';
import styled from 'styled-components';

export default function AppContainer({
  children,
  maxWidth = 'auto',
}: {
  children: React.ReactNode;
  maxWidth?: number | string;
}) {
  return <ContainerStyle $maxWidth={maxWidth as any}>{children}</ContainerStyle>;
}

const ContainerStyle = styled.div<{ $maxWidth: string | number }>`
  width: auto;
  padding: 0 16px;
`;
