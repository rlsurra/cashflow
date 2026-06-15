import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import { OperacionesProvider } from '@/hooks/useOperaciones';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Key Propiedades - Cash Flow Proyectado',
  description: 'Herramienta de proyeccion de cash flow para Key Propiedades',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={`${inter.className} antialiased`}>
        <OperacionesProvider>
          <Sidebar />
          <main className="ml-56 min-h-screen p-6 bg-slate-50">
            {children}
          </main>
        </OperacionesProvider>
      </body>
    </html>
  );
}
