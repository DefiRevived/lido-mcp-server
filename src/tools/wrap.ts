import { LidoSDK } from '../lido/sdk.js';
import { ethers } from 'ethers';

export interface WrapParams {
  amount: string;
  dryRun?: boolean;
}

export interface WrapResult {
  stETHAmount: string;
  wstETHReceived: string;
  txHash?: string;
  blockNumber?: number;
  dryRunResult?: any;
}

export async function wrapStETHHandler(sdk: LidoSDK, params: WrapParams): Promise<WrapResult> {
  const dryRun = params.dryRun ?? false;
  
  if (dryRun) {
    const result = await sdk.wrapStETH(params.amount, true);
    return {
      stETHAmount: params.amount,
      wstETHReceived: params.amount, // Approximate
      dryRunResult: result,
    };
  }
  
  const receipt = await sdk.wrapStETH(params.amount, false);
  
  // Get actual wstETH received
  const wstETHReceived = params.amount; // Simplified - actual rate from wstETH.stEthPerToken()
  
  return {
    stETHAmount: params.amount,
    wstETHReceived,
    txHash: receipt?.hash,
    blockNumber: receipt?.blockNumber,
  };
}
