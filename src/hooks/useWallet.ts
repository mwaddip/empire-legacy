import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CRONOS_NETWORK, CHAIN_ID } from '../config/networks';

interface WalletState {
  account: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export const useWallet = () => {
  const [wallet, setWallet] = useState<WalletState>({
    account: null,
    provider: null,
    signer: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  const checkIfWalletConnected = async () => {
    if (typeof window.ethereum === 'undefined') {
      setWallet(prev => ({ ...prev, error: 'MetaMask not installed' }));
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.listAccounts();

      if (accounts.length > 0) {
        const signer = await provider.getSigner();
        const network = await provider.getNetwork();

        if (Number(network.chainId) !== CHAIN_ID) {
          setWallet(prev => ({ ...prev, error: 'Please switch to Cronos network' }));
          return;
        }

        setWallet({
          account: accounts[0].address,
          provider,
          signer,
          isConnected: true,
          isConnecting: false,
          error: null,
        });
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
      setWallet(prev => ({ ...prev, error: 'Failed to check wallet connection' }));
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setWallet(prev => ({ ...prev, error: 'MetaMask not installed' }));
      return;
    }

    setWallet(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();

      // Check if on Cronos network
      if (Number(network.chainId) !== CHAIN_ID) {
        try {
          // Try to switch to Cronos
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: CRONOS_NETWORK.chainId }],
          });
        } catch (switchError: any) {
          // If network doesn't exist, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [CRONOS_NETWORK],
            });
          } else {
            throw switchError;
          }
        }
      }

      // Get updated provider after network switch
      const updatedProvider = new ethers.BrowserProvider(window.ethereum);
      const signer = await updatedProvider.getSigner();
      const account = await signer.getAddress();

      setWallet({
        account,
        provider: updatedProvider,
        signer,
        isConnected: true,
        isConnecting: false,
        error: null,
      });
    } catch (error: any) {
      console.error('Error connecting wallet:', error);
      setWallet(prev => ({
        ...prev,
        isConnecting: false,
        error: error.message || 'Failed to connect wallet',
      }));
    }
  };

  const disconnectWallet = () => {
    setWallet({
      account: null,
      provider: null,
      signer: null,
      isConnected: false,
      isConnecting: false,
      error: null,
    });
  };

  useEffect(() => {
    checkIfWalletConnected();

    if (typeof window.ethereum !== 'undefined') {
      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          checkIfWalletConnected();
        }
      });

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        checkIfWalletConnected();
      });
    }

    return () => {
      if (typeof window.ethereum !== 'undefined') {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  return {
    ...wallet,
    connectWallet,
    disconnectWallet,
  };
};