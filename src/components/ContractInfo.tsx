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
                  <strong>Token0:</strong> {pairInfo.formattedReserve0}
                  <br/>
                  <small style={{ fontFamily: 'monospace', fontSize: '10px' }}>{pairInfo.token0}</small>
                  <br/>
                  <small>Raw: {pairInfo.reserve0}</small>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Token1:</strong> {pairInfo.formattedReserve1}
                  <br/>
                  <small style={{ fontFamily: 'monospace', fontSize: '10px' }}>{pairInfo.token1}</small>
                  <br/>
                  <small>Raw: {pairInfo.reserve1}</small>
                </div>
                <div style={{ fontSize: '12px', color: '#6c757d' }}>
                  <strong>Price (Token1/Token0):</strong> {
                    pairInfo.reserve0 !== '0'
                      ? (parseFloat(pairInfo.formattedReserve1) / parseFloat(pairInfo.formattedReserve0)).toFixed(6)
                      : 'N/A'
                  }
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