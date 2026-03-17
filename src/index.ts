import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import express, { Request, Response } from 'express';
import cors from 'cors';
import { LidoSDK } from './lido/sdk.js';
import { stakeETHHandler } from './tools/stake.js';
import { unstakeStETHHandler } from './tools/unstake.js';
import { wrapStETHHandler } from './tools/wrap.js';
import { unwrapWstETHHandler } from './tools/unwrap.js';
import { getBalanceHandler } from './tools/balance.js';
import { getRewardsHandler } from './tools/rewards.js';
import { voteOnGovernanceHandler } from './tools/governance.js';
import { dryRunHandler } from './tools/dryRun.js';

// Configuration
const PORT = process.env.PORT || 3000;
const NETWORK = process.env.NETWORK || 'holesky';
const RPC_URL = process.env.RPC_URL || 'https://ethereum-holesky-rpc.publicnode.com';
const PRIVATE_KEY = process.env.PRIVATE_KEY;

// Initialize Lido SDK
const sdk = new LidoSDK({
  network: NETWORK as 'mainnet' | 'holesky',
  rpcUrl: RPC_URL,
  privateKey: PRIVATE_KEY,
});

// Initialize MCP server
const server = new Server(
  {
    name: 'lido-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tool handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'stake_eth',
        description: 'Stake ETH to receive stETH (rebasing token). Supports dry_run for simulation.',
        inputSchema: {
          type: 'object',
          properties: {
            amount: {
              type: 'string',
              description: 'ETH amount to stake (e.g., "1.5")',
            },
            recipient: {
              type: 'string',
              description: 'Optional recipient address (defaults to tx sender)',
            },
            dryRun: {
              type: 'boolean',
              description: 'If true, simulate without broadcasting',
            },
          },
          required: ['amount'],
        },
      },
      {
        name: 'unstake_steth',
        description: 'Unstake stETH via withdrawal queue (returns ETH after ~7 day unbonding). Supports dry_run.',
        inputSchema: {
          type: 'object',
          properties: {
            amount: {
              type: 'string',
              description: 'stETH amount to unstake',
            },
            recipient: {
              type: 'string',
              description: 'Optional recipient address',
            },
            dryRun: {
              type: 'boolean',
              description: 'If true, simulate without broadcasting',
            },
          },
          required: ['amount'],
        },
      },
      {
        name: 'wrap_steth',
        description: 'Wrap stETH (rebasing) to wstETH (non-rebasing, wrapped). Supports dry_run.',
        inputSchema: {
          type: 'object',
          properties: {
            amount: {
              type: 'string',
              description: 'stETH amount to wrap',
            },
            dryRun: {
              type: 'boolean',
              description: 'If true, simulate without broadcasting',
            },
          },
          required: ['amount'],
        },
      },
      {
        name: 'unwrap_wsteth',
        description: 'Unwrap wstETH to stETH. Supports dry_run.',
        inputSchema: {
          type: 'object',
          properties: {
            amount: {
              type: 'string',
              description: 'wstETH amount to unwrap',
            },
            dryRun: {
              type: 'boolean',
              description: 'If true, simulate without broadcasting',
            },
          },
          required: ['amount'],
        },
      },
      {
        name: 'get_balance',
        description: 'Query ETH, stETH, and wstETH balances for an address',
        inputSchema: {
          type: 'object',
          properties: {
            address: {
              type: 'string',
              description: 'Ethereum address to query',
            },
          },
          required: ['address'],
        },
      },
      {
        name: 'get_rewards',
        description: 'Calculate accrued staking rewards for an address',
        inputSchema: {
          type: 'object',
          properties: {
            address: {
              type: 'string',
              description: 'Ethereum address',
            },
            days: {
              type: 'number',
              description: 'Period in days (default: 30)',
            },
          },
          required: ['address'],
        },
      },
      {
        name: 'vote_on_governance',
        description: 'Vote on Lido DAO governance proposal (Aragon). Supports dry_run.',
        inputSchema: {
          type: 'object',
          properties: {
            proposalId: {
              type: 'string',
              description: 'Governance proposal ID',
            },
            support: {
              type: 'boolean',
              description: 'true = yes, false = no',
            },
            votingPower: {
              type: 'string',
              description: 'Optional voting power amount',
            },
            dryRun: {
              type: 'boolean',
              description: 'If true, simulate without broadcasting',
            },
          },
          required: ['proposalId', 'support'],
        },
      },
      {
        name: 'dry_run',
        description: 'Simulate any transaction without broadcasting',
        inputSchema: {
          type: 'object',
          properties: {
            to: {
              type: 'string',
              description: 'Contract address',
            },
            data: {
              type: 'string',
              description: 'Calldata hex string',
            },
            value: {
              type: 'string',
              description: 'ETH value (optional)',
            },
            from: {
              type: 'string',
              description: 'Sender address',
            },
          },
          required: ['to', 'data', 'from'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case 'stake_eth':
        const stakeResult = await stakeETHHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(stakeResult, null, 2) }],
        };
      
      case 'unstake_steth':
        const unstakeResult = await unstakeStETHHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(unstakeResult, null, 2) }],
        };
      
      case 'wrap_steth':
        const wrapResult = await wrapStETHHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(wrapResult, null, 2) }],
        };
      
      case 'unwrap_wsteth':
        const unwrapResult = await unwrapWstETHHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(unwrapResult, null, 2) }],
        };
      
      case 'get_balance':
        const balanceResult = await getBalanceHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(balanceResult, null, 2) }],
        };
      
      case 'get_rewards':
        const rewardsResult = await getRewardsHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(rewardsResult, null, 2) }],
        };
      
      case 'vote_on_governance':
        const voteResult = await voteOnGovernanceHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(voteResult, null, 2) }],
        };
      
      case 'dry_run':
        const dryRunResult = await dryRunHandler(sdk, args as any);
        return {
          content: [{ type: 'text', text: JSON.stringify(dryRunResult, null, 2) }],
        };
      
      default:
        return {
          content: [{ type: 'text', text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }
  } catch (error: any) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

// Express server for SSE transport
const app = express();
app.use(cors());
app.use(express.json());

let transport: SSEServerTransport | null = null;

// SSE endpoint
app.get('/sse', async (req: Request, res: Response) => {
  transport = new SSEServerTransport('/message', res);
  await server.connect(transport);
});

// Message endpoint
app.post('/message', async (req: Request, res: Response) => {
  if (transport) {
    await transport.handlePostMessage(req, res);
  } else {
    res.status(500).json({ error: 'Transport not initialized' });
  }
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', network: NETWORK, port: PORT });
});

// Start server
app.listen(PORT, () => {
  console.log(`Lido MCP Server running on port ${PORT}`);
  console.log(`Network: ${NETWORK}`);
  console.log(`SSE endpoint: http://localhost:${PORT}/sse`);
  console.log(`Message endpoint: http://localhost:${PORT}/message`);
});
