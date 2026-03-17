import { LidoSDK } from '../lido/sdk.js';
import { ethers } from 'ethers';

export interface UnstakeParams {
  amount: string;
  recipient?: string;
  dryRun?: boolean;
}

export interface UnstakeResult {
  requestId?: string;
  stETHAmount: string;
  expectedETH: string;
  unbondingPeriod: string;
  txHash?: string;
  blockNumber?: number;
  dryRunResult?: any;
}

export async function unstakeStETHHandler(sdk: LidoSDK, params: UnstakeParams): Promise<UnstakeResult> {
  const dryRun = params.dryRun ?? false;
  
  if (dryRun) {
    const result = await sdk.unstakeStETH(params.amount, true);
    return {
      stETHAmount: params.amount,
      expectedETH: params.amount, // Approximate - actual depends on queue
      unbondingPeriod: result.unbondingPeriod,
      dryRunResult: result.receipt,
    };
  }
  
  const result = await sdk.unstakeStETH(params.amount, false);
  
  return {
    requestId: result.requestId.toString(),
    stETHAmount: params.amount,
    expectedETH: params.amount,
    unbondingPeriod: result.unbondingPeriod,
    txHash: result.receipt?.hash,
    blockNumber: result.receipt?.blockNumber,
  };
}
