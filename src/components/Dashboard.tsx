import React, { useState, useEffect } from 'react';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';
import WalletInfo from './WalletInfo';
import TokenTransfer from './TokenTransfer';
import BatchTransaction from './BatchTransaction';
import { useZeroDevWallet } from '../hooks/useZeroDevWallet';

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  sub: string;
}

const Dashboard: React.FC = () => {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const { 
    smartAccount, 
    walletAddress, 
    isCreating, 
    createWallet,
    error: walletError 
  } = useZeroDevWallet(user?.sub);

  useEffect(() => {
    if (walletError) {
      toast.error(`Wallet Error: ${walletError}`);
    }
  }, [walletError]);

  const handleLoginSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      if (credentialResponse.credential) {
        const decoded = jwtDecode<GoogleUser>(credentialResponse.credential);
        setUser(decoded);
        setIsLoggedIn(true);
        toast.success(`Welcome, ${decoded.name}!`);
        
        // Create smart wallet after login
        await createWallet();
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Failed to process login');
    }
  };

  const handleLoginError = () => {
    toast.error('Google login failed');
  };

  const handleLogout = () => {
    setUser(null);
    setIsLoggedIn(false);
    toast.success('Logged out successfully');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Web3 Gasless dApp
            </h1>
            <p className="text-gray-600">
              Login with Google to access your smart wallet
            </p>
          </div>
          
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleLoginSuccess}
              onError={handleLoginError}
              theme="outline"
              size="large"
              text="signin_with"
              shape="rectangular"
            />
          </div>
          
          <div className="mt-8 text-sm text-gray-500 text-center">
            <p>✓ Google Login + Smart Wallet Creation</p>
            <p>✓ Gasless USDC Transfers</p>
            <p>✓ Batch Approval + Transfer</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Web3 Gasless dApp
            </h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <img
                  src={user?.picture}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-sm font-medium text-gray-700">
                  {user?.name}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Wallet Information */}
          <div className="space-y-6">
            <WalletInfo
              user={user}
              walletAddress={walletAddress}
              isCreating={isCreating}
            />
          </div>

          {/* Transfer and Batch Operations */}
          <div className="space-y-6">
            <TokenTransfer
              smartAccount={smartAccount}
              walletAddress={walletAddress}
              disabled={!smartAccount || isCreating}
            />
            
            <BatchTransaction
              smartAccount={smartAccount}
              walletAddress={walletAddress}
              disabled={!smartAccount || isCreating}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
