import React from 'react';
import { useContracts } from '../hooks/useContracts';
import { useWallet } from '../hooks/useWallet';

const ContractInfo: React.FC = () => {
  const { isConnected } = useWallet();
  const { yourToken, wcro, pairInfo, loading, error, refreshData } = useContracts();

  if (!isConnected) {
    return (
      <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', margin: '20px' }}>
        <h3>Contract Information</h3>
        <p>Please connect your wallet to view contract information.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', margin: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3>Contract Information</h3>
        <button
          onClick={refreshData}
          disabled={loading}
          style={{
            padding: '5px 10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div style={{ color: 'red', marginBottom: '15px', padding: '10px', backgroundColor: '#ffebee', borderRadius: '4px' }}>
          Error: {error}
        </div>
      )}

      {loading ? (
        <div>Loading contract data...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Token Information */}
          <div>
            <h4>Token Balances</h4>
            {yourToken && (
              <div style={{ marginBottom: '10px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                <strong>{yourToken.symbol}</strong> ({yourToken.name})<br/>
                Balance: {yourToken.formattedBalance}<br/>
                <small>Decimals: {yourToken.decimals}</small>
              </div>
            )}
            {wcro && (
              <div style={{ padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                <strong>{wcro.symbol}</strong> ({wcro.name})<br/>
                Balance: {wcro.formattedBalance}<br/>
                <small>Decimals: {wcro.decimals}</small>
              </div>
            )}
          </div>

          {/* Pair Information */}
          <div>
            <h4>Pair Information</h4>
            {pairInfo && (
              <div style={{ padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                <div style={{ marginBottom: '8px' }}>
                  <strong>Trading Pair Reserves:</strong>
                </div>
                <div style={{ marginBottom: '5px' }}>
                  Token0: {pairInfo.formattedReserve0}
                  <br/>
                  <small>{pairInfo.token0}</small>
                </div>
                <div>
                  Token1: {pairInfo.formattedReserve1}
                  <br/>
                  <small>{pairInfo.token1}</small>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractInfo;