import React from 'react';

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  sub: string;
}

interface WalletInfoProps {
  user: GoogleUser | null;
  walletAddress: string | null;
  isCreating: boolean;
}

const WalletInfo: React.FC<WalletInfoProps> = ({ user, walletAddress, isCreating }) => {
  const maskEmail = (email: string) => {
    const [username, domain] = email.split('@');
    const maskedUsername = username.length > 2 
      ? `${username.slice(0, 2)}${'*'.repeat(username.length - 2)}`
      : username;
    return `${maskedUsername}@${domain}`;
  };

  const shortenAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Wallet Information
      </h2>

      {/* User Info */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          User Details
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-600">Email:</span>
            <span className="text-sm text-gray-900">
              {user ? maskEmail(user.email) : 'N/A'}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-600">Name:</span>
            <span className="text-sm text-gray-900">
              {user?.name || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Smart Wallet Info */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Smart Wallet
        </h3>
        
        {isCreating ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-gray-600">Creating smart wallet...</span>
          </div>
        ) : walletAddress ? (
          <div className="space-y-3">
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-700">
                  Wallet Address:
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-green-800 font-mono">
                    {shortenAddress(walletAddress)}
                  </span>
                  <button
                    onClick={() => copyToClipboard(walletAddress)}
                    className="p-1 hover:bg-green-100 rounded"
                    title="Copy full address"
                  >
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              ✅ Smart wallet created successfully<br/>
              ✅ Gasless transactions enabled<br/>
              ✅ Ready for USDC transfers
            </div>
          </div>
        ) : (
          <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <span className="text-sm text-yellow-800">
              Wallet not created yet. Please wait...
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletInfo;
