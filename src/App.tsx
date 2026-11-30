import { useSyncExternalStore } from 'react';
import DesktopApp from './desktop/App';
import PhoneApp from './PhoneApp';

const phone = window.matchMedia('(max-width: 767px)');
function subscribe(update: () => void) {
  phone.addEventListener('change', update);
  return () => phone.removeEventListener('change', update);
}

export default function App() {
  const isPhone = useSyncExternalStore(subscribe, () => phone.matches);
  return isPhone ? <PhoneApp /> : <DesktopApp />;
}
