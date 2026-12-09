import React, { createContext, useContext, useState, useEffect } from 'react';
import { LicenseInfo, PremiumTier } from '../types';
import { PremiumService } from '../services/premiumService';
import toast from 'react-hot-toast';

interface PremiumContextType {
  tier: PremiumTier;
  isPro: boolean;
  isEnterprise: boolean;
  license: LicenseInfo | null;
  isUpgradeModalOpen: boolean;
  openUpgradeModal: () => void;
  closeUpgradeModal: () => void;
  activateCode: (code: string) => Promise<{ success: boolean; message: string }>;
  resetLicense: () => void;
  bulkLimit: number;
}

const PremiumContext = createContext<PremiumContextType | undefined>(undefined);

export const PremiumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tier, setTier] = useState<PremiumTier>('free');
  const [license, setLicense] = useState<LicenseInfo | null>(null);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    PremiumService.getStoredLicense().then(async (savedLicense) => {
      if (!active || !savedLicense) return;
      setLicense(savedLicense);
      setTier(savedLicense.tier);

      const onlineCheck = await PremiumService.verifyOnlineStatus(savedLicense);
      if (!active) return;
      if (!onlineCheck.valid) {
        setLicense(null);
        setTier('free');
        toast.error(
          onlineCheck.reason === 'revoked'
            ? 'Your Pro activation code was revoked.'
            : 'Your Pro session is no longer valid on this device.'
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const openUpgradeModal = () => setIsUpgradeModalOpen(true);
  const closeUpgradeModal = () => setIsUpgradeModalOpen(false);

  const activateCode = async (code: string) => {
    const result = await PremiumService.activateCode(code);
    if (result.success && result.license) {
      setLicense(result.license);
      setTier(result.license.tier);
      toast.success(result.message, { duration: 4000 });
      return { success: true, message: result.message };
    }
    toast.error(result.message, { duration: 4500 });
    return { success: false, message: result.message };
  };

  const resetLicense = () => {
    PremiumService.resetLicense();
    setLicense(null);
    setTier('free');
    toast.success('Pro license removed. Account switched to Free Tier.');
  };

  const isPro = tier === 'pro' || tier === 'enterprise';
  const isEnterprise = tier === 'enterprise';
  const bulkLimit = isEnterprise ? 500 : isPro ? 100 : 10;

  return (
    <PremiumContext.Provider
      value={{
        tier,
        isPro,
        isEnterprise,
        license,
        isUpgradeModalOpen,
        openUpgradeModal,
        closeUpgradeModal,
        activateCode,
        resetLicense,
        bulkLimit,
      }}
    >
      {children}
    </PremiumContext.Provider>
  );
};

export const usePremium = (): PremiumContextType => {
  const context = useContext(PremiumContext);
  if (!context) {
    throw new Error('usePremium must be used within a PremiumProvider');
  }
  return context;
};
