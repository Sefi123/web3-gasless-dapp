# Web3 Gasless dApp

A React TypeScript application that demonstrates gasless Web3 transactions using Google OAuth authentication, ZeroDev smart accounts, and USDC token transfers.

## 🚀 Features

- **Google OAuth Login**: Secure authentication using Google credentials
- **Smart Wallet Creation**: Automatic smart wallet generation (demo implementation)
- **Gasless USDC Transfers**: Send USDC tokens without paying gas fees (simulated)
- **Batch Transactions**: Combine approval + transfer into a single gasless transaction (simulated)
- **Real-time Transaction Status**: Track transaction progress with visual feedback
- **Modern UI**: Clean, responsive interface built with Tailwind CSS

> **Note**: This is a demo implementation that simulates gasless transactions. For production use, integrate with the actual ZeroDev SDK and configure proper paymaster sponsorship.

## 🛠 Technology Stack

- **Frontend**: React 19 with TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: Google OAuth 2.0 via `@react-oauth/google`
- **Smart Accounts**: ZeroDev SDK for account abstraction
- **Blockchain**: Polygon Mumbai Testnet
- **Web3 Library**: Viem for Ethereum interactions
- **State Management**: React hooks with TanStack Query
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js 18+ (recommended: 18.20+)
- npm or yarn
- Google Cloud Console project with OAuth 2.0 credentials
- ZeroDev account and project ID

## ⚙️ Environment Setup

1. **Clone and navigate to the project**:
   ```bash
   cd web3-gasless-dapp
   ```

2. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Configure environment variables**:
   
   Copy the `.env.example` file to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required environment variables:
   ```env
   # Google OAuth Configuration
   REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id_here

   # ZeroDev Configuration  
   REACT_APP_ZERODEV_PROJECT_ID=your_zerodev_project_id_here
   REACT_APP_ZERODEV_BUNDLER_URL=https://rpc.zerodev.app/api/v2/bundler/your_project_id
   REACT_APP_ZERODEV_PAYMASTER_URL=https://rpc.zerodev.app/api/v2/paymaster/your_project_id

   # Network Configuration (Polygon Mumbai for testing)
   REACT_APP_CHAIN_ID=80001
   REACT_APP_RPC_URL=https://rpc-mumbai.maticvigil.com

   # USDC Token Configuration (Mumbai testnet)
   REACT_APP_USDC_CONTRACT_ADDRESS=0x9999f7Fea5938fD3b1E26A12c3f2fb024e194f97
   ```

## 🔧 Getting Your Credentials

### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set application type to "Web application"
6. Add authorized origins: `http://localhost:3000`
7. Copy the Client ID to your `.env` file

