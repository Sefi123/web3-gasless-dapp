import React, { useState } from 'react';
import { parseUnits } from 'viem';
import toast from 'react-hot-toast';

interface BatchTransactionProps {
  smartAccount: any;
  walletAddress: string | null;
  disabled: boolean;
}

const BatchTransaction: React.FC<BatchTransactionProps> = ({ 
  smartAccount, 
  walletAddress, 
  disabled 
}) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [spender, setSpender] = useState('');
  const [isBatching, setIsBatching] = useState(false);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<'pending' | 'success' | 'failed' | null>(null);

  const usdcAddress = process.env.REACT_APP_USDC_CONTRACT_ADDRESS as `0x${string}`;

  // ERC20 function ABIs (for reference)
  // const approveABI = {
  //   name: 'approve',
  //   type: 'function',
  //   inputs: [
  //     { name: 'spender', type: 'address' },
  //     { name: 'amount', type: 'uint256' }
  //   ],
  //   outputs: [{ name: '', type: 'bool' }],
  //   stateMutability: 'nonpayable'
  // };

  // const transferFromABI = {
  //   name: 'transferFrom',
  //   type: 'function',
  //   inputs: [
  //     { name: 'from', type: 'address' },
  //     { name: 'to', type: 'address' },
  //     { name: 'amount', type: 'uint256' }
  //   ],
  //   outputs: [{ name: '', type: 'bool' }],
  //   stateMutability: 'nonpayable'
  // };

  const handleBatchTransaction = async () => {
    if (!smartAccount || !recipient || !amount || !spender) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!walletAddress) {
      toast.error('Wallet not ready');
      return;
    }

    setIsBatching(true);
    setTxStatus('pending');
    setLastTxHash(null);

    try {
      // Parse amount (assuming USDC has 6 decimals)
      const parsedAmount = parseUnits(amount, 6);

      // For demo purposes, create mock calldata
      // In production, use proper ABI encoding
      const approveCalldata = '0xa9059cbb' + 
        spender.slice(2).padStart(64, '0') + 
        parsedAmount.toString(16).padStart(64, '0');

      const transferFromCalldata = '0x23b872dd' + 
        (walletAddress as string).slice(2).padStart(64, '0') +
        recipient.slice(2).padStart(64, '0') + 
        parsedAmount.toString(16).padStart(64, '0');

      // Create batch transaction calls
      const batchCalls = [
        {
          to: usdcAddress,
          data: approveCalldata,
          value: BigInt(0),
        },
        {
          to: usdcAddress,
          data: transferFromCalldata,
          value: BigInt(0),
        }
      ];

      // Execute the batch transaction
      const txHash = await smartAccount.sendTransactions(batchCalls);

      setLastTxHash(txHash);
      toast.success('Batch transaction initiated successfully!');

      // Wait for transaction confirmation
      const receipt = await smartAccount.waitForTransactionReceipt({ hash: txHash });
      
      if (receipt.status === 'success') {
        setTxStatus('success');
        toast.success('Batch transaction completed successfully!');
        // Reset form
        setRecipient('');
        setAmount('');
        setSpender('');
      } else {
        setTxStatus('failed');
        toast.error('Batch transaction failed');
      }
    } catch (error: any) {
      console.error('Batch transaction error:', error);
      setTxStatus('failed');
      
      // Fallback to individual transactions if batch fails
      try {
        toast('Batch failed, trying individual transactions...');
        
        // First approve
        const parsedAmountFallback = parseUnits(amount, 6);
        const approveCalldata = '0xa9059cbb' + 
          spender.slice(2).padStart(64, '0') + 
          parsedAmountFallback.toString(16).padStart(64, '0');

        const approveTxHash = await smartAccount.sendTransaction({
          to: usdcAddress,
          data: approveCalldata,
          value: BigInt(0),
        });

        await smartAccount.waitForTransactionReceipt({ hash: approveTxHash });

        // Then transfer
        const transferFromCalldata = '0x23b872dd' + 
          (walletAddress as string).slice(2).padStart(64, '0') +
          recipient.slice(2).padStart(64, '0') + 
          parsedAmountFallback.toString(16).padStart(64, '0');

        const transferTxHash = await smartAccount.sendTransaction({
          to: usdcAddress,
          data: transferFromCalldata,
          value: BigInt(0),
        });

        setLastTxHash(transferTxHash);
        const transferReceipt = await smartAccount.waitForTransactionReceipt({ hash: transferTxHash });

        if (transferReceipt.status === 'success') {
          setTxStatus('success');
          toast.success('Individual transactions completed successfully!');
          setRecipient('');
          setAmount('');
          setSpender('');
        } else {
          setTxStatus('failed');
          toast.error('Transfer transaction failed');
        }
      } catch (fallbackError: any) {
        console.error('Fallback transaction error:', fallbackError);
        toast.error(`All transactions failed: ${fallbackError.message || 'Unknown error'}`);
      }
    } finally {
      setIsBatching(false);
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
      case 'pending': return 'Batch transaction pending...';
      case 'success': return 'Batch transaction successful!';
      case 'failed': return 'Batch transaction failed';
      default: return '';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Batch Approval + Transfer
      </h2>

      <div className="space-y-4">
        {/* Spender Address */}
        <div>
          <label htmlFor="spender" className="block text-sm font-medium text-gray-700 mb-2">
            Spender Address (to approve)
          </label>
          <input
            type="text"
            id="spender"
            value={spender}
            onChange={(e) => setSpender(e.target.value)}
            placeholder="0x..."
            disabled={disabled || isBatching}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
              spender && !isValidAddress(spender) ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''
            }`}
          />
          {spender && !isValidAddress(spender) && (
            <p className="text-sm text-red-600 mt-1">Please enter a valid Ethereum address</p>
          )}
        </div>

        {/* Recipient Address */}
        <div>
          <label htmlFor="batchRecipient" className="block text-sm font-medium text-gray-700 mb-2">
            Transfer To Address
          </label>
          <input
            type="text"
            id="batchRecipient"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            disabled={disabled || isBatching}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
              recipient && !isValidAddress(recipient) ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''
            }`}
          />
          {recipient && !isValidAddress(recipient) && (
            <p className="text-sm text-red-600 mt-1">Please enter a valid Ethereum address</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="batchAmount" className="block text-sm font-medium text-gray-700 mb-2">
            Amount (USDC)
          </label>
          <input
            type="number"
            id="batchAmount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            step="0.000001"
            min="0"
            disabled={disabled || isBatching}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* Batch Transaction Button */}
        <button
          onClick={handleBatchTransaction}
          disabled={disabled || isBatching || !recipient || !amount || !spender || !isValidAddress(recipient) || !isValidAddress(spender)}
          className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
        >
          {isBatching ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing Batch...
            </>
          ) : (
            'Execute Batch Transaction'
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
          🔄 This batches approval + transferFrom into a single transaction<br/>
          ⚡ Gasless - no ETH required for gas fees!<br/>
          🔀 Fallback to individual transactions if batch fails<br/>
          📍 Using Polygon Mumbai testnet
        </div>
      </div>
    </div>
  );
};

export default BatchTransaction;
