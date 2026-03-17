import { LidoSDK } from '../lido/sdk.js';
import { ethers } from 'ethers';

export interface StakeParams {
  amount: string;
  recipient?: string;
  dryRun?: boolean;
}

export interface StakeResult {
  stakedAmount: string;
  stETHReceived: string;
  txHash?: string;
  blockNumber?: number;
  dryRunResult?: any;
}

export async function stakeETHHandler(sdk: LidoSDK, params: StakeParams): Promise<StakeResult> {
  const amount = params.amount;
  const dryRun = params.dryRun ?? false;
  
  if (parseFloat(amount) <= 0) {
    throw new Error('Amount must be greater than 0');
  }
  
  if (dryRun) {
    const result = await sdk.stakeETH(amount, params.recipient, true);
    return {
      stakedAmount: amount,
      stETHReceived: amount, // stETH is 1:1 on stake
      dryRunResult: result,
    };
  }
  
  const receipt = await sdk.stakeETH(amount, params.recipient, false);
  
  return {
    stakedAmount: amount,
    stETHReceived: amount,
    txHash: receipt?.hash,
    blockNumber: receipt?.blockNumber,
  };
}