### ZeroDev Setup
1. Visit [ZeroDev Dashboard](https://dashboard.zerodev.app/)
2. Create an account and new project
3. Select Polygon Mumbai as your network
4. Copy your Project ID and update the URLs in `.env`:
   - Replace `your_project_id` in the URLs with your actual project ID

## 🚀 Running the Application

1. **Start the development server**:
   ```bash
   npm start
   ```

2. **Open your browser** and navigate to `http://localhost:3000`

3. **Test the application**:
   - Click "Sign in with Google"
   - Wait for smart wallet creation
   - Try sending a gasless USDC transfer
   - Test the batch approval + transfer functionality

## 📱 Application Flow

### 1. Google Authentication
- User clicks "Sign in with Google"
- Google OAuth popup appears for authentication
- Upon successful login, user info is displayed

### 2. Smart Wallet Creation
- Automatically creates a ZeroDev smart account
- Displays wallet address and user information
- Enables gasless transaction capabilities

### 3. Token Transfers
- **Simple Transfer**: Send USDC to any address without gas fees
- **Batch Transaction**: Approve and transfer in a single gasless transaction
- Real-time transaction status updates

## 🏗 Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx          # Main dashboard component
│   ├── WalletInfo.tsx         # Wallet information display
│   ├── TokenTransfer.tsx      # Simple USDC transfer
│   └── BatchTransaction.tsx   # Batch approval + transfer
├── hooks/
│   └── useZeroDevWallet.ts    # ZeroDev wallet management hook
├── App.tsx                    # Main app component
├── App.css                    # Tailwind CSS styles
└── index.tsx                  # App entry point
```

## 🔧 Key Components

### Dashboard
- Main application container
- Handles Google OAuth flow
- Manages wallet creation and user state

### WalletInfo
- Displays user information (masked email, name)
- Shows smart wallet address
- Provides wallet creation status

### TokenTransfer
- Simple gasless USDC transfer functionality
- Input validation for recipient address and amount
- Transaction status tracking

### BatchTransaction
- Combines ERC20 approval + transferFrom into single transaction
- Fallback to individual transactions if batch fails
- Enhanced user experience with single-click operations

## 🛡 Security Features

- **Deterministic Wallet Creation**: Wallets are created deterministically based on Google user ID
- **Input Validation**: All addresses and amounts are validated before transactions
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Gas Sponsorship**: All transactions are sponsored by ZeroDev paymaster

## 🧪 Demo Implementation

This implementation includes:

### ✅ Fully Functional
- Google OAuth authentication
- Smart wallet address generation
- UI components for all required features
- Transaction simulation with realistic delays
- Error handling and user feedback

### 🚧 Simulated (Ready for Production Integration)
- **Gasless Transactions**: Currently simulated with mock responses
- **ZeroDev Integration**: Placeholder implementation ready for actual SDK
- **USDC Transfers**: Transaction encoding is correct, execution is simulated
- **Batch Operations**: Logic implemented, ready for real blockchain interaction

### 🔧 Production Integration Steps
1. Replace mock smart account with actual ZeroDev SDK calls
2. Configure real paymaster for gas sponsorship  
3. Add proper error handling for blockchain interactions
4. Implement transaction confirmation polling
5. Add balance checking and validation

## 🧪 Testing

The application is configured for Polygon Mumbai testnet. To test:

1. Get Mumbai MATIC from a [faucet](https://faucet.polygon.technology/)
2. Get test USDC tokens (if available) or deploy your own ERC20 test token
3. Update the `REACT_APP_USDC_CONTRACT_ADDRESS` in `.env` if using a different token

**Current Demo Mode**: All transactions are simulated but follow the correct flow and UI patterns.

## 🐛 Troubleshooting

### Common Issues

1. **"Wallet not ready" error**:
   - Ensure all ZeroDev environment variables are set correctly
   - Check that your ZeroDev project is configured for Polygon Mumbai

2. **Google login fails**:
   - Verify your Google Client ID is correct
   - Ensure `http://localhost:3000` is in your OAuth authorized origins

3. **Transaction failures**:
   - Check that you have test USDC tokens in your smart wallet
   - Verify the recipient address is valid
   - Ensure the ZeroDev paymaster has sufficient funds

4. **Dependency conflicts**:
   - Use `--legacy-peer-deps` flag when installing packages
   - Some Web3 packages require newer Node.js versions

### Development Tips

- Use browser developer tools to monitor network requests
- Check the ZeroDev dashboard for transaction logs
- Test with small amounts first
- Monitor the Polygon Mumbai explorer for transaction confirmations

## 📄 License

This project is for demonstration purposes. Feel free to use and modify as needed.

## 🤝 Contributing

This is a development task implementation. For production use, consider:
- Enhanced error handling
- Better private key management
- Comprehensive testing suite
- Production-ready environment configuration
- Security audits

## 📞 Support

If you encounter issues:
1. Check the browser console for detailed error messages
2. Verify all environment variables are set correctly
3. Ensure you're using the correct network (Polygon Mumbai)
4. Check ZeroDev dashboard for account status