import React, { useState } from 'react';
import { parseUnits } from 'viem';
import toast from 'react-hot-toast';

interface TokenTransferProps {
  smartAccount: any;
  walletAddress: string | null;
  disabled: boolean;
}

const TokenTransfer: React.FC<TokenTransferProps> = ({ 
  smartAccount, 
  walletAddress, 
  disabled 
}) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<'pending' | 'success' | 'failed' | null>(null);

  const usdcAddress = process.env.REACT_APP_USDC_CONTRACT_ADDRESS as `0x${string}`;

  // ERC20 transfer function ABI (for reference)
  // const transferABI = {
  //   name: 'transfer',
  //   type: 'function',
  //   inputs: [
  //     { name: 'to', type: 'address' },
  //     { name: 'amount', type: 'uint256' }
  //   ],
  //   outputs: [{ name: '', type: 'bool' }],
  //   stateMutability: 'nonpayable'
  // };

  const handleTransfer = async () => {
    if (!smartAccount || !recipient || !amount) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!walletAddress) {
      toast.error('Wallet not ready');
      return;
    }

    setIsTransferring(true);
    setTxStatus('pending');
    setLastTxHash(null);

    try {
      // Parse amount (assuming USDC has 6 decimals)
      const parsedAmount = parseUnits(amount, 6);

      // For demo purposes, create mock calldata
      // In production, use proper ABI encoding
      const transferCalldata = '0xa9059cbb' + 
        recipient.slice(2).padStart(64, '0') + 
        parsedAmount.toString(16).padStart(64, '0');

      // Execute the gasless transaction
      const txHash = await smartAccount.sendTransaction({
        to: usdcAddress,
        data: transferCalldata,
        value: BigInt(0),
      });

      setLastTxHash(txHash);
      toast.success('Transfer initiated successfully!');

      // Wait for transaction confirmation
      const receipt = await smartAccount.waitForTransactionReceipt({ hash: txHash });
      
      if (receipt.status === 'success') {
        setTxStatus('success');
        toast.success('Transfer completed successfully!');
        // Reset form
        setRecipient('');
        setAmount('');
      } else {
        setTxStatus('failed');
        toast.error('Transfer failed');
      }
    } catch (error: any) {
      console.error('Transfer error:', error);
      setTxStatus('failed');
      toast.error(`Transfer failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsTransferring(false);
    }
  };

  const isValidAddress = (address: string) => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  };

  const getStatusColor = () => {
    switch (txStatus) {
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'success': return 'text-green-600 bg-green-50 border-green-200';
      case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      default: return '';
    }
  };

  const getStatusText = () => {
    switch (txStatus) {
      case 'pending': return 'Transaction pending...';
      case 'success': return 'Transfer successful!';
      case 'failed': return 'Transfer failed';
      default: return '';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Gasless USDC Transfer
      </h2>

      <div className="space-y-4">
        {/* Recipient Address */}
        <div>
          <label htmlFor="recipient" className="block text-sm font-medium text-gray-700 mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            id="recipient"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            disabled={disabled || isTransferring}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
              recipient && !isValidAddress(recipient) ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''
            }`}
          />
          {recipient && !isValidAddress(recipient) && (
            <p className="text-sm text-red-600 mt-1">Please enter a valid Ethereum address</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
            Amount (USDC)
          </label>
          <input
            type="number"
            id="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            step="0.000001"
            min="0"
            disabled={disabled || isTransferring}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Transfer Button */}
        <button
          onClick={handleTransfer}
          disabled={disabled || isTransferring || !recipient || !amount || !isValidAddress(recipient)}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
        >
          {isTransferring ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing Transfer...
            </>
          ) : (
            'Send Gasless Transfer'
          )}
        </button>

        {/* Transaction Status */}
        {txStatus && (
          <div className={`p-4 rounded-lg border ${getStatusColor()}`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">{getStatusText()}</span>
              {lastTxHash && (
                <a
                  href={`https://mumbai.polygonscan.com/tx/${lastTxHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline hover:no-underline"
                >
                  View on Explorer
                </a>
              )}
            </div>
            {lastTxHash && (
              <p className="text-sm mt-2 font-mono">
                Tx: {lastTxHash.slice(0, 10)}...{lastTxHash.slice(-8)}
              </p>
            )}
          </div>
        )}

        {/* Info */}
        <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
          ⚡ This is a gasless transaction - no ETH required for gas fees!<br/>
          🔄 Transaction is sponsored by the paymaster<br/>
          📍 Using Polygon Mumbai testnet
        </div>
      </div>
    </div>
  );
};

export default TokenTransfer;
