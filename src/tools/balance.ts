import { LidoSDK } from '../lido/sdk.js';
import { ethers } from 'ethers';

export interface BalanceParams {
  address: string;
}

export interface BalanceResult {
  ethBalance: string;
  stETHBalance: string;
  wstETHBalance: string;
  address: string;
}

export async function getBalanceHandler(sdk: LidoSDK, params: BalanceParams): Promise<BalanceResult> {
  const ethBalance = await sdk.getETHBalance(params.address);
  const stETHBalance = await sdk.getstETHBalance(params.address);
  const wstETHBalance = await sdk.getwstETHBalance(params.address);
  
  return {
    ethBalance: ethers.formatEther(ethBalance),
    stETHBalance: ethers.formatEther(stETHBalance),
    wstETHBalance: ethers.formatEther(wstETHBalance),
    address: params.address,
  };
}
