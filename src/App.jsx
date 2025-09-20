import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Progress } from '@/components/ui/progress.jsx';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Target, 
  BarChart3, 
  Settings, 
  Activity,
  Zap,
  Trophy,
  Medal,
  Award,
  CheckCircle,
  XCircle,
  Timer
} from 'lucide-react';
import './App.css';

const API_BASE = process.env.REACT_APP_API_URL || 'https://8000-ij8bjcshvtb0u9p9z4b3p-362b488d.manusvm.computer';

const App = () => {
  const [signal, setSignal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState('EURUSD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1m');
  const [isOTC, setIsOTC] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  
  const ASSETS = ["EURUSD", "GBPUSD", "AUDUSD", "USDJPY", "EURGBP", "EURJPY", "GBPJPY", "AUDJPY", "USDCHF", "NZDUSD"];
  
  const getTierIcon = (tier) => {
    switch(tier) {
      case 'Gold': return <Trophy className="w-4 h-4 text-yellow-500" />;
      case 'Silver': return <Medal className="w-4 h-4 text-gray-400" />;
      case 'Bronze': return <Award className="w-4 h-4 text-amber-600" />;
      default: return <Target className="w-4 h-4" />;
    }
  };
  
  const getTierColor = (tier) => {
    switch(tier) {
      case 'Gold': return 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30';
      case 'Silver': return 'bg-gray-400/20 text-gray-700 border-gray-400/30';
      case 'Bronze': return 'bg-amber-600/20 text-amber-700 border-amber-600/30';
      default: return 'bg-blue-500/20 text-blue-700 border-blue-500/30';
    }
  };

  // Generate new signal
  const generateSignal = async () => {
    setLoading(true);
    setError(null);
    try {
      const asset = isOTC ? `${selectedAsset}-OTC` : selectedAsset;
      const response = await fetch(`${API_BASE}/signals/${asset}?otc=${isOTC}&timeframe=${selectedTimeframe}`);
      const data = await response.json();
      
      if (data.status === 'active') {
        setSignal(data);
        
        // Start countdown timer
        if (data.expiry_time) {
          const expiryTime = new Date(data.expiry_time);
          const updateTimer = () => {
            const now = new Date();
            const diff = expiryTime - now;
            if (diff > 0) {
              setTimeRemaining(Math.floor(diff / 1000));
            } else {
              setTimeRemaining(0);
            }
          };
          updateTimer();
          const interval = setInterval(updateTimer, 1000);
          setTimeout(() => clearInterval(interval), 300000);
        }
      } else {
        setError(data.message || 'Signal generation failed');
      }
    } catch (err) {
      setError('Failed to connect to backend - Demo mode');
      // Generate mock signal for demo
      setSignal({
        id: 'demo-' + Date.now(),
        status: 'active',
        asset: selectedAsset,
        direction: Math.random() > 0.5 ? 'CALL' : 'PUT',
        confidence: Math.floor(Math.random() * 20) + 75,
        tier: ['Gold', 'Silver', 'Bronze'][Math.floor(Math.random() * 3)],
        price: (1.0850 + (Math.random() - 0.5) * 0.01).toFixed(5),
        expire: selectedTimeframe,
        risk_pct: (Math.random() * 3 + 1).toFixed(1),
        pattern: 'Demo Pattern',
        confluence_score: Math.floor(Math.random() * 20) - 10
      });
    } finally {
      setLoading(false);
    }
  };

  // Format time remaining
  const formatTimeRemaining = (seconds) => {
    if (!seconds) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    let interval;
    if (autoMode) {
      interval = setInterval(() => {
        generateSignal();
      }, 60000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoMode, selectedAsset, selectedTimeframe, isOTC]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Premium AI Signals
              </h1>
              <p className="text-slate-400">Advanced Binary Options Trading Signals</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="border-green-500/30 text-green-400">
                <Activity className="w-3 h-3 mr-1" />
                {error ? 'Demo' : 'Live'}
              </Badge>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Controls & Latest Signal */}
          <div className="space-y-6">
            {/* Trading Controls */}
            <Card className="bg-black/40 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Trading Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Asset</label>
                    <select 
                      value={selectedAsset} 
                      onChange={(e) => setSelectedAsset(e.target.value)}
                      className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white"
                    >
                      {ASSETS.map(asset => (
                        <option key={asset} value={asset}>{asset}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Timeframe</label>
                    <select 
                      value={selectedTimeframe} 
                      onChange={(e) => setSelectedTimeframe(e.target.value)}
                      className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white"
                    >
                      <option value="1m">1 Minute</option>
                      <option value="5m">5 Minutes</option>
                      <option value="15m">15 Minutes</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <label htmlFor="otc-mode" className="text-sm font-medium">OTC Mode</label>
                  <input
                    id="otc-mode"
                    type="checkbox"
                    checked={isOTC}
                    onChange={(e) => setIsOTC(e.target.checked)}
                    className="rounded"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <label htmlFor="auto-mode" className="text-sm font-medium">Auto Mode</label>
                  <input
                    id="auto-mode"
                    type="checkbox"
                    checked={autoMode}
                    onChange={(e) => setAutoMode(e.target.checked)}
                    className="rounded"
                  />
                </div>
                
                <Button 
                  onClick={generateSignal} 
                  disabled={loading || autoMode}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Generating...
                    </div>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Generate Signal
                    </>
                  )}
                </Button>
                
                {error && (
                  <div className="text-yellow-400 text-sm p-2 bg-yellow-400/10 rounded border border-yellow-400/20">
                    {error}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Latest Signal */}
            <Card className="bg-black/40 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Latest Signal
                  {timeRemaining !== null && (
                    <Badge variant="outline" className="ml-auto">
                      <Timer className="w-3 h-3 mr-1" />
                      {formatTimeRemaining(timeRemaining)}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AnimatePresence>
                  {signal ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {signal.direction === 'CALL' ? (
                            <TrendingUp className="w-6 h-6 text-green-500" />
                          ) : (
                            <TrendingDown className="w-6 h-6 text-red-500" />
                          )}
                          <span className="text-xl font-bold">{signal.direction}</span>
                        </div>
                        <Badge className={getTierColor(signal.tier)}>
                          {getTierIcon(signal.tier)}
                          {signal.tier}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-400">Asset:</span>
                          <div className="font-semibold">{signal.asset}</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Price:</span>
                          <div className="font-semibold">{signal.price}</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Confidence:</span>
                          <div className="font-semibold">{signal.confidence}%</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Risk:</span>
                          <div className="font-semibold">{signal.risk_pct}%</div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Confidence Level</span>
                          <span>{signal.confidence}%</span>
                        </div>
                        <Progress value={signal.confidence} className="h-2" />
                      </div>
                      
                      <Button 
                        className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                        onClick={() => window.open('https://pocketoption.com/en/sign-in', '_blank')}
                      >
                        Execute Trade
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No active signal</p>
                      <p className="text-sm">Generate a signal to get started</p>
                    </div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>

          {/* Middle Column - Chart Placeholder */}
          <div className="lg:col-span-2">
            <Card className="bg-black/40 border-white/10 backdrop-blur-sm h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Live Chart - {selectedAsset}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg p-8 h-96 flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400 text-lg">TradingView Chart Integration</p>
                    <p className="text-sm text-slate-500 mt-2">Live price data with pattern overlays and sentiment indicators</p>
                    <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                      <div className="bg-slate-800 p-3 rounded">
                        <div className="text-green-400 font-semibold">RSI: 45.2</div>
                        <div className="text-slate-400">Neutral</div>
                      </div>
                      <div className="bg-slate-800 p-3 rounded">
                        <div className="text-blue-400 font-semibold">MACD: +0.0012</div>
                        <div className="text-slate-400">Bullish</div>
                      </div>
                      <div className="bg-slate-800 p-3 rounded">
                        <div className="text-purple-400 font-semibold">ATR: 0.0045</div>
                        <div className="text-slate-400">Volatility</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Section - Features Overview */}
        <div className="mt-6">
          <Card className="bg-black/40 border-white/10 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Enhanced Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <h3 className="font-semibold">Confidence Tiering</h3>
                  </div>
                  <p className="text-sm text-slate-400">Gold, Silver, Bronze signal classification based on confidence and confluence</p>
                </div>
                
                <div className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    <h3 className="font-semibold">ATR Risk Management</h3>
                  </div>
                  <p className="text-sm text-slate-400">Dynamic risk sizing based on Average True Range calculations</p>
                </div>
                
                <div className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-green-500" />
                    <h3 className="font-semibold">Adaptive Timing</h3>
                  </div>
                  <p className="text-sm text-slate-400">Smart cooldown and delay controls after losses</p>
                </div>
                
                <div className="bg-slate-800/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-5 h-5 text-purple-500" />
                    <h3 className="font-semibold">Real-time Tracking</h3>
                  </div>
                  <p className="text-sm text-slate-400">Complete signal logging and outcome tracking system</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default App;

