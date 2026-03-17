// Contract addresses for Lido ecosystem
// Mainnet and Holesky testnet

export interface ContractAddresses {
  stETH: string;
  wstETH: string;
  withdrawalQueue: string;
  lidoDAO: string;
}

export const MAINNET_ADDRESSES: ContractAddresses = {
  stETH: '0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84',
  wstETH: '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
  withdrawalQueue: '0x889edC2eDab5f40e902b864aD4d7AdE5E42c52D9',
  lidoDAO: '0x2e59A20f205bB85a89C53f1936454680651E618e',
};

export const HOLESKY_ADDRESSES: ContractAddresses = {
  stETH: '0x3e01Fe8c67D60E9387D1A6f4A6a6d01d80C1e607',
  wstETH: '0x25f746BB206043ed99BbE747fB5c2fE79A0f9223',
  withdrawalQueue: '0x07495387A3C19A04f0d83E66879d4c0e87E42aEf',
  lidoDAO: '0x0', // Aragon governance may differ on testnet
};

export function getAddresses(network: 'mainnet' | 'holesky'): ContractAddresses {
  return network === 'mainnet' ? MAINNET_ADDRESSES : HOLESKY_ADDRESSES;
}

// ABI fragments for key contracts
export const STETH_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function totalSupply() view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
];

export const WSTETH_ABI = [
  'function balanceOf(address account) view returns (uint256)',
  'function wrap(uint256 _stETHAmount) returns (uint256)',
  'function unwrap(uint256 _wstETHAmount) returns (uint256)',
  'function stEthPerToken() view returns (uint256)',
  'function wstETHByStETH(uint256 _stETHAmount) view returns (uint256)',
];

export const WITHDRAWAL_QUEUE_ABI = [
  'function requestWithdrawals(uint256[] _amounts, address _owner) returns (uint256[] _requestIds)',
  'function claimWithdrawals(uint256[] _requestIds) returns (uint256[] _amounts)',
  'function getWithdrawalStatus(uint256[] _requestIds) returns (tuple(uint256 amount, uint256 claimed, bool isClaimed))',
];

export const ARAGON_VOTING_ABI = [
  'function vote(uint256 _voteId, bool _supports, bool _executesIfDecided) returns (uint256 _votingState)',
  'function getVote(uint256 _voteId) returns (tuple(bool executed, bool supports, uint64 startDate, uint64 endDate))',
];
