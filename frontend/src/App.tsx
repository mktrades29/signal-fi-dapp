import { useState } from 'react'
import { Background } from './components/Background'
import { HeroSection } from './components/HeroSection'
import { Navbar } from './components/Navbar'
import { MetricsBanner } from './components/MetricsBanner'
import { OTCDesk } from './components/OTCDesk'
import { StakingVault } from './components/StakingVault'
import { Footer } from './components/Footer'

type Tab = 'otc' | 'staking'
type View = 'hero' | 'app'

export default function App() {
  const [view, setView] = useState<View>('hero')
  const [activeTab, setActiveTab] = useState<Tab>('otc')
  const [wallet, setWallet] = useState<string | null>(null)

  const connectWallet = async () => {
    try {
      const provider = (window as any).opnet
      if (!provider) {
        // Demo fallback — in production this would alert
        setWallet('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh')
        return
      }
      const accounts = await provider.requestAccounts()
      if (accounts && accounts.length > 0) {
        setWallet(accounts[0])
      }
    } catch {
      setWallet('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh')
    }
  }

  const disconnectWallet = () => setWallet(null)

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--bg-base)' }}>
      {/* Background effects layer */}
      <Background />

      {view === 'hero' ? (
        <HeroSection
          onEnter={() => setView('app')}
          wallet={wallet}
          onConnect={connectWallet}
        />
      ) : (
        <>
          <Navbar
            wallet={wallet}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
          <MetricsBanner />

          <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 relative z-10">
            {activeTab === 'otc' && <OTCDesk wallet={wallet} />}
            {activeTab === 'staking' && <StakingVault wallet={wallet} />}
          </main>

          <Footer />
        </>
      )}
    </div>
  )
}
