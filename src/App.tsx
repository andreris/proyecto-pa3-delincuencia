import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { IncidentProvider } from './context/IncidentContext';
import { MobileAppShell } from './components/MobileApp/MobileAppShell';
import { SosModal } from './components/SOS/SosModal';
import { OfflineIndicator } from './components/PWA/OfflineIndicator';

function MobileApp() {
  const [sosOpen, setSosOpen] = useState(false);

  return (
    <div className="flex h-dvh items-center justify-center bg-[#071224]">
      <main className="relative flex h-full w-full flex-col overflow-hidden">
        <MobileAppShell
          onOpenSosModal={() => setSosOpen(true)}
        />
      </main>
      <SosModal isOpen={sosOpen} onClose={() => setSosOpen(false)} />
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <IncidentProvider>
        <MobileApp />
      </IncidentProvider>
    </AuthProvider>
  );
}
