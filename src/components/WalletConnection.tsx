import React from 'react';
import { useWallet } from '../hooks/useWallet';

const WalletConnection: React.FC = () => {
  const { account, isConnected, isConnecting, error, connectWallet, disconnectWallet } = useWallet();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', margin: '20px' }}>
      <h3>Wallet Connection</h3>

      {error && (
        <div style={{ color: 'red', marginBottom: '10px' }}>
          Error: {error}
        </div>
      )}

      {!isConnected ? (
        <button
          onClick={connectWallet}
          disabled={isConnecting}
          style={{
            padding: '10px 20px',
            backgroundColor: isConnecting ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isConnecting ? 'not-allowed' : 'pointer',
          }}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      ) : (
        <div>
          <p><strong>Connected:</strong> {formatAddress(account!)}</p>
          <p><strong>Network:</strong> Cronos Mainnet</p>
          <button
            onClick={disconnectWallet}
            style={{
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletConnection;