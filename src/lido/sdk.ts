import { ethers, Provider, JsonRpcProvider, Contract } from 'ethers';
import { 
  getAddresses, 
  STETH_ABI, 
  WSTETH_ABI, 
  WITHDRAWAL_QUEUE_ABI,
  ARAGON_VOTING_ABI,
  ContractAddresses 
} from './addresses.js';

export interface LidoConfig {
  network: 'mainnet' | 'holesky';
  rpcUrl: string;
  privateKey?: string;
}

export interface UnstakeResult {
  receipt?: any;
  requestId: number;
  unbondingPeriod: string;
}

export class LidoSDK {
  private provider: Provider;
  private wallet?: ethers.Wallet;
  private addresses: ContractAddresses;
  private stETH: Contract;
  private wstETH: Contract;
  private withdrawalQueue: Contract;
  private aragonVoting: Contract;

  constructor(config: LidoConfig) {
    this.provider = new JsonRpcProvider(config.rpcUrl);
    this.addresses = getAddresses(config.network);
    
    // Initialize contracts
    this.stETH = new Contract(this.addresses.stETH, STETH_ABI, this.provider);
    this.wstETH = new Contract(this.addresses.wstETH, WSTETH_ABI, this.provider);
    this.withdrawalQueue = new Contract(this.addresses.withdrawalQueue, WITHDRAWAL_QUEUE_ABI, this.provider);
    this.aragonVoting = new Contract(this.addresses.lidoDAO, ARAGON_VOTING_ABI, this.provider);
    
    if (config.privateKey) {
      this.wallet = new ethers.Wallet(config.privateKey, this.provider);
      // Re-initialize contracts with wallet as signer
      this.stETH = this.stETH.connect(this.wallet) as Contract;
      this.wstETH = this.wstETH.connect(this.wallet) as Contract;
      this.withdrawalQueue = this.withdrawalQueue.connect(this.wallet) as Contract;
      this.aragonVoting = this.aragonVoting.connect(this.wallet) as Contract;
    }
  }

  // Balance queries
  async getETHBalance(address: string): Promise<bigint> {
    return await this.provider.getBalance(address);
  }

  async getstETHBalance(address: string): Promise<bigint> {
    return await this.stETH.balanceOf(address);
  }

  async getwstETHBalance(address: string): Promise<bigint> {
    return await this.wstETH.balanceOf(address);
  }

  // Staking operations
  async stakeETH(amount: string, recipient?: string, dryRun: boolean = false) {
    const amountWei = ethers.parseEther(amount);
    const txData = this.stETH.interface.encodeFunctionData('submit', [recipient ?? ethers.ZeroAddress]);
    
    if (dryRun) {
      return this.dryRun({
        to: this.addresses.stETH,
        data: txData,
        value: amountWei.toString(),
        from: this.wallet?.address ?? '0x0',
      });
    }
    
    const tx = await this.stETH.submit(recipient ?? ethers.ZeroAddress, { value: amountWei });
    return await tx.wait();
  }

  // Wrap/unwrap operations
  async wrapStETH(amount: string, dryRun: boolean = false) {
    const amountWei = ethers.parseEther(amount);
    const txData = this.wstETH.interface.encodeFunctionData('wrap', [amountWei]);
    
    if (dryRun) {
      return this.dryRun({
        to: this.addresses.wstETH,
        data: txData,
        from: this.wallet?.address ?? '0x0',
      });
    }
    
    // First approve
    const approveTx = await this.stETH.approve(this.addresses.wstETH, amountWei);
    await approveTx.wait();
    
    const wrapTx = await this.wstETH.wrap(amountWei);
    return await wrapTx.wait();
  }

  async unwrapWstETH(amount: string, dryRun: boolean = false) {
    const amountWei = ethers.parseEther(amount);
    const txData = this.wstETH.interface.encodeFunctionData('unwrap', [amountWei]);
    
    if (dryRun) {
      return this.dryRun({
        to: this.addresses.wstETH,
        data: txData,
        from: this.wallet?.address ?? '0x0',
      });
    }
    
    const unwrapTx = await this.wstETH.unwrap(amountWei);
    return await unwrapTx.wait();
  }

