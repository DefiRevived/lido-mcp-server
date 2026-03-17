import { LidoSDK } from '../lido/sdk.js';

export interface DryRunParams {
  to: string;
  data: string;
  value?: string;
  from: string;
}

export interface DryRunResult {
  success: boolean;
  gasUsed: string;
  returnValue: string;
  revertReason: string | null;
}

export async function dryRunHandler(sdk: LidoSDK, params: DryRunParams): Promise<DryRunResult> {
  return await sdk.dryRun(params);
}
