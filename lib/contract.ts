export const CIVIC_ISSUES_ABI = [
  {
    inputs: [
      { name: '_adminAddress', type: 'address' },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'issueId', type: 'uint256' },
      { indexed: true, name: 'reporter', type: 'address' },
      { indexed: false, name: 'location', type: 'string' },
      { indexed: false, name: 'description', type: 'string' },
      { indexed: false, name: 'imageHash', type: 'string' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
    ],
    name: 'IssueReported',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'issueId', type: 'uint256' },
      { indexed: false, name: 'newStatus', type: 'string' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
    ],
    name: 'IssueStatusUpdated',
    type: 'event',
  },
  {
    inputs: [],
    name: 'adminAddress',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'issueCount',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_id', type: 'uint256' }],
    name: 'getIssue',
    outputs: [
      { name: '', type: 'uint256' },
      { name: '', type: 'address' },
      { name: '', type: 'string' },
      { name: '', type: 'string' },
      { name: '', type: 'string' },
      { name: '', type: 'string' },
      { name: '', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: '_location', type: 'string' },
      { name: '_description', type: 'string' },
      { name: '_imageHash', type: 'string' },
    ],
    name: 'reportIssue',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_issueId', type: 'uint256' },
      { name: '_newStatus', type: 'string' },
    ],
    name: 'updateIssueStatus',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const

// Contract addresses (update these with your deployed contract addresses)
export const CONTRACT_ADDRESSES = {
  mainnet: '0x0000000000000000000000000000000000000000',
  polygon: '0x0000000000000000000000000000000000000000',
  sepolia: '0x0000000000000000000000000000000000000000',
} as const

export type IssueStatus = 'Reported' | 'Under Review' | 'In Progress' | 'Resolved' | 'Rejected'
