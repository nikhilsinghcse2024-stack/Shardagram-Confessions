import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { detectBrowserEnv } from '../lib/device';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWAInstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInApp, setIsInApp] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const env = detectBrowserEnv();
    setIsInstalled(standalone);
    setIsIOS(env.isIOS);
    setIsInApp(env.isInApp);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled) return null;

  if (deferredPrompt) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          await deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') setIsInstalled(true);
          setDeferredPrompt(null);
        }}
      >
        <Download className="w-3.5 h-3.5" />
        Install app
      </Button>
    );
  }

  if (isIOS && !isInApp) {
    return (
      <>
        <Button variant="outline" size="sm" onClick={() => setShowIOSGuide(true)}>
          <Download className="w-3.5 h-3.5" />
          Add to home
        </Button>
        <Modal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install on iPhone or iPad"
          maxWidthClass="max-w-sm"
        >
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed mb-5">
            1. Tap the <strong>Share</strong> button in Safari.
            <br />
            2. Scroll down and tap <strong>Add to Home Screen</strong>.
          </p>
          <Button fullWidth onClick={() => setShowIOSGuide(false)}>
            Got it
          </Button>
        </Modal>
      </>
    );
  }

  return null;
};
