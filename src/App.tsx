import React from 'react';
import WalletConnection from './components/WalletConnection';
import ContractInfo from './components/ContractInfo';
import SwapInterface from './components/SwapInterface';
import './App.css'

function App() {
  return (
    <div className="App">
      <header style={{ textAlign: 'center', padding: '20px' }}>
        <h1>Empire Legacy</h1>
        <p>Trade your tokens directly on Cronos</p>
      </header>

      <main>
        <WalletConnection />
        <SwapInterface />
        <ContractInfo />
      </main>
    </div>
  )
}

export default App