  // Withdrawal operations
  async unstakeStETH(amount: string, dryRun: boolean = false): Promise<UnstakeResult> {
    const amountWei = ethers.parseEther(amount);
    const txData = this.withdrawalQueue.interface.encodeFunctionData('requestWithdrawals', [[amountWei], this.wallet?.address ?? ethers.ZeroAddress]);
    
    if (dryRun) {
      const dryRunResult = await this.dryRun({
        to: this.addresses.withdrawalQueue,
        data: txData,
        from: this.wallet?.address ?? '0x0',
      });
      return {
        requestId: 0,
        unbondingPeriod: '7 days',
        receipt: dryRunResult,
      };
    }
    
    // First approve withdrawal queue to spend stETH
    const approveTx = await this.stETH.approve(this.addresses.withdrawalQueue, amountWei);
    await approveTx.wait();
    
    const requestTx = await this.withdrawalQueue.requestWithdrawals([amountWei], this.wallet?.address ?? ethers.ZeroAddress);
    const receipt = await requestTx.wait();
    
    // Parse request ID from event
    const event = receipt?.logs.find((log: any) => {
      try {
        const parsed = this.withdrawalQueue.interface.parseLog(log);
        return parsed?.name === 'WithdrawalRequested';
      } catch {
        return false;
      }
    });
    
    const requestId = event ? parseInt(event.topics[1].toString()) : 0;
    
    return {
      receipt,
      requestId,
      unbondingPeriod: '7 days', // Approximate
    };
  }

  // Governance voting
  async voteOnProposal(proposalId: string, support: boolean, dryRun: boolean = false) {
    const voteId = BigInt(proposalId);
    const txData = this.aragonVoting.interface.encodeFunctionData('vote', [voteId, support, false]);
    
    if (dryRun) {
      return this.dryRun({
        to: this.addresses.lidoDAO,
        data: txData,
        from: this.wallet?.address ?? '0x0',
      });
    }
    
    const voteTx = await this.aragonVoting.vote(voteId, support, false);
    return await voteTx.wait();
  }

  // Dry run simulation
  async dryRun(tx: { to: string; data: string; value?: string; from: string }) {
    try {
      const result = await this.provider.call({
        to: tx.to,
        data: tx.data,
        value: tx.value,
        from: tx.from,
      });
      
      const gasUsed = await this.provider.estimateGas({
        to: tx.to,
        data: tx.data,
        value: tx.value,
        from: tx.from,
      });
      
      // Check for revert signature (0x08c379a0 = Error(string))
      const isRevert = result.startsWith('0x08c379a0');
      
      return {
        success: !isRevert,
        gasUsed: gasUsed.toString(),
        returnValue: result,
        revertReason: isRevert ? this.decodeRevert(result) : null,
      };
    } catch (error: any) {
      return {
        success: false,
        gasUsed: '0',
        returnValue: '0x',
        revertReason: error.message ?? 'Unknown error',
      };
    }
  }

  private decodeRevert(data: string): string {
    // Simple revert reason decoding
    if (data.startsWith('0x08c379a0')) {
      // Error(string)
      try {
        const reason = ethers.AbiCoder.defaultAbiCoder().decode(['string'], '0x' + data.slice(10))[0];
        return reason;
      } catch {
        return 'Reverted';
      }
    }
    return 'Reverted';
  }

  // Rewards calculation
  async getRewards(address: string, days: number = 30) {
    const currentBalance = await this.getstETHBalance(address);
    
    // For rewards, we'd need historical data - simplified version returns current balance
    // In production, you'd query The Graph or archive node for historical balance
    const apy = '3.5%'; // Current Lido APY
    
    return {
      currentBalance: ethers.formatEther(currentBalance),
      apy,
      period: `${days} days`,
      estimatedRewards: '0.0', // Would need historical data
    };
  }
}
