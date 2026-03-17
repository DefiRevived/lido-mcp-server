import { LidoSDK } from '../lido/sdk.js';

export interface RewardsParams {
  address: string;
  days?: number;
}

export interface RewardsResult {
  stETHRewards: string;
  wstETHRewards: string;
  apy: string;
  period: string;
}

export async function getRewardsHandler(sdk: LidoSDK, params: RewardsParams): Promise<RewardsResult> {
  const days = params.days ?? 30;
  const rewards = await sdk.getRewards(params.address, days);
  
  // Simplified - in production would query historical data
  return {
    stETHRewards: rewards.estimatedRewards,
    wstETHRewards: '0.0',
    apy: rewards.apy,
    period: rewards.period,
  };
}
