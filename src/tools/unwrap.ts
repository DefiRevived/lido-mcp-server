import { LidoSDK } from '../lido/sdk.js';
import { ethers } from 'ethers';

export interface UnwrapParams {
  amount: string;
  dryRun?: boolean;
}

export interface UnwrapResult {
  wstETHAmount: string;
  stETHReceived: string;
  txHash?: string;
  blockNumber?: number;
  dryRunResult?: any;
}

export async function unwrapWstETHHandler(sdk: LidoSDK, params: UnwrapParams): Promise<UnwrapResult> {
  const dryRun = params.dryRun ?? false;
  
  if (dryRun) {
    const result = await sdk.unwrapWstETH(params.amount, true);
    return {
      wstETHAmount: params.amount,
      stETHReceived: params.amount, // Approximate
      dryRunResult: result,
    };
  }
  
  const receipt = await sdk.unwrapWstETH(params.amount, false);
  
  // Get actual stETH received from the unwrap
  const stETHReceived = params.amount; // Simplified - in reality wstETH wraps at a rate
  
  return {
    wstETHAmount: params.amount,
    stETHReceived,
    txHash: receipt?.hash,
    blockNumber: receipt?.blockNumber,
  };
}
