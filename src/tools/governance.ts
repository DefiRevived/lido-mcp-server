import { LidoSDK } from '../lido/sdk.js';
import { ethers } from 'ethers';

export interface VoteParams {
  proposalId: string;
  support: boolean;
  votingPower?: string;
  dryRun?: boolean;
}

export interface VoteResult {
  proposalId: string;
  voted: boolean;
  support: boolean;
  votingPower?: string;
  txHash?: string;
  blockNumber?: number;
  dryRunResult?: any;
}

export async function voteOnGovernanceHandler(sdk: LidoSDK, params: VoteParams): Promise<VoteResult> {
  const dryRun = params.dryRun ?? false;
  
  if (dryRun) {
    const result = await sdk.voteOnProposal(params.proposalId, params.support, true);
    return {
      proposalId: params.proposalId,
      voted: false,
      support: params.support,
      dryRunResult: result,
    };
  }
  
  const receipt = await sdk.voteOnProposal(params.proposalId, params.support, false);
  
  return {
    proposalId: params.proposalId,
    voted: true,
    support: params.support,
    votingPower: params.votingPower,
    txHash: receipt?.hash,
    blockNumber: receipt?.blockNumber,
  };
}
