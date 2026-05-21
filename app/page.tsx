'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { QrCode, Utensils, Sparkles, MapPin } from 'lucide-react';

const TABLES = [
  { id: '01', status: 'Kosong', capacity: '2 Kursi' },
  { id: '03', status: 'Kosong', capacity: '4 Kursi' },
  { id: '05', status: 'Kosong', capacity: '4 Kursi' },
  { id: '08', status: 'Kosong', capacity: '6 Kursi (VIP)' },
  { id: '10', status: 'Kosong', capacity: '2 Kursi' },
  { id: '12', status: 'Kosong', capacity: '8 Kursi (Family)' },
];

export default function Home() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div className="container" style={styles.headerContent}>
          <div style={styles.logo}>
            <Utensils size={28} color="var(--primary)" />
            <h1 style={styles.logoText}>Resto<span>GenZ</span></h1>
          </div>
          <span style={styles.tag}>QR Code Simulator Hub</span>
        </div>
      </header>

      <main className="container" style={styles.main}>
        <div style={styles.hero} className="animate-slide-up">
          <div style={styles.iconContainer}>
            <Sparkles size={24} color="var(--primary)" />
          </div>
          <h2 style={styles.title}>Selamat Datang di RestoGenZ</h2>
          <p style={styles.subtitle}>
            Aplikasi pesanan digital mandiri (self-order). Di restoran fisik kami, setiap meja dilengkapi dengan stiker QR code unik. 
            Silakan pilih meja di bawah untuk mensimulasikan pemindaian (scanning) QR Code oleh pelanggan.
          </p>
        </div>

        <div style={styles.grid}>
          {TABLES.map((table, index) => (
            <div 
              key={table.id} 
              style={{
                ...styles.card,
                borderColor: selectedTable === table.id ? 'var(--primary)' : 'var(--card-border)',
                transform: selectedTable === table.id ? 'translateY(-6px)' : 'none',
              }}
              className="animate-scale"
              onClick={() => setSelectedTable(table.id)}
            >
              <div style={styles.cardHeader}>
                <div style={styles.tableNumContainer}>
                  <MapPin size={16} color="var(--primary)" />
                  <span style={styles.tableNum}>Meja {table.id}</span>
                </div>
                <span style={styles.badge}>{table.capacity}</span>
              </div>

              {/* Simulated QR Code Graphic */}
              <div style={styles.qrWrapper}>
                <div style={styles.qrOutline}>
                  <QrCode size={90} strokeWidth={1.5} color={selectedTable === table.id ? 'var(--primary)' : 'var(--foreground)'} />
                  <div style={styles.qrOverlay} />
                </div>
              </div>

              <div style={styles.cardFooter}>
                <Link href={`/table/${table.id}`} style={styles.btnScan}>
                  Simulasikan Scan QR
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer style={styles.footer}>
        <p>© 2026 RestoGenZ - Next.js & MongoDB Atlas Booking Order System</p>
      </footer>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--background)',
  },
  header: {
    padding: '20px 0',
    borderBottom: '1px solid var(--card-border)',
    backgroundColor: 'var(--card-bg)',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoText: {
    fontSize: '24px',
    fontWeight: 800,
    letterSpacing: '-0.5px',
  },
  tag: {
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary)',
    padding: '4px 10px',
    borderRadius: '100px',
  },
  main: {
    flex: 1,
    paddingTop: '60px',
    paddingBottom: '80px',
  },
  hero: {
    textAlign: 'center',
    maxWidth: '700px',
    margin: '0 auto 60px auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  iconContainer: {
    width: '56px',
    height: '56px',
    borderRadius: '50px',
    backgroundColor: 'var(--primary-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  title: {
    fontSize: '36px',
    fontWeight: 800,
    marginBottom: '16px',
    letterSpacing: '-1px',
  },
  subtitle: {
    color: 'var(--muted)',
    fontSize: '16px',
    lineHeight: '1.6',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '30px',
    marginTop: '20px',
  },
  card: {
    backgroundColor: 'var(--card-bg)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--card-border)',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'var(--transition)',
    boxShadow: '0 4px 20px var(--shadow)',
  },
  cardHeader: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  tableNumContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  tableNum: {
    fontWeight: 700,
    fontSize: '18px',
  },
  badge: {
    fontSize: '12px',
    fontWeight: 500,
    color: 'var(--muted)',
    backgroundColor: 'var(--input-bg)',
    padding: '4px 10px',
    borderRadius: '8px',
  },
  qrWrapper: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    margin: '20px 0',
  },
  qrOutline: {
    padding: '20px',
    borderRadius: 'var(--radius-md)',
    backgroundColor: '#ffffff',
    border: '2px dashed var(--card-border)',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.02)',
  },
  qrOverlay: {
    position: 'absolute',
    width: '14px',
    height: '14px',
    backgroundColor: 'var(--primary)',
    borderRadius: '3px',
    border: '2px solid #ffffff',
  },
  cardFooter: {
    width: '100%',
    marginTop: '20px',
  },
  btnScan: {
    display: 'block',
    width: '100%',
    textAlign: 'center',
    backgroundColor: 'var(--foreground)',
    color: 'var(--background)',
    padding: '12px 0',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: '14px',
    transition: 'var(--transition)',
  },
  footer: {
    textAlign: 'center',
    padding: '30px 0',
    borderTop: '1px solid var(--card-border)',
    color: 'var(--muted)',
    fontSize: '14px',
    backgroundColor: 'var(--card-bg)',
  },
};
