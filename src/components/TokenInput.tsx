import React from 'react';

interface TokenInputProps {
  label: string;
  tokenSymbol: string;
  tokenName: string;
  balance: string;
  value: string;
  onChange: (value: string) => void;
  readonly?: boolean;
  showMaxButton?: boolean;
}

const TokenInput: React.FC<TokenInputProps> = ({
  label,
  tokenSymbol,
  tokenName,
  balance,
  value,
  onChange,
  readonly = false,
  showMaxButton = false,
}) => {
  const handleMaxClick = () => {
    onChange(balance);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Allow empty string
    if (inputValue === '') {
      onChange('');
      return;
    }

    // Validate numeric input with decimal support
    const regex = /^\d*\.?\d*$/;
    if (regex.test(inputValue)) {
      onChange(inputValue);
    }
  };

  return (
    <div style={{
      border: '1px solid #e1e5e9',
      borderRadius: '12px',
      padding: '16px',
      backgroundColor: '#f8f9fa'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '8px'
      }}>
        <span style={{ fontSize: '14px', color: '#6c757d' }}>{label}</span>
        <span style={{ fontSize: '14px', color: '#6c757d' }}>
          Balance: {parseFloat(balance).toFixed(4)}
        </span>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          readOnly={readonly}
          placeholder="0.0"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: '24px',
            fontWeight: '500',
            backgroundColor: 'transparent',
            color: readonly ? '#6c757d' : '#212529'
          }}
        />

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          {showMaxButton && !readonly && (
            <button
              onClick={handleMaxClick}
              style={{
                padding: '4px 8px',
                fontSize: '12px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              MAX
            </button>
          )}

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px',
            backgroundColor: '#e9ecef',
            borderRadius: '8px'
          }}>
            <div>
              <div style={{ fontWeight: '600', fontSize: '14px' }}>
                {tokenSymbol}
              </div>
              <div style={{ fontSize: '12px', color: '#6c757d' }}>
                {tokenName}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenInput;