import React from 'react';

interface TransactionStatusProps {
  isApproving: boolean;
  isSwapping: boolean;
  approvalTxHash: string | null;
  swapTxHash: string | null;
  error: string | null;
  success: boolean;
  onClose: () => void;
}

const TransactionStatus: React.FC<TransactionStatusProps> = ({
  isApproving,
  isSwapping,
  approvalTxHash,
  swapTxHash,
  error,
  success,
  onClose,
}) => {
  const getExplorerUrl = (txHash: string) => {
    return `https://cronos.org/explorer/tx/${txHash}`;
  };

  if (!isApproving && !isSwapping && !error && !success && !approvalTxHash && !swapTxHash) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        minWidth: '400px',
        maxWidth: '500px',
        position: 'relative'
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: '#6c757d'
          }}
        >
          ×
        </button>

        <h3 style={{ margin: '0 0 20px 0' }}>Transaction Status</h3>

        {/* Error State */}
        {error && (
          <div style={{
            padding: '16px',
            backgroundColor: '#ffebee',
            border: '1px solid #f44336',
            borderRadius: '8px',
            color: '#c62828'
          }}>
            <strong>Transaction Failed</strong>
            <p style={{ margin: '8px 0 0 0' }}>{error}</p>
          </div>
        )}

        {/* Success State */}
        {success && (
          <div style={{
            padding: '16px',
            backgroundColor: '#e8f5e8',
            border: '1px solid #4caf50',
            borderRadius: '8px',
            color: '#2e7d32'
          }}>
            <strong>✅ Swap Successful!</strong>
            <p style={{ margin: '8px 0 0 0' }}>Your tokens have been swapped successfully.</p>
          </div>
        )}

        {/* Transaction Steps */}
        <div style={{ marginTop: '20px' }}>
          {/* Approval Step */}
          {(isApproving || approvalTxHash) && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              marginBottom: '12px'
            }}>
              <div style={{ marginRight: '12px' }}>
                {isApproving ? (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid #007bff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                ) : (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#28a745',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '12px'
                  }}>
                    ✓
                  </div>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600' }}>
                  {isApproving ? 'Approving tokens...' : 'Token approval confirmed'}
                </div>
                {approvalTxHash && (
                  <a
                    href={getExplorerUrl(approvalTxHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '12px',
                      color: '#007bff',
                      textDecoration: 'none'
                    }}
                  >
                    View on Explorer
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Swap Step */}
          {(isSwapping || swapTxHash) && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <div style={{ marginRight: '12px' }}>
                {isSwapping ? (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid #007bff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                ) : (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#28a745',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '12px'
                  }}>
                    ✓
                  </div>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600' }}>
                  {isSwapping ? 'Executing swap...' : 'Swap completed'}
                </div>
                {swapTxHash && (
                  <a
                    href={getExplorerUrl(swapTxHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '12px',
                      color: '#007bff',
                      textDecoration: 'none'
                    }}
                  >
                    View on Explorer
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Loading message */}
        {(isApproving || isSwapping) && (
          <p style={{
            textAlign: 'center',
            color: '#6c757d',
            fontSize: '14px',
            marginTop: '16px'
          }}>
            Please confirm the transaction in your wallet...
          </p>
        )}
      </div>

      {/* Add CSS animation */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default TransactionStatus;