import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { FloatingWhatsApp } from '../common/FloatingWhatsApp';
import { ArchitecturalCursor } from '../common/ArchitecturalCursor';
import { ArchitecturalScrollRuler } from '../common/ArchitecturalTouch';

interface PublicLayoutProps {
  children: React.ReactNode;
  transparentHero?: boolean;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, transparentHero = false }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F3F7FC] text-[#0F223D] overflow-x-hidden">
      <ArchitecturalCursor />
      <ArchitecturalScrollRuler />
      <Navbar transparentHero={transparentHero} />
      <main className={`flex-1 ${transparentHero ? '' : 'pt-16 md:pt-20'}`}>{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
};
