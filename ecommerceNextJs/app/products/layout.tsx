// create layout for products pages
import React from 'react';
import { AppContainer } from '../components/common';
import { Header as RootHeader, Footer } from '@/components/common';


export default function ProductsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>
    <RootHeader />
      <AppContainer>{children}</AppContainer>
    <Footer />
    </>;
}