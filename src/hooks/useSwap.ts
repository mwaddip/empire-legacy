import { useState } from 'react';
import { ethers } from 'ethers';
import { useWallet } from './useWallet';
import { CONTRACTS } from '../config/networks';
import { ERC20_ABI } from '../contracts/ERC20';
import { ROUTER_ABI } from '../contracts/Router';

interface SwapParams {
  inputTokenAddress: string;
  outputTokenAddress: string;
  amountIn: string;
  amountOutMin: string;
  inputDecimals: number;
  outputDecimals: number;
}

interface TransactionState {
  isApproving: boolean;
  isSwapping: boolean;
  approvalTxHash: string | null;
  swapTxHash: string | null;
  error: string | null;
  success: boolean;
}

export const useSwap = () => {
  const { signer, account } = useWallet();
  const [txState, setTxState] = useState<TransactionState>({
    isApproving: false,
    isSwapping: false,
    approvalTxHash: null,
    swapTxHash: null,
    error: null,
    success: false,
  });

  const resetState = () => {
    setTxState({
      isApproving: false,
      isSwapping: false,
      approvalTxHash: null,
      swapTxHash: null,
      error: null,
      success: false,
    });
  };

  const checkAllowance = async (
    tokenAddress: string,
    ownerAddress: string,
    spenderAddress: string
  ): Promise<string> => {
    if (!signer) throw new Error('No signer available');

    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
    const allowance = await tokenContract.allowance(ownerAddress, spenderAddress);
    return allowance.toString();
  };

  const approveToken = async (
    tokenAddress: string,
    spenderAddress: string,
    amount: string
  ): Promise<string> => {
    if (!signer || !account) throw new Error('Wallet not connected');

    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);

    // Use maximum uint256 for unlimited approval (common practice)
    const approvalAmount = ethers.MaxUint256;

    const tx = await tokenContract.approve(spenderAddress, approvalAmount);
    return tx.hash;
  };

  const executeSwap = async (params: SwapParams): Promise<void> => {
    if (!signer || !account) {
      throw new Error('Wallet not connected');
    }

    resetState();

    try {
      const {
        inputTokenAddress,
        outputTokenAddress,
        amountIn,
        amountOutMin,
        inputDecimals
      } = params;

      // Convert input amount to wei
      const amountInWei = ethers.parseUnits(amountIn, inputDecimals);
      const amountOutMinWei = ethers.parseUnits(amountOutMin, params.outputDecimals);

      // Check if we need approval (skip for ETH/CRO swaps)
      const needsApproval = inputTokenAddress.toLowerCase() !== CONTRACTS.WCRO.toLowerCase();

      if (needsApproval) {
        // Check current allowance
        const currentAllowance = await checkAllowance(
          inputTokenAddress,
          account,
          CONTRACTS.EMPIRE_ROUTER
        );

        if (BigInt(currentAllowance) < amountInWei) {
          setTxState(prev => ({ ...prev, isApproving: true }));

          // Approve tokens
          const approvalTxHash = await approveToken(
            inputTokenAddress,
            CONTRACTS.EMPIRE_ROUTER,
            amountInWei.toString()
          );

          setTxState(prev => ({ ...prev, approvalTxHash }));

          // Wait for approval confirmation
          const provider = signer.provider;
          if (provider) {
            await provider.waitForTransaction(approvalTxHash);
          }

          setTxState(prev => ({ ...prev, isApproving: false }));
        }
      }

      // Execute swap
      setTxState(prev => ({ ...prev, isSwapping: true }));

      const routerContract = new ethers.Contract(CONTRACTS.EMPIRE_ROUTER, ROUTER_ABI, signer);

      // Create swap path
      const path = [inputTokenAddress, outputTokenAddress];

      // Set deadline (20 minutes from now)
      const deadline = Math.floor(Date.now() / 1000) + 1200;

      let swapTx;

      if (inputTokenAddress.toLowerCase() === CONTRACTS.WCRO.toLowerCase()) {
        // Swapping WCRO for tokens
        swapTx = await routerContract.swapExactTokensForTokens(
          amountInWei,
          amountOutMinWei,
          path,
          account,
          deadline
        );
      } else if (outputTokenAddress.toLowerCase() === CONTRACTS.WCRO.toLowerCase()) {
        // Swapping tokens for WCRO
        swapTx = await routerContract.swapExactTokensForTokens(
          amountInWei,
          amountOutMinWei,
          path,
          account,
          deadline
        );
      } else {
        // Token to token swap (through WCRO)
        const pathWithWCRO = [inputTokenAddress, CONTRACTS.WCRO, outputTokenAddress];
        swapTx = await routerContract.swapExactTokensForTokens(
          amountInWei,
          amountOutMinWei,
          pathWithWCRO,
          account,
          deadline
        );
      }

      setTxState(prev => ({ ...prev, swapTxHash: swapTx.hash }));

      // Wait for transaction confirmation
      const provider = signer.provider;
      if (provider) {
        await provider.waitForTransaction(swapTx.hash);
      }

      setTxState(prev => ({
        ...prev,
        isSwapping: false,
        success: true
      }));

    } catch (error: any) {
      console.error('Swap execution error:', error);

      let errorMessage = 'Swap failed';

      if (error.code === 'ACTION_REJECTED') {
        errorMessage = 'Transaction rejected by user';
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'Insufficient funds for transaction';
      } else if (error.message?.includes('slippage')) {
        errorMessage = 'Price moved too much - increase slippage tolerance';
      } else if (error.message?.includes('INSUFFICIENT_OUTPUT_AMOUNT')) {
        errorMessage = 'Insufficient output amount - increase slippage tolerance';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setTxState(prev => ({
        ...prev,
        isApproving: false,
        isSwapping: false,
        error: errorMessage
      }));
    }
  };

  const isTransacting = txState.isApproving || txState.isSwapping;

  return {
    executeSwap,
    resetState,
    isTransacting,
    ...txState
  };
};