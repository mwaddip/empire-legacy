import React, { useState, useEffect, useMemo } from 'react';
import { useWallet } from '../hooks/useWallet';
import { useContracts } from '../hooks/useContracts';
import { useSwap } from '../hooks/useSwap';
import TokenInput from './TokenInput';
import TransactionStatus from './TransactionStatus';
import { calculateSwap } from '../utils/swapCalculations';
import { CONTRACTS } from '../config/networks';

const SwapInterface: React.FC = () => {
  const { isConnected } = useWallet();
  const { yourToken, wcro, pairInfo, loading, refreshData } = useContracts();
  const {
    executeSwap,
    resetState,
    isTransacting,
    isApproving,
    isSwapping,
    approvalTxHash,
    swapTxHash,
    error,
    success
  } = useSwap();

  const [inputAmount, setInputAmount] = useState('');
  const [slippageTolerance, setSlippageTolerance] = useState(0.5);
  const [swapDirection, setSwapDirection] = useState<'tokenToWCRO' | 'wcroToToken'>('tokenToWCRO');

  // Determine token order in pair for reserves
  const { tokenAInfo, tokenBInfo, reserveA, reserveB, yourTokenReserve, wcroReserve } = useMemo(() => {
    if (!yourToken || !wcro || !pairInfo) {
      return {
        tokenAInfo: null,
        tokenBInfo: null,
        reserveA: '0',
        reserveB: '0',
        yourTokenReserve: '0',
        wcroReserve: '0'
      };
    }

    // Check which token is token0 in the pair
    const yourTokenIsToken0 = pairInfo.token0.toLowerCase() === CONTRACTS.YOUR_TOKEN.toLowerCase();

    // Debug info for development
    if (process.env.NODE_ENV === 'development') {
      console.log('Pair Debug:', {
        token0: pairInfo.token0,
        token1: pairInfo.token1,
        yourToken: CONTRACTS.YOUR_TOKEN,
        wcro: CONTRACTS.WCRO,
        yourTokenIsToken0,
        reserve0: pairInfo.reserve0,
        reserve1: pairInfo.reserve1
      });
    }

    if (yourTokenIsToken0) {
      return {
        tokenAInfo: yourToken,
        tokenBInfo: wcro,
        reserveA: pairInfo.reserve0,
        reserveB: pairInfo.reserve1,
        yourTokenReserve: pairInfo.reserve0,
        wcroReserve: pairInfo.reserve1
      };
    } else {
      return {
        tokenAInfo: wcro,
        tokenBInfo: yourToken,
        reserveA: pairInfo.reserve1,
        reserveB: pairInfo.reserve0,
        yourTokenReserve: pairInfo.reserve1,
        wcroReserve: pairInfo.reserve0
      };
    }
  }, [yourToken, wcro, pairInfo]);

  // Calculate swap amounts
  const swapCalculation = useMemo(() => {
    if (!inputAmount || !yourToken || !wcro || !yourTokenReserve || !wcroReserve || inputAmount === '0') {
      return null;
    }

    try {
      if (process.env.NODE_ENV === 'development') {
        console.log('Swap Calculation Debug:', {
          inputAmount,
          swapDirection,
          yourTokenReserve,
          wcroReserve,
          yourTokenDecimals: yourToken.decimals,
          wcroDecimals: wcro.decimals
        });
      }

      if (swapDirection === 'tokenToWCRO') {
        // Your token -> WCRO
        return calculateSwap(
          inputAmount,
          yourTokenReserve, // input reserve (your token)
          wcroReserve, // output reserve (wcro)
          yourToken.decimals, // input decimals
          wcro.decimals, // output decimals
          slippageTolerance
        );
      } else {
        // WCRO -> Your token
        return calculateSwap(
          inputAmount,
          wcroReserve, // input reserve (wcro)
          yourTokenReserve, // output reserve (your token)
          wcro.decimals, // input decimals
          yourToken.decimals, // output decimals
          slippageTolerance
        );
      }
    } catch (error) {
      console.error('Error calculating swap:', error);
      return null;
    }
  }, [inputAmount, yourToken, wcro, yourTokenReserve, wcroReserve, slippageTolerance, swapDirection]);

  const handleSwapDirectionToggle = () => {
    setSwapDirection(prev => prev === 'tokenToWCRO' ? 'wcroToToken' : 'tokenToWCRO');
    setInputAmount('');
  };

  const getInputToken = () => {
    return swapDirection === 'tokenToWCRO' ? yourToken : wcro;
  };

  const getOutputToken = () => {
    return swapDirection === 'tokenToWCRO' ? wcro : yourToken;
  };

  const handleSwapExecution = async () => {
    if (!swapCalculation || !inputAmount || !yourToken || !wcro) {
      return;
    }

    const inputToken = getInputToken();
    const outputToken = getOutputToken();

    if (!inputToken || !outputToken) {
      return;
    }

    try {
      await executeSwap({
        inputTokenAddress: swapDirection === 'tokenToWCRO' ? CONTRACTS.YOUR_TOKEN : CONTRACTS.WCRO,
        outputTokenAddress: swapDirection === 'tokenToWCRO' ? CONTRACTS.WCRO : CONTRACTS.YOUR_TOKEN,
        amountIn: inputAmount,
        amountOutMin: swapCalculation.formattedMinimumReceived,
        inputDecimals: inputToken.decimals,
        outputDecimals: outputToken.decimals
      });

      // Refresh balances after successful swap
      if (success) {
        setTimeout(() => {
          refreshData();
          setInputAmount('');
        }, 2000);
      }
    } catch (error) {
      console.error('Swap execution failed:', error);
    }
  };

  const handleTransactionClose = () => {
    resetState();
    if (success) {
      refreshData();
      setInputAmount('');
    }
  };

  if (!isConnected) {
    return (
      <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', margin: '20px' }}>
        <h3>Swap Interface</h3>
        <p>Please connect your wallet to start trading.</p>
      </div>
    );
  }

  if (loading || !yourToken || !wcro) {
    return (
      <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', margin: '20px' }}>
        <h3>Swap Interface</h3>
        <p>Loading token information...</p>
      </div>
    );
  }

  const inputToken = getInputToken();
  const outputToken = getOutputToken();

  return (
    <div style={{
      padding: '24px',
      border: '1px solid #e1e5e9',
      borderRadius: '16px',
      margin: '20px',
      backgroundColor: 'white'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>Swap</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px', color: '#6c757d' }}>Slippage:</span>
          <select
            value={slippageTolerance}
            onChange={(e) => setSlippageTolerance(Number(e.target.value))}
            style={{
              padding: '4px 8px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
          >
            <option value={0.1}>0.1%</option>
            <option value={0.5}>0.5%</option>
            <option value={1.0}>1.0%</option>
            <option value={3.0}>3.0%</option>
          </select>
        </div>
      </div>

      <div style={{ position: 'relative' }}>
        {/* Input Token */}
        <TokenInput
          label="From"
          tokenSymbol={inputToken!.symbol}
          tokenName={inputToken!.name}
          balance={inputToken!.formattedBalance}
          value={inputAmount}
          onChange={setInputAmount}
          showMaxButton={true}
        />

        {/* Swap Direction Button */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          margin: '12px 0',
          position: 'relative',
          zIndex: 1
        }}>
          <button
            onClick={handleSwapDirectionToggle}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ↕️
          </button>
        </div>

        {/* Output Token */}
        <TokenInput
          label="To (estimated)"
          tokenSymbol={outputToken!.symbol}
          tokenName={outputToken!.name}
          balance={outputToken!.formattedBalance}
          value={swapCalculation ? swapCalculation.formattedAmountOut : '0'}
          onChange={() => {}} // readonly
          readonly={true}
        />
      </div>

      {/* Swap Details */}
      {swapCalculation && inputAmount && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Price Impact:</span>
            <span style={{ color: parseFloat(swapCalculation.priceImpact) > 5 ? '#dc3545' : '#28a745' }}>
              {swapCalculation.priceImpact}%
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Minimum Received:</span>
            <span>{parseFloat(swapCalculation.formattedMinimumReceived).toFixed(6)} {outputToken!.symbol}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Trading Fee:</span>
            <span>{parseFloat(swapCalculation.formattedFee).toFixed(6)} {inputToken!.symbol}</span>
          </div>
        </div>
      )}

      {/* Swap Button */}
      <button
        onClick={handleSwapExecution}
        disabled={!inputAmount || !swapCalculation || loading || isTransacting}
        style={{
          width: '100%',
          padding: '16px',
          marginTop: '16px',
          backgroundColor: (!inputAmount || !swapCalculation || isTransacting) ? '#6c757d' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: (!inputAmount || !swapCalculation || isTransacting) ? 'not-allowed' : 'pointer'
        }}
      >
        {!inputAmount
          ? 'Enter an amount'
          : isTransacting
            ? 'Transaction in progress...'
            : `Swap ${inputToken!.symbol} for ${outputToken!.symbol}`
        }
      </button>

      {/* Transaction Status Modal */}
      <TransactionStatus
        isApproving={isApproving}
        isSwapping={isSwapping}
        approvalTxHash={approvalTxHash}
        swapTxHash={swapTxHash}
        error={error}
        success={success}
        onClose={handleTransactionClose}
      />
    </div>
  );
};

export default SwapInterface;