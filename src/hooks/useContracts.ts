import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useWallet } from './useWallet';
import { CONTRACTS } from '../config/networks';
import { ERC20_ABI } from '../contracts/ERC20';
import { ROUTER_ABI } from '../contracts/Router';
import { PAIR_ABI } from '../contracts/Pair';

interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  balance: string;
  formattedBalance: string;
}

interface PairInfo {
  token0: string;
  token1: string;
  reserve0: string;
  reserve1: string;
  formattedReserve0: string;
  formattedReserve1: string;
}

interface ContractData {
  yourToken: TokenInfo | null;
  wcro: TokenInfo | null;
  pairInfo: PairInfo | null;
  loading: boolean;
  error: string | null;
}

export const useContracts = () => {
  const { provider, account, isConnected } = useWallet();
  const [contractData, setContractData] = useState<ContractData>({
    yourToken: null,
    wcro: null,
    pairInfo: null,
    loading: false,
    error: null,
  });

  const formatTokenAmount = (amount: string, decimals: number): string => {
    if (!amount || amount === '0') return '0';
    try {
      return ethers.formatUnits(amount, decimals);
    } catch {
      return '0';
    }
  };

  const getTokenInfo = async (
    tokenAddress: string,
    provider: ethers.BrowserProvider,
    account: string
  ): Promise<TokenInfo> => {
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, provider);

    const [name, symbol, decimals, balance] = await Promise.all([
      contract.name(),
      contract.symbol(),
      contract.decimals(),
      contract.balanceOf(account)
    ]);

    return {
      name,
      symbol,
      decimals: Number(decimals),
      balance: balance.toString(),
      formattedBalance: formatTokenAmount(balance.toString(), Number(decimals))
    };
  };

  const getPairInfo = async (
    pairAddress: string,
    provider: ethers.BrowserProvider
  ): Promise<PairInfo> => {
    const contract = new ethers.Contract(pairAddress, PAIR_ABI, provider);

    const [token0, token1, reserves] = await Promise.all([
      contract.token0(),
      contract.token1(),
      contract.getReserves()
    ]);

    // Get decimals for proper formatting
    const token0Contract = new ethers.Contract(token0, ERC20_ABI, provider);
    const token1Contract = new ethers.Contract(token1, ERC20_ABI, provider);

    const [token0Decimals, token1Decimals] = await Promise.all([
      token0Contract.decimals(),
      token1Contract.decimals()
    ]);

    return {
      token0,
      token1,
      reserve0: reserves.reserve0.toString(),
      reserve1: reserves.reserve1.toString(),
      formattedReserve0: formatTokenAmount(reserves.reserve0.toString(), Number(token0Decimals)),
      formattedReserve1: formatTokenAmount(reserves.reserve1.toString(), Number(token1Decimals))
    };
  };

  const loadContractData = async () => {
    if (!provider || !account || !isConnected) return;

    setContractData(prev => ({ ...prev, loading: true, error: null }));

    try {
      const [yourTokenInfo, wcroInfo, pairInfo] = await Promise.all([
        getTokenInfo(CONTRACTS.YOUR_TOKEN, provider, account),
        getTokenInfo(CONTRACTS.WCRO, provider, account),
        getPairInfo(CONTRACTS.PAIR, provider)
      ]);

      setContractData({
        yourToken: yourTokenInfo,
        wcro: wcroInfo,
        pairInfo,
        loading: false,
        error: null
      });
    } catch (error: any) {
      console.error('Error loading contract data:', error);
      setContractData(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to load contract data'
      }));
    }
  };

  const refreshData = () => {
    loadContractData();
  };

  useEffect(() => {
    if (isConnected && provider && account) {
      loadContractData();
    }
  }, [isConnected, provider, account]);

  return {
    ...contractData,
    refreshData
  };
};