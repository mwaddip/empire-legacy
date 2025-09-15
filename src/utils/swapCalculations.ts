import { ethers } from 'ethers';

// Uniswap V2 constant product formula: x * y = k
// For swaps with 0.3% fee

export interface SwapCalculation {
  amountOut: string;
  formattedAmountOut: string;
  priceImpact: string;
  minimumReceived: string;
  formattedMinimumReceived: string;
  fee: string;
  formattedFee: string;
}

/**
 * Calculate output amount for exact input swap
 * Based on Uniswap V2 formula: amountOut = (amountIn * 997 * reserveOut) / (reserveIn * 1000 + amountIn * 997)
 */
export const calculateAmountOut = (
  amountIn: string,
  reserveIn: string,
  reserveOut: string
): string => {
  if (!amountIn || amountIn === '0' || !reserveIn || !reserveOut) {
    return '0';
  }

  try {
    const amountInBN = ethers.parseUnits(amountIn, 0);
    const reserveInBN = ethers.parseUnits(reserveIn, 0);
    const reserveOutBN = ethers.parseUnits(reserveOut, 0);

    // amountInWithFee = amountIn * 997
    const amountInWithFee = amountInBN * BigInt(997);

    // numerator = amountInWithFee * reserveOut
    const numerator = amountInWithFee * reserveOutBN;

    // denominator = (reserveIn * 1000) + amountInWithFee
    const denominator = (reserveInBN * BigInt(1000)) + amountInWithFee;

    // amountOut = numerator / denominator
    const amountOut = numerator / denominator;

    return amountOut.toString();
  } catch (error) {
    console.error('Error calculating amount out:', error);
    return '0';
  }
};

/**
 * Calculate input amount for exact output swap
 */
export const calculateAmountIn = (
  amountOut: string,
  reserveIn: string,
  reserveOut: string
): string => {
  if (!amountOut || amountOut === '0' || !reserveIn || !reserveOut) {
    return '0';
  }

  try {
    const amountOutBN = ethers.parseUnits(amountOut, 0);
    const reserveInBN = ethers.parseUnits(reserveIn, 0);
    const reserveOutBN = ethers.parseUnits(reserveOut, 0);

    // numerator = reserveIn * amountOut * 1000
    const numerator = reserveInBN * amountOutBN * BigInt(1000);

    // denominator = (reserveOut - amountOut) * 997
    const denominator = (reserveOutBN - amountOutBN) * BigInt(997);

    // amountIn = numerator / denominator + 1 (add 1 for rounding)
    const amountIn = (numerator / denominator) + BigInt(1);

    return amountIn.toString();
  } catch (error) {
    console.error('Error calculating amount in:', error);
    return '0';
  }
};

/**
 * Calculate price impact percentage
 */
export const calculatePriceImpact = (
  amountIn: string,
  amountOut: string,
  reserveIn: string,
  reserveOut: string
): string => {
  if (!amountIn || !amountOut || !reserveIn || !reserveOut) {
    return '0';
  }

  try {
    const amountInBN = ethers.parseUnits(amountIn, 0);
    const amountOutBN = ethers.parseUnits(amountOut, 0);
    const reserveInBN = ethers.parseUnits(reserveIn, 0);
    const reserveOutBN = ethers.parseUnits(reserveOut, 0);

    // Current price: reserveOut / reserveIn
    const currentPrice = (reserveOutBN * BigInt(10000)) / reserveInBN;

    // Execution price: amountOut / amountIn
    const executionPrice = (amountOutBN * BigInt(10000)) / amountInBN;

    // Price impact = (currentPrice - executionPrice) / currentPrice * 100
    const priceImpact = ((currentPrice - executionPrice) * BigInt(10000)) / currentPrice;

    return (Number(priceImpact) / 100).toFixed(2);
  } catch (error) {
    console.error('Error calculating price impact:', error);
    return '0';
  }
};

/**
 * Calculate minimum amount received with slippage tolerance
 */
export const calculateMinimumReceived = (
  amountOut: string,
  slippageTolerance: number
): string => {
  if (!amountOut || amountOut === '0') {
    return '0';
  }

  try {
    const amountOutBN = ethers.parseUnits(amountOut, 0);
    const slippageMultiplier = BigInt(Math.floor((100 - slippageTolerance) * 100));
    const minimum = (amountOutBN * slippageMultiplier) / BigInt(10000);

    return minimum.toString();
  } catch (error) {
    console.error('Error calculating minimum received:', error);
    return '0';
  }
};

/**
 * Calculate fee amount (0.3% of input)
 */
export const calculateFee = (amountIn: string): string => {
  if (!amountIn || amountIn === '0') {
    return '0';
  }

  try {
    const amountInBN = ethers.parseUnits(amountIn, 0);
    const fee = (amountInBN * BigInt(3)) / BigInt(1000); // 0.3%

    return fee.toString();
  } catch (error) {
    console.error('Error calculating fee:', error);
    return '0';
  }
};

/**
 * Complete swap calculation
 */
export const calculateSwap = (
  amountIn: string,
  reserveIn: string,
  reserveOut: string,
  decimalsIn: number,
  decimalsOut: number,
  slippageTolerance: number = 0.5
): SwapCalculation => {
  // Convert input to wei
  const amountInWei = ethers.parseUnits(amountIn, decimalsIn).toString();

  // Calculate amounts
  const amountOutWei = calculateAmountOut(amountInWei, reserveIn, reserveOut);
  const priceImpact = calculatePriceImpact(amountInWei, amountOutWei, reserveIn, reserveOut);
  const minimumReceivedWei = calculateMinimumReceived(amountOutWei, slippageTolerance);
  const feeWei = calculateFee(amountInWei);

  return {
    amountOut: amountOutWei,
    formattedAmountOut: ethers.formatUnits(amountOutWei, decimalsOut),
    priceImpact,
    minimumReceived: minimumReceivedWei,
    formattedMinimumReceived: ethers.formatUnits(minimumReceivedWei, decimalsOut),
    fee: feeWei,
    formattedFee: ethers.formatUnits(feeWei, decimalsIn)
  };
};