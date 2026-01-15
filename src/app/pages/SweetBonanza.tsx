import { useState, useEffect, useRef } from 'react'
import { authAPI } from '../../lib/api/auth.api'
import sweetBonanzaAPI from '../../lib/api/sweetBonanza.api'
import { updateUserData } from '../../lib/utils/auth'

interface SweetBonanzaPageProps {
  onClose?: () => void
}

function SweetBonanzaPage({ onClose }: SweetBonanzaPageProps = {}) {
  console.log('🎮 SweetBonanzaPage component is mounting/rendering')
  
  const [user, setUser] = useState<any>(null)
  const [balance, setBalance] = useState(0)
  const [loading, setLoading] = useState(true)
  const [gameLoading, setGameLoading] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [bgImageLoaded, setBgImageLoaded] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [betAmount, setBetAmount] = useState('10')
  const [spinning, setSpinning] = useState(false)
  const [selectedOutcome, setSelectedOutcome] = useState(null) // 'win' or 'loss'
  const [gameState, setGameState] = useState('betting') // 'betting', 'spinning', 'result'
  const [timer, setTimer] = useState(10)

  // Symbol mapping: emoji -> image path
  const symbolImageMap: { [key: string]: string } = {
    '🍇': '/assets/icon.jpg',      // Grapes (weight: 30 - most common)
    '🍊': '/assets/icon1.jpg',     // Orange (weight: 25)
    '🍋': '/assets/icon7.jpg',     // Lemon (weight: 20)
    '🍉': '/assets/icon3.jpg',     // Watermelon (weight: 15)
    '🍌': '/assets/icon4.jpg',     // Banana (weight: 12)
    '🍎': '/assets/icon5.jpg',     // Apple (weight: 8)
    '🍓': '/assets/icon6.jpg',     // Strawberry (weight: 5)
    '⭐': '/icons/icon2.png',     // Star (weight: 3)
    '💎': '/assets/bomb.jpg',      // Diamond/Lollipop (weight: 2 - least common, using bomb.jpg which is special)
  }

  // Original emoji symbols for reference (keeping for weight mapping)
  const symbolKeys = ['🍇', '🍊', '🍋', '🍉', '🍌', '🍎', '🍓', '⭐', '💎']
  
  // Weighted symbols for more realistic gameplay (lower value = more common)
  const symbolWeights: { [key: string]: number } = {
    '🍇': 30, '🍊': 25, '🍋': 20, '🍉': 15, '🍌': 12,
    '🍎': 8, '🍓': 5, '⭐': 3, '💎': 2
  }

  // Get random symbol for initial state
  const getRandomSymbol = () => {
    const totalWeight = Object.values(symbolWeights).reduce((sum, weight) => sum + weight, 0)
    let random = Math.random() * totalWeight
    for (const [symbol, weight] of Object.entries(symbolWeights)) {
      random -= weight
      if (random <= 0) {
        return symbol
      }
    }
    return '🍇'
  }
  
  // Helper function to get image path for a symbol
  const getSymbolImage = (symbol: string): string => {
    return symbolImageMap[symbol] || '/assets/icon.jpg'
  }

  // 6 columns x 5 rows grid with random symbols
  const [reels, setReels] = useState(() => 
    Array(6).fill(null).map(() => Array(5).fill(null).map(() => getRandomSymbol()))
  )
  const [winAmount, setWinAmount] = useState(0)
  const [gameHistory, setGameHistory] = useState<any[]>([])
  const [autoSpin, setAutoSpin] = useState(false)
  const [autoSpinCount, setAutoSpinCount] = useState(0)
  const [isWinning, setIsWinning] = useState(false)
  const [winningSymbols, setWinningSymbols] = useState<any[]>([])
  const [showWinAnimation, setShowWinAnimation] = useState(false)
  const [balanceHistory, setBalanceHistory] = useState<any[]>([]) // Track balance changes with percentages
  const [reelSpeeds, setReelSpeeds] = useState([0, 0, 0, 0, 0, 0]) // Individual reel speeds for 6 columns
  const reelRefs = useRef<any[]>([])
  const bgMusicRef = useRef<HTMLAudioElement | null>(null)
  const winSoundRef = useRef<HTMLAudioElement | null>(null)
  const lossSoundRef = useRef<HTMLAudioElement | null>(null)
  const spinSoundRef = useRef<HTMLAudioElement | null>(null)
  const [musicEnabled, setMusicEnabled] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showGameRules, setShowGameRules] = useState(false)
  const [doNotShowAgain, setDoNotShowAgain] = useState(false)
  const [showGamesSidebar, setShowGamesSidebar] = useState(false)
  const [gamesSearchQuery, setGamesSearchQuery] = useState('')
  const [gamesProvider, setGamesProvider] = useState('all')
  const [showBetPopup, setShowBetPopup] = useState(false)
  const [thunderCount, setThunderCount] = useState(5) // Track remaining spins (starts at 5, game ends after 5 spins)

  const quickBetAmounts = ['10', '50', '100', '500', '1000']
  
  // Real slot games from the platform
  const [otherGames] = useState([
    { id: 'dice-roll', name: 'Dice Roll', provider: 'Garbet Games', image: 'https://media.istockphoto.com/id/525032572/photo/gambling-craps-game.jpg?s=1024x1024&w=is&k=20&c=EIaZAJCR2qvuh2ilrT4b4j4DTreeMbOWvWi7URBcQUA=' },
    { id: 2, name: 'Sweet Bonanza', provider: 'Pragmatic Play', image: 'https://media.pinkcasino.co.uk/images/games/sweet-bonanza-super-scatter/sweet-bonanza-super-scatter-tile-auth.jpg' },
    { id: 3, name: 'Gates of Olympus', provider: 'Pragmatic Play', image: 'https://media.pragmaticplay.net/marketing-tools/pragmaticplay/gates-of-olympus-1000/gates-of-olympus-1000.jpg' },
    { id: 4, name: 'Sugar Rush', provider: 'Pragmatic Play', image: 'https://media.pragmaticplay.net/marketing-tools/pragmaticplay/sugar-rush/sugar-rush.jpg' },
    { id: 5, name: 'Big Bass Bonanza', provider: 'Pragmatic Play', image: 'https://media.pragmaticplay.net/marketing-tools/pragmaticplay/big-bass-bonanza/big-bass-bonanza.jpg' },
    { id: 6, name: 'Starlight Princess', provider: 'Pragmatic Play', image: 'https://media.pragmaticplay.net/marketing-tools/pragmaticplay/starlight-princess/starlight-princess.jpg' },
    { id: 7, name: 'The Dog House', provider: 'Pragmatic Play', image: 'https://media.pragmaticplay.net/marketing-tools/pragmaticplay/the-dog-house/the-dog-house.jpg' },
    { id: 8, name: 'Wild West Gold', provider: 'Pragmatic Play', image: 'https://media.pragmaticplay.net/marketing-tools/pragmaticplay/wild-west-gold/wild-west-gold.jpg' },
  ])

  // Helper function to create beep sound using Web Audio API
  const createBeepSound = (frequency, duration, type = 'sine') => {
    if (!soundEnabled || typeof window === 'undefined' || !window.AudioContext && !window.webkitAudioContext) {
      return
    }
    
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      const audioContext = new AudioContext()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = frequency
      oscillator.type = type
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + duration)
    } catch (error) {
      console.error('Error creating beep sound:', error)
    }
  }

  // Helper function to play sound
  const playSound = (soundRef, volume = 0.7, useBeep = false, beepFreq = 800) => {
    if (!soundEnabled) return
    
    if (useBeep) {
      // Use Web Audio API beep as fallback
      createBeepSound(beepFreq, 0.3)
      return
    }
    
    if (!soundRef?.current) return
    
    try {
      // Reset and play audio
      soundRef.current.currentTime = 0
      soundRef.current.volume = volume
      
      const playPromise = soundRef.current.play()
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback to beep sound
          createBeepSound(beepFreq, 0.3)
        })
      }
    } catch (error) {
      console.error('Error playing sound:', error)
      // Fallback to beep sound
      createBeepSound(beepFreq, 0.3)
    }
  }

  // Initialize audio
  useEffect(() => {
    // Create audio elements for sounds
    try {
      // Background music
      bgMusicRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3')
      bgMusicRef.current.loop = true
      bgMusicRef.current.volume = 0.3
      bgMusicRef.current.preload = 'auto'
      
      // Try to load audio files from public folder, fallback to beep sounds
      try {
        // Win sound - try loading from public folder first
        winSoundRef.current = new Audio('/sweet-bonanza-win.mp3')
        winSoundRef.current.volume = 0.7
        winSoundRef.current.preload = 'none' // Changed to prevent 416 errors with empty files
        winSoundRef.current.onerror = () => {
          winSoundRef.current = null
        }
        // Don't call load() - let it load on demand to prevent 416 errors
      } catch (e) {
        winSoundRef.current = null
      }
      
      try {
        // Loss sound
        lossSoundRef.current = new Audio('/sweet-bonanza-loss.mp3')
        lossSoundRef.current.volume = 0.7
        lossSoundRef.current.preload = 'none' // Changed from 'auto' to prevent 416 errors
        lossSoundRef.current.onerror = () => {
          lossSoundRef.current = null
        }
        // Don't call load() immediately - let it load on demand
      } catch (e) {
        lossSoundRef.current = null
      }
      
      try {
        // Spin sound
        spinSoundRef.current = new Audio('/sweet-bonanza-spin.mp3')
        spinSoundRef.current.volume = 0.5
        spinSoundRef.current.preload = 'none' // Changed from 'auto' to prevent 416 errors
        spinSoundRef.current.onerror = () => {
          spinSoundRef.current = null
        }
        // Don't call load() immediately - let it load on demand
      } catch (e) {
        spinSoundRef.current = null
      }

      // Start background music if enabled
      if (musicEnabled && bgMusicRef.current) {
        bgMusicRef.current.play().catch(() => {
          // Autoplay blocked, ignore silently
        })
      }
    } catch (error) {
      console.error('Error initializing audio:', error)
    }

    return () => {
      // Cleanup audio on unmount
      if (bgMusicRef.current) {
        bgMusicRef.current.pause()
        bgMusicRef.current = null
      }
      if (winSoundRef.current) {
        winSoundRef.current.pause()
        winSoundRef.current = null
      }
      if (lossSoundRef.current) {
        lossSoundRef.current.pause()
        lossSoundRef.current = null
      }
      if (spinSoundRef.current) {
        spinSoundRef.current.pause()
        spinSoundRef.current = null
      }
    }
  }, [])

  // Handle music toggle
  useEffect(() => {
    if (bgMusicRef.current) {
      if (musicEnabled) {
        bgMusicRef.current.play().catch(() => {})
      } else {
        bgMusicRef.current.pause()
      }
    }
  }, [musicEnabled])

  // Preload background images
  useEffect(() => {
    const bgImage = new Image()
    bgImage.onload = () => setBgImageLoaded(true)
    bgImage.onerror = () => {
      console.warn('Background image failed to load, continuing anyway')
      setBgImageLoaded(true) // Continue even if image fails
    }
    bgImage.src = '/sweet-bonanza-bg.jpg'
    
    // Set timeout to ensure loading doesn't get stuck
    const timeout = setTimeout(() => {
      setBgImageLoaded(true)
    }, 3000)
    
    return () => clearTimeout(timeout)
  }, [])

  // Loading screen progress animation - only start after logo and bg image are loaded, and user data is loaded
  useEffect(() => {
    // Immediately set loading to false to allow game to open quickly
    setLoading(false)
    
    // Auto-set images as loaded after a short delay if they haven't loaded (ensures game always opens)
    const imageTimeout = setTimeout(() => {
      setLogoLoaded(true)
      setBgImageLoaded(true)
    }, 1000) // Reduced to 1 second for faster loading

    // Safety timeout - if loading takes too long, force completion (ensures game always opens)
    const safetyTimeout = setTimeout(() => {
      setGameLoading(false)
      setLoading(false)
      setLogoLoaded(true)
      setBgImageLoaded(true)
      setLoadingProgress(100)
    }, 2000) // 2 second timeout - game should open quickly
    
    return () => {
      clearTimeout(imageTimeout)
      clearTimeout(safetyTimeout)
    }
  }, []) // Empty dependency array - only run once on mount

  // Progress bar animation - separate effect (runs independently)
  useEffect(() => {
    if (gameLoading && logoLoaded && bgImageLoaded && !loading && loadingProgress < 100) {
      const interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            setTimeout(() => {
              setGameLoading(false)
            }, 200)
            return 100
          }
          return prev + 3 // Faster progress
        })
      }, 50)
      return () => clearInterval(interval)
    }
  }, [gameLoading, logoLoaded, bgImageLoaded, loading, loadingProgress])

  useEffect(() => {
    // Try to get balance from localStorage first (faster initial load)
    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
      if (storedUser?.balance !== undefined && storedUser.balance !== null) {
        const initialBalance = parseFloat(storedUser.balance) || 0
        setBalance(initialBalance)
        setUser(storedUser)
        setLoading(false) // Set loading to false immediately if we have localStorage data
        if (import.meta.env.DEV) {
          console.log('Sweet Bonanza - Initial balance from localStorage:', initialBalance)
        }
      } else {
        // No stored user, but still set loading to false after a short delay
        setLoading(false)
      }
    } catch (e) {
      // Ignore localStorage errors, but still set loading to false
      setLoading(false)
    }
    
    // Then fetch fresh data from server (don't block on this)
    fetchUserData()
    
    // Listen for balance updates from other components
    const handleUserDataUpdate = (event) => {
      if (event.detail?.balance !== undefined && event.detail.balance !== null) {
        const newBalance = parseFloat(event.detail.balance) || 0
        setBalance(newBalance)
        setUser(event.detail)
        if (import.meta.env.DEV) {
          console.log('Sweet Bonanza - Balance updated from event:', newBalance)
        }
      }
    }
    
    window.addEventListener('userDataUpdated', handleUserDataUpdate)
    
    // Also poll for balance updates periodically (every 10 seconds - reduced frequency)
    const balanceInterval = setInterval(() => {
      // Only fetch if not loading and component is still mounted
      if (!loading) {
        fetchUserData()
      }
    }, 10000) // Increased to 10 seconds to reduce load
    
    return () => {
      window.removeEventListener('userDataUpdated', handleUserDataUpdate)
      clearInterval(balanceInterval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchUserData = async () => {
    try {
      // Always ensure loading is false (don't block game)
      setLoading(false)
      
      // Check if user is authenticated
      const token = localStorage.getItem('token')
      if (!token) {
        // Don't block game from opening, just use localStorage data
        try {
          const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
          if (storedUser?.balance !== undefined) {
            setBalance(storedUser.balance)
            setUser(storedUser)
            return
          }
        } catch (e) {
          // Continue to try API call
        }
        return
      }

      const response = await authAPI.me()
      
      // Debug: Log the full response structure
      if (import.meta.env.DEV) {
        console.log('Sweet Bonanza - Full API response:', response)
        console.log('Sweet Bonanza - Response data:', response?.data)
      }
      
      // Handle different response structures
      // Backend returns user directly, axios wraps it in response.data
      const userData = response?.data || response || null
      
      if (userData) {
        setUser(userData)
        // Get balance - check multiple possible locations
        const userBalance = userData.balance !== undefined ? userData.balance : 
                          (userData.user?.balance !== undefined ? userData.user.balance : 0)
        
        setBalance(userBalance)
        
        // Update localStorage to sync with navbar
        updateUserData(userData)
        
        if (import.meta.env.DEV) {
          console.log('Sweet Bonanza - User data:', userData)
          console.log('Sweet Bonanza - User balance set to:', userBalance)
        }
      } else {
        if (import.meta.env.DEV) {
          console.warn('Sweet Bonanza - No user data received from API')
        }
        // Try to get balance from localStorage as fallback
        try {
          const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
          if (storedUser?.balance !== undefined) {
            setBalance(storedUser.balance)
            setUser(storedUser)
            if (import.meta.env.DEV) {
              console.log('Sweet Bonanza - Using balance from localStorage:', storedUser.balance)
            }
          } else {
            setError('Unable to load user data. Please try again.')
          }
        } catch (e) {
          // Ignore localStorage errors
          setError('Unable to load user data. Please try again.')
        }
      }
    } catch (err: any) {
      console.error('Sweet Bonanza - API Error:', err)
      if (import.meta.env.DEV) {
        console.error('Sweet Bonanza - Error fetching user data:', err)
        console.error('Sweet Bonanza - Error response:', err.response)
      }
      
      // Handle authentication errors
      if (err.response?.status === 401) {
        setError('Session expired. Please log in again.')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setTimeout(() => {
          if (onClose) {
            onClose()
          } else {
            window.location.href = '/'
          }
        }, 2000)
      }
      
      // Try to get balance from localStorage as fallback
      try {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
        if (storedUser?.balance !== undefined) {
          setBalance(storedUser.balance)
          setUser(storedUser)
        } else {
          setError('Unable to load user data. Please try again.')
        }
      } catch (e) {
        // Ignore localStorage errors - game should still open
      }
      // Always set loading to false even on error
      setLoading(false)
    } finally {
      // Always ensure loading is false in finally block
      setLoading(false)
      setLoading(false)
    }
  }

  // Get weighted random symbol
  const getWeightedSymbol = () => {
    const totalWeight = Object.values(symbolWeights).reduce((sum, weight) => sum + weight, 0)
    let random = Math.random() * totalWeight
    
    for (const [symbol, weight] of Object.entries(symbolWeights)) {
      random -= weight
      if (random <= 0) {
        return symbol
      }
    }
    return '🍇' // Fallback
  }

  // Calculate financial flow with percentages
  const calculateFinancialFlow = (initialBalance, betAmount, winAmount) => {
    const netChange = winAmount - betAmount
    const newBalance = initialBalance + netChange
    const percentageChange = initialBalance > 0 ? (netChange / initialBalance) * 100 : 0
    
    return {
      initialBalance,
      betAmount,
      winAmount,
      netChange,
      newBalance,
      percentageChange,
      isWin: netChange > 0,
      isLoss: netChange < 0
    }
  }

  // Track balance history with percentages
  const addToBalanceHistory = (flow) => {
    const historyEntry = {
      id: Date.now(),
      timestamp: new Date(),
      ...flow,
      gameType: 'sweet-bonanza'
    }
    
    setBalanceHistory(prev => {
      const updated = [historyEntry, ...prev].slice(0, 20) // Keep last 20 entries
      
      // Calculate cumulative statistics
      if (updated.length > 0) {
        const totalGames = updated.length
        const wins = updated.filter(e => e.isWin).length
        const losses = updated.filter(e => e.isLoss).length
        const totalWinAmount = updated.filter(e => e.isWin).reduce((sum, e) => sum + e.winAmount, 0)
        const totalLossAmount = updated.filter(e => e.isLoss).reduce((sum, e) => sum + Math.abs(e.netChange), 0)
        const winRate = (wins / totalGames) * 100
        
        if (import.meta.env.DEV) {
          console.log('Game Statistics:', {
            totalGames,
            wins,
            losses,
            winRate: winRate.toFixed(2) + '%',
            totalWinAmount,
            totalLossAmount,
            netProfit: totalWinAmount - totalLossAmount
          })
        }
      }
      
      return updated
    })
  }

  const calculateWin = (reelResult) => {
    const symbolCounts = {}
    reelResult.forEach((reel, reelIndex) => {
      reel.forEach((symbol, symbolIndex) => {
        const key = `${symbolIndex}-${symbol}`
        if (!symbolCounts[key]) {
          symbolCounts[key] = { symbol, position: symbolIndex, count: 0, positions: [] }
        }
        symbolCounts[key].count++
        symbolCounts[key].positions.push({ reel: reelIndex, position: symbolIndex })
      })
    })

    let totalWin = 0
    const bet = parseFloat(betAmount) || 0
    const winningPositions = []

    Object.values(symbolCounts).forEach(({ symbol, position, count, positions }) => {
      if (count >= 3) {
        const multipliers = {
          '💎': 100,
          '⭐': 50,
          '🍓': 20,
          '🍎': 15,
          '🍌': 12,
          '🍉': 10,
          '🍋': 8,
          '🍊': 6,
          '🍇': 5
        }
        const baseMultiplier = multipliers[symbol] || 5
        const multiplier = baseMultiplier * (count - 2)
        const win = bet * multiplier
        totalWin += win
        winningPositions.push(...positions)
      }
    })

    const scatterCount = reelResult.flat().filter(s => s === '⭐' || s === '💎').length
    if (scatterCount >= 3) {
      const scatterMultiplier = scatterCount === 3 ? 2 : scatterCount === 4 ? 5 : scatterCount >= 5 ? 10 : 0
      totalWin += bet * scatterMultiplier
    }

    setWinningSymbols(winningPositions)
    return totalWin
  }

  const spinReels = async () => {
    if (spinning) return
    
    const bet = parseFloat(betAmount) || 0
    
    // Validate bet amount
    if (!betAmount || betAmount === '' || betAmount === null) {
      setError('Please enter a bet amount')
      return
    }
    
    if (isNaN(bet) || !isFinite(bet)) {
      setError('Invalid bet amount format')
      return
    }
    
    if (bet <= 0) {
      setError('Bet amount must be greater than 0')
      return
    }
    
    if (bet < 1) {
      setError('Minimum bet amount is ₺1')
      return
    }

    const currentBalance = parseFloat(balance) || 0
    if (bet > currentBalance) {
      setError('Insufficient balance')
      return
    }

    // Reset thunder count if it reaches 0 (game ended)
    if (thunderCount === 0) {
      setThunderCount(5) // Reset for new game
    }

    setSpinning(true)
    setError('')
    setSuccess('')
    setWinAmount(0)
    setIsWinning(false)
    setShowWinAnimation(false)
    setWinningSymbols([])

    // Play spin sound (medium frequency beep)
    playSound(spinSoundRef, 0.5, !spinSoundRef.current, 600)

    const initialBalance = balance

    // Show spinning animation first
    const baseSpinDuration = 2000
    const reelStopDelays = [0, 200, 400, 600, 800, 1000]
    const spinInterval = 50

    setReelSpeeds([100, 100, 100, 100, 100, 100])

    const reelAnimations = reelStopDelays.map((delay, reelIndex) => {
      return new Promise((resolve) => {
        let currentSpin = 0
        const spins = Math.floor((baseSpinDuration + delay) / spinInterval)
        
        const interval = setInterval(() => {
          setReels(prevReels => {
            const newReels = [...prevReels]
            newReels[reelIndex] = Array(5).fill(null).map(() => getWeightedSymbol())
            return newReels
          })
          
          setReelSpeeds(prevSpeeds => {
            const newSpeeds = [...prevSpeeds]
            const progress = currentSpin / spins
            newSpeeds[reelIndex] = 100 * (1 - progress * 0.8)
            return newSpeeds
          })
          
          currentSpin++
          
          if (currentSpin >= spins) {
            clearInterval(interval)
            setReelSpeeds(prevSpeeds => {
              const newSpeeds = [...prevSpeeds]
              newSpeeds[reelIndex] = 0
              return newSpeeds
            })
            resolve()
          }
        }, spinInterval)
      })
    })

    try {
      console.log('Sweet Bonanza - Starting spin with bet:', bet)
      console.log('Sweet Bonanza - Current balance:', balance)
      
      // Call backend API to play game
      const response = await sweetBonanzaAPI.playGame(bet)
      
      // Debug response structure (only in development)
      if (import.meta.env.DEV) {
        console.log('Sweet Bonanza - Game API Response:', response)
        console.log('Sweet Bonanza - Response data:', response.data)
      }
      
      // Handle different response structures
      // Backend returns: { success: true, data: { reels, winAmount, ... } }
      const gameData = response.data?.data || response.data || {}
      
      if (!gameData || typeof gameData !== 'object') {
        console.error('Sweet Bonanza - Invalid response format:', gameData)
        throw new Error('Invalid response format from server')
      }
      
      console.log('Sweet Bonanza - Game data received:', gameData)

      // Wait for animation to complete
      await Promise.all(reelAnimations)

      // Set final reels from backend
      const finalReels = gameData.reels || []
      // Ensure reels are properly formatted as 6 columns with 5 rows each
      const formattedReels = finalReels.length === 6 && finalReels.every(reel => Array.isArray(reel) && reel.length === 5)
        ? finalReels
        : Array(6).fill(null).map(() => Array(5).fill(null).map(() => getWeightedSymbol()))
      setReels(formattedReels)
      setReelSpeeds([0, 0, 0, 0, 0, 0])

      // Extract game results - backend returns these fields
      const win = gameData.winAmount || gameData.actualWin || 0
      const netChange = gameData.netChange || 0
      const percentageChange = gameData.percentageChange || 0
      // Get updated main balance from server (this is the deposited balance)
      const newBalance = gameData.userBalance || gameData.newBalance || gameData.balanceAfter || balance

      setWinAmount(win)
      setBalance(newBalance) // Update local state with main balance
      setWinningSymbols(gameData.winningPositions || [])

      // Calculate financial flow
      const flow = calculateFinancialFlow(initialBalance, bet, win)
      addToBalanceHistory(flow)

      if (win > 0) {
        setSuccess(`🎉 You won ₺${win.toFixed(2)}! (+${percentageChange.toFixed(2)}%)`)
        setIsWinning(true)
        setShowWinAnimation(true)
        setError('') // Clear any previous errors
        
        // Play win sound (high frequency beep for win)
        playSound(winSoundRef, 0.7, !winSoundRef.current, 1000)
        
        setGameHistory(prev => [{
          id: Date.now(),
          bet,
          win,
          result: finalReels,
          timestamp: new Date(),
          percentageChange: percentageChange
        }, ...prev].slice(0, 10))

        setTimeout(() => {
          setIsWinning(false)
          setShowWinAnimation(false)
          setSuccess('') // Clear success message after animation
        }, 3000)
      } else {
        const lossMessage = `No win this time. Lost ${Math.abs(percentageChange).toFixed(2)}%`
        setError(lossMessage)
        setSuccess('') // Clear any previous success messages
        // Play loss sound (low frequency beep for loss)
        playSound(lossSoundRef, 0.7, !lossSoundRef.current, 300)
        
        // Clear error after 5 seconds
        setTimeout(() => {
          setError('')
        }, 5000)
      }

      // Update user data with new main balance (from deposits)
      // This syncs with navbar and other components
      if (user) {
        const updatedUser = { ...user, balance: newBalance }
        updateUserData(updatedUser) // Updates localStorage and triggers navbar update
        setUser(updatedUser)
      }

      // Update thunder count (decrease after each spin)
      setThunderCount(prev => Math.max(0, prev - 1))

      // Refresh user data from server to ensure sync with main balance
      // This ensures the balance displayed is the actual deposited balance
      // Use setTimeout to prevent race conditions and allow UI to update first
      setTimeout(async () => {
        try {
      await fetchUserData()
        } catch (fetchErr) {
          // Silently handle fetch errors - balance is already updated from game response
          if (import.meta.env.DEV) {
            console.warn('Sweet Bonanza - Error refreshing user data:', fetchErr)
          }
        }
      }, 500)
    } catch (err: any) {
      // Stop animations on error
      setReelSpeeds([0, 0, 0, 0, 0, 0])
      
      // Handle different error types
      let errorMessage = 'Failed to play game'
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error
      } else if (err.message) {
        errorMessage = err.message
      }
      
      // Handle specific error codes
      if (err.response?.status === 400) {
        // Bad request - validation error
        errorMessage = errorMessage || 'Invalid request. Please check your bet amount.'
      } else if (err.response?.status === 401) {
        // Unauthorized - session expired
        errorMessage = 'Session expired. Please log in again.'
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        // Redirect to login
        setTimeout(() => {
          if (onClose) {
            onClose()
          } else {
            window.location.href = '/'
          }
        }, 2000)
      } else if (err.response?.status === 403) {
        // Forbidden - account not active
        errorMessage = errorMessage || 'Account is not active. Please contact support.'
      } else if (err.response?.status === 404) {
        // Not found
        errorMessage = 'Game endpoint not found. Please contact support.'
      } else if (err.response?.status === 500) {
        // Server error
        errorMessage = 'Server error. Please try again later.'
      } else if (!err.response) {
        // Network error
        errorMessage = 'Network error. Please check your connection and try again.'
      }
      
      setError(errorMessage)
      setSuccess('') // Clear any success messages
      
      // Auto-clear error after 5 seconds
      setTimeout(() => {
        setError('')
      }, 5000)
      
      // Log error in development
      if (import.meta.env.DEV) {
        console.error('Sweet Bonanza - Game error:', err)
        console.error('Sweet Bonanza - Error response:', err.response)
        console.error('Sweet Bonanza - Error details:', {
          status: err.response?.status,
          message: errorMessage,
          data: err.response?.data
        })
      }
      
      // Refresh balance on error to ensure sync
      try {
        await fetchUserData()
      } catch (fetchErr) {
        // Ignore fetch errors on error recovery
        if (import.meta.env.DEV) {
          console.error('Sweet Bonanza - Error fetching user data after game error:', fetchErr)
        }
      }
    } finally {
      setSpinning(false)
    }
  }

  useEffect(() => {
    if (autoSpin && autoSpinCount > 0 && !spinning) {
      const timer = setTimeout(() => {
        // Check balance before auto-spinning
        const currentBalance = parseFloat(balance) || 0
        const bet = parseFloat(betAmount) || 0
        
        if (currentBalance < bet) {
          setAutoSpin(false)
          setAutoSpinCount(0)
          setError('Insufficient balance for auto-spin')
          return
        }
        
        spinReels()
        setAutoSpinCount(prev => Math.max(0, prev - 1))
      }, 3500) // Wait for animation to complete
      return () => clearTimeout(timer)
    } else if (autoSpinCount === 0 && autoSpin) {
      setAutoSpin(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSpin, autoSpinCount, spinning, balance, betAmount])

  const handleQuickBet = (amount) => {
    setBetAmount(amount)
  }

  const handleAutoSpin = (count = 5) => {
    if (spinning) return
    setAutoSpinCount(count)
    setAutoSpin(true)
    setThunderCount(5) // Reset thunder count for autoplay
    spinReels()
  }

  // Reset thunder count when autoplay finishes
  useEffect(() => {
    if (autoSpinCount === 0 && autoSpin) {
      setThunderCount(5) // Reset to 5 for next game
    }
  }, [autoSpinCount, autoSpin])

  const isWinningPosition = (reelIndex, symbolIndex) => {
    return winningSymbols.some(pos => pos.reel === reelIndex && pos.position === symbolIndex)
  }

  // Max loading timeout - REMOVED to prevent infinite loops (handled in other useEffect)

  // Loading Screen with Pragmatic Play Logo - Show this for all loading states
  if (loading || gameLoading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
          <div className="flex flex-col items-center justify-center">
            {/* PRAGMATIC PLAY Logo Image - Display first */}
            <div className="mb-8 text-center">
              <img 
                src="/pragmaticplay.jpeg" 
                alt="Pragmatic Play" 
                className="w-48 md:w-64 h-auto mx-auto"
                style={{ maxWidth: '300px' }}
                onLoad={() => setLogoLoaded(true)}
                onError={() => setLogoLoaded(true)} // Continue even if logo fails
              />
            </div>
            
            {/* Loading Bar - Only show after logo and bg image are loaded, and user data is loaded */}
            {logoLoaded && bgImageLoaded && !loading && (
              <div className="w-64 md:w-80 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-orange-500 transition-all duration-300 ease-out"
                  style={{ 
                    width: `${loadingProgress}%`,
                    boxShadow: '0 0 10px rgba(255, 165, 0, 0.8)'
                  }}
                ></div>
              </div>
            )}
            {/* Show loading indicator while user data is being fetched */}
            {loading && (
              <div className="w-64 md:w-80 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-orange-500 transition-all duration-300 ease-out animate-pulse"
                  style={{ 
                    width: '30%',
                    boxShadow: '0 0 10px rgba(255, 165, 0, 0.8)'
                  }}
                ></div>
              </div>
            )}
          </div>
        </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-black relative flex w-full flex-col" style={{ 
        width: '100%',
        minHeight: '100vh',
        overflow: 'visible'
      }}>
        {/* Background Image - Sweet Bonanza BG */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: 'url(/sweet-bonanza-bg.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          ></div>
        </div>
        
        
        {/* Win/Loss Overlay - Full Screen with Transparent Gradient */}
        {(showWinAnimation || (error && !spinning && error.includes('No win'))) && (
          <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
              {/* Transparent Gradient Overlay */}
              <div 
                className="absolute inset-0"
                style={{
                  background: showWinAnimation && winAmount > 0
                    ? 'linear-gradient(to bottom, rgba(255,215,0,0.3), rgba(255,20,147,0.3), rgba(255,215,0,0.3))'
                    : 'linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(139,0,0,0.4), rgba(0,0,0,0.5))'
                }}
              ></div>
              
              {/* Win Message with Party Popper Effect */}
              {showWinAnimation && winAmount > 0 && (
                <div className="relative text-center">
                  {/* Party Poppers */}
                  <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 text-6xl animate-bounce">🎉</div>
                  <div className="absolute -top-16 -left-10 text-5xl animate-bounce" style={{ animationDelay: '0.2s' }}>🎊</div>
                  <div className="absolute -top-16 -right-10 text-5xl animate-bounce" style={{ animationDelay: '0.4s' }}>🎈</div>
                  <div className="absolute -top-12 left-1/4 text-4xl animate-bounce" style={{ animationDelay: '0.1s' }}>✨</div>
                  <div className="absolute -top-12 right-1/4 text-4xl animate-bounce" style={{ animationDelay: '0.3s' }}>⭐</div>
                  
                  <div className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 animate-pulse mb-4">
                    🎉 BIG WIN! 🎉
                  </div>
                  <div className="text-4xl md:text-6xl font-black text-yellow-400 animate-pulse">
                    ₺{winAmount.toFixed(2)}
                  </div>
                </div>
              )}
              
              {/* Loss Message with Sad Environment */}
              {error && !spinning && !showWinAnimation && error.includes('No win') && (
                <div className="relative text-center">
                  {/* Sad Emojis */}
                  <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 text-6xl">😢</div>
                  <div className="absolute -top-12 -left-8 text-4xl">😔</div>
                  <div className="absolute -top-12 -right-8 text-4xl">😞</div>
                  
                  <div className="text-4xl md:text-6xl font-black text-red-400 mb-4">
                    {error}
                  </div>
                  <div className="text-2xl md:text-3xl font-medium text-gray-300">
                    Better luck next time!
                  </div>
                </div>
              )}
            </div>
          )}

        <main className="relative flex flex-row items-start justify-center z-10 w-full main-content" style={{ padding: '0.5rem', overflowY: 'auto', height: '100vh', maxHeight: '100vh', position: 'relative', width: '100%' }}>
          {/* Wrapped Container - Title, Golden Banner, Grid, Sidebar, Controls with Game BG */}
          <div className="w-full relative z-20 flex flex-row gap-3 hide-scrollbar" style={{
            backgroundImage: 'url(/sweet-bonanza-bg.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            borderRadius: '12px',
            padding: '0.75rem',
            margin: '0 auto',
            maxWidth: '100%',
            width: '100%',
            height: '100%',
            maxHeight: '100%',
            position: 'relative',
            overflow: 'auto',
            boxSizing: 'border-box'
          }}>
            {/* Main Game Content Area */}
            <div className="flex-1 flex flex-col items-center relative h-full min-h-0 hide-scrollbar" style={{ minWidth: 0, overflowY: 'auto', maxWidth: '100%', boxSizing: 'border-box' }}>
              {/* Balance Display */}
              <div className="w-full text-center relative z-20 mb-2 flex-shrink-0">
                <div className="bg-green-600/90 text-white px-4 py-2 rounded-lg shadow-lg inline-block">
                  <p className="text-lg md:text-xl font-bold">
                    Balance: ₺{balance.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Game Title - SWEET BONANZA Logo Image */}
              <div className="w-full text-center relative z-20 mb-2 flex-shrink-0 flex items-center justify-center">
                <img
                  src="/icons/sweet bonanza.PNG"
                  alt="Sweet Bonanza"
                  className="mx-auto object-contain"
                  style={{
                    height: '180px',
                    width: 'auto',
                    maxWidth: '95%',
                    minHeight: '140px',
                    filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4)) drop-shadow(0 0 20px rgba(255,215,0,0.3))',
                    animation: 'titleBlink 2s ease-in-out infinite',
                    '@media (min-width: 768px)': {
                      height: '220px',
                      minHeight: '180px'
                    },
                    '@media (min-width: 1024px)': {
                      height: '260px',
                      minHeight: '220px'
                    }
                  }}
                  onError={(e) => {
                    // Fallback to text if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = document.createElement('h1');
                    fallback.textContent = 'SWEET BONANZA';
                    fallback.className = 'text-xl md:text-3xl lg:text-4xl xl:text-5xl font-black mb-0 leading-tight relative z-10 titleBlink';
                    fallback.style.cssText = `
                      font-family: Arial Black, sans-serif;
                      font-weight: 900;
                      background: linear-gradient(135deg, #FF1493 0%, #FFD700 25%, #FF69B4 50%, #FFD700 75%, #FF1493 100%);
                      background-size: 200% 200%;
                      -webkit-background-clip: text;
                      -webkit-text-fill-color: transparent;
                      background-clip: text;
                      animation: gradientShift 3s ease infinite, titleBlink 2s ease-in-out infinite;
                      letter-spacing: 2px;
                      line-height: 1.1;
                      text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
                    `;
                    target.parentNode?.appendChild(fallback);
                  }}
                />
              </div>
              

              {/* Mobile Golden Banner - Show above grid on small/medium screens */}
              <div className="lg:hidden w-full mb-2 flex justify-center flex-shrink-0">
                <div className="relative rounded-xl p-2 text-center glowBox " style={{
                  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)',
                  border: '3px solid rgba(255,255,255,0.8)',
                  boxShadow: '0 0 20px rgba(255,215,0,0.8), 0 0 40px rgba(255,215,0,0.6), inset 0 2px 8px rgba(255,255,255,0.5)',
                  animation: 'glowPulse 2s ease-in-out infinite',
                  maxWidth: '250px'
                }}>
                  <div className="text-2xl font-black text-white mb-1" style={{
                    textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                    letterSpacing: '2px'
                  }}>
                    10,000X
                  </div>
                  <div className="text-xs font-bold text-white" style={{
                    textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                  }}>
                    BAHİS KADAR KAZANIN
                  </div>
                </div>
              </div>

              {/* Game Area - Side-by-side Layout with Golden Banner */}
              <div className=" w-full  z-20 flex flex-row items-start justify-center  flex-1 min-h-0" style={{ minHeight: 0, maxWidth: '100%', boxSizing: 'border-box' }}>
                {/* Left Side - Golden Banner and Green Boxes - Desktop only */}
                <div className="relative hidden lg:flex flex-col items-center gap-2 flex-shrink-0" style={{ minWidth: '160px', maxWidth: '180px', marginTop: '1rem', marginLeft: '1rem', marginRight: '-10rem'    }}>
                  {/* 10000x Banner - Golden Box, Glowing */}
                  <div className="relative rounded-xl p-2 md:p-2.5 text-center glowBox flex-shrink-0" style={{
                    background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)',
                    border: '3px solid rgba(255,255,255,0.8)',
                    boxShadow: '0 0 20px rgba(255,215,0,0.8), 0 0 40px rgba(255,215,0,0.6), inset 0 2px 8px rgba(255,255,255,0.5)',
                    animation: 'glowPulse 2s ease-in-out infinite'
                  }}>
                    <div className="text-xl md:text-2xl lg:text-3xl font-black text-white mb-1" style={{
                      textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                      letterSpacing: '2px'
                    }}>
                      10,000X
                    </div>
                    <div className="text-xs font-bold text-white" style={{
                      textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                    }}>
                      BAHİS KADAR
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5" style={{
                      textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                    }}>
                      KAZANIN
                    </div>
                  </div>

                  {/* Green Divs - Wrapped with Neon Glow */}
                  <div className="w-full p-1.5 rounded-xl flex-shrink-0" style={{
                    background: 'rgba(255, 215, 0, 0.1)',
                    border: '2px solid rgba(255, 215, 0, 0.5)',
                    boxShadow: '0 0 15px rgba(255, 215, 0, 0.4), inset 0 0 10px rgba(255, 215, 0, 0.1)',
                    animation: 'neonGlow 2s ease-in-out infinite'
                  }}>
                    <div className="flex flex-col gap-1.5 items-center justify-start w-full">
                      <div className="w-full bg-green-600 rounded-lg p-1.5 text-white text-center cursor-pointer hover:bg-green-700 transition-colors shadow-lg" style={{
                        boxShadow: '0 0 10px rgba(34, 197, 94, 0.5)'
                      }}>
                        <div className="text-xs font-bold mb-0.5">BUY FREE SPINS</div>
                        <div className="text-xs">₺2,000.00</div>
                      </div>
                      <div className="w-full bg-orange-600 rounded-lg p-1.5 text-white text-center cursor-pointer hover:bg-orange-700 transition-colors shadow-lg" style={{
                        boxShadow: '0 0 10px rgba(234, 88, 12, 0.5)'
                      }}>
                        <div className="text-xs font-bold mb-0.5">BUY SUPER FREE SPINS</div>
                        <div className="text-xs">₺10,000.00</div>
                      </div>
                      <div className="w-full bg-green-500 rounded-lg p-1.5 text-white text-center font-bold text-sm shadow-lg" style={{
                        boxShadow: '0 0 10px rgba(34, 197, 94, 0.5)'
                      }}>
                        BET ₺{betAmount}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Center - Game Grid and Sidebar Toggle */}
                <div className="flex-1 flex flex-col items-center justify-center min-h-0 relative" style={{ minWidth: 0, position: 'relative', overflow: 'visible', zIndex: 30, pointerEvents: 'auto' }}>
                  {/* Sidebar Toggle Button - Inside game area, right beside grid - Always visible */}
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      console.log('Sidebar toggle clicked')
                      setShowGamesSidebar(!showGamesSidebar)
                    }}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 z-50 w-10 h-10 md:w-11 md:h-11 bg-purple-600 text-white rounded-full flex items-center justify-center hover:bg-purple-700 transition-all shadow-xl border-2 border-white/30 hover:scale-110 cursor-pointer"
                    style={{ 
                      right: showGamesSidebar ? 'calc(100% + 10px)' : '4px',
                      transition: 'right 0.3s ease-in-out',
                      pointerEvents: 'auto'
                    }}
                    title={showGamesSidebar ? 'Hide Games' : 'Show Games'}
                  >
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showGamesSidebar ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"} />
                    </svg>
                  </button>

                  {/* Reels Container - 6 columns x 5 rows Grid - Sweet Bonanza Style */}
                  <div className="relative rounded-xl md:rounded-2xl p-3 md:p-4 shadow-2xl flex-shrink-0 mx-auto lg:max-w-[560px] lg:w-[560px]" style={{
                    background: 'linear-gradient(135deg, #FF6B9D 0%, #C44569 50%, #F8B500 100%)',
                    border: '8px solid #FFFFFF',
                    borderImage: 'none',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 0 20px rgba(255,255,255,0.3), 0 0 40px rgba(255,182,193,0.5)',
                    position: 'relative',
                    overflow: 'hidden',
                    width: 'min(90vw, 560px, calc(100vw - 1.5rem))',
                    aspectRatio: '6/5',
                    maxWidth: 'min(560px, calc(100vw - 1.5rem))',
                    marginTop: '0.5rem',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                    boxSizing: 'border-box',
                    // Sweet Bonanza candy cane border effect
                    backgroundImage: `
                      repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px),
                      linear-gradient(135deg, #FF6B9D 0%, #C44569 50%, #F8B500 100%)
                    `
                }}>
                  <div className="grid grid-cols-6 grid-rows-5 gap-1.5 md:gap-2  relative z-10 w-full h-full p-1">
                  {reels.map((reel, reelIndex) =>
                      reel.map((symbol, symbolIndex) => {
                        const isWinning = isWinningPosition(reelIndex, symbolIndex)
                        const reelSpeed = reelSpeeds[reelIndex] || 0
                        return (
                          <div
                            key={`${reelIndex}-${symbolIndex}`}
                              className={`flex items-center justify-center transition-all duration-300 relative ${symbol === '⭐' ? 'overflow-visible' : 'overflow-hidden'} ${
                              spinning && reelSpeed > 0
                                  ? 'bg-gradient-to-br from-purple-300/60 to-pink-300/60'
                                : isWinning
                                  ? 'bg-gradient-to-br from-yellow-400/40 via-yellow-500/50 to-orange-500/40'
                                  : 'bg-white/95 backdrop-blur-sm'
                            }`}
                            style={{
                                borderRadius: '12px',
                                border: isWinning 
                                  ? '3px solid #FFD700'
                                  : spinning && reelSpeed > 0
                                  ? '2px solid rgba(147, 51, 234, 0.5)'
                                  : '2px solid rgba(255, 255, 255, 0.8)',
                                boxShadow: isWinning 
                                  ? '0 0 20px rgba(255, 215, 0, 0.8), inset 0 0 15px rgba(255, 255, 255, 0.5)' 
                                  : spinning && reelSpeed > 0
                                  ? '0 2px 8px rgba(0, 0, 0, 0.3), inset 0 0 10px rgba(255,255,255,0.3)'
                                  : '0 2px 6px rgba(0,0,0,0.15), inset 0 0 8px rgba(255,255,255,0.4)',
                              animation: isWinning ? 'winningGlow 0.6s ease-in-out infinite' : undefined,
                                filter: spinning && reelSpeed > 0 ? 'blur(1.5px) brightness(1.2)' : 'none',
                                padding: '6px',
                                transform: isWinning ? 'scale(1.05)' : 'scale(1)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                          >
                              <img
                                src={getSymbolImage(symbol)}
                                alt={symbol}
                                className={`transition-all duration-300 ${symbol === '⭐' ? 'absolute' : 'relative'} z-10 object-contain ${isWinning && symbol !== '⭐' ? 'scale-125' : 'scale-100'}`}
                                style={{
                                  filter: isWinning ? 'drop-shadow(0 0 8px rgba(255,215,0,0.8)) brightness(1.2)' : 'drop-shadow(0 1px 3px rgba(0,0,0,0.2))',
                                  width: symbol === '⭐' ? '85%' : '85%',
                                  height: symbol === '⭐' ? '85%' : '85%',
                                  objectFit: 'contain',
                                  imageRendering: 'auto' as const,
                                  transform: symbol === '⭐' 
                                    ? 'translate(-50%, -50%) scale(1.5)' 
                                    : (isWinning ? 'scale(1.25)' : 'scale(1)'),
                                  left: symbol === '⭐' ? '50%' : undefined,
                                  top: symbol === '⭐' ? '50%' : undefined,
                                  position: symbol === '⭐' ? 'absolute' : 'relative'
                                }}
                                onError={(e) => {
                                  // Fallback to emoji if image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const fallback = document.createElement('span');
                                  fallback.textContent = symbol;
                                  fallback.className = `transition-all duration-300 relative z-10 ${isWinning ? 'scale-125' : ''}`;
                                  fallback.style.fontSize = 'clamp(1.5rem, 3vw, 2rem)';
                                  fallback.style.display = 'flex';
                                  fallback.style.alignItems = 'center';
                                  fallback.style.justifyContent = 'center';
                                  fallback.style.width = '100%';
                                  fallback.style.height = '100%';
                                  target.parentNode?.appendChild(fallback);
                                }}
                              />
                          </div>
                        )
                      })
                  )}
                    </div>
                  </div>

                  {/* Turkish Text - SEMBOLLER EKRANIN HERHANGİ BİR YERİNDE ÖDEME YAPAR */}
                  {/* <div className="mt-2 mb-2 text-center flex-shrink-0">
                    <p className="text-white text-xs md:text-sm font-medium" style={{
                      textShadow: '2px 2px 4px rgba(0,0,0,0.7), 0 0 8px rgba(255,255,255,0.3)',
                      letterSpacing: '0.5px'
                    }}>
                      SEMBOLLER EKRANIN HERHANGİ BİR YERİNDE ÖDEME YAPAR
                    </p>
                  </div> */}

                  {/* Error/Success Messages */}
                  {error && (
                    <div className="mt-2 mb-2 text-center flex-shrink-0">
                      <div className="bg-red-600/90 text-white px-4 py-2 rounded-lg shadow-lg max-w-md mx-auto">
                        <p className="text-sm font-bold">{error}</p>
                      </div>
                    </div>
                  )}
                  {success && (
                    <div className="mt-2 mb-2 text-center flex-shrink-0">
                      <div className="bg-green-600/90 text-white px-4 py-2 rounded-lg shadow-lg max-w-md mx-auto">
                        <p className="text-sm font-bold">{success}</p>
                      </div>
                    </div>
                  )}

                  {/* Bottom Controls - Centered, Below Grid */}
                  <div className="mt-3 mb-3 flex flex-col items-center gap-2 w-full flex-shrink-0 game-controls" style={{ minHeight: 'auto', position: 'relative', zIndex: 50, pointerEvents: 'auto' }}>
                    {/* Mute, Info, and Spin Buttons Row - Centered */}
                    <div className="flex items-center justify-center gap-2 bet-controls" style={{ position: 'relative', zIndex: 51, pointerEvents: 'auto' }}>
                      {/* Vertical Stack of Mute and Info Buttons */}
                      <div className=" flex flex-row -ml-96  gap-1.5">
                        {/* Mute Button - Circular, Smaller */}
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            const newSoundState = !soundEnabled
                            setSoundEnabled(newSoundState)
                            setMusicEnabled(newSoundState)
                            if (bgMusicRef.current) {
                              if (newSoundState) {
                                bgMusicRef.current.play().catch(() => {})
                              } else {
                                bgMusicRef.current.pause()
                              }
                            }
                          }}
                          className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                          title={soundEnabled && musicEnabled ? 'Mute' : 'Unmute'}
                          style={{ minWidth: '44px', minHeight: '44px' }}
                        >
                          {soundEnabled && musicEnabled ? (
                            <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                            </svg>
                          )}
                        </button>

                        {/* Info Icon Button - Circular, Smaller */}
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            setShowGameRules(true)
                          }}
                          className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                          title="Game Rules"
                          style={{ minWidth: '44px', minHeight: '44px' }}
                        >
                          <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      </div>

                      {/* Bet Adjustment Buttons and Spin Button */}
                      <div className="flex flex-col items-center gap-3 absolute ml-72 -mt-12">
  <div className="flex items-center gap-3">

    {/* Minus Button */}
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const current = parseFloat(betAmount) || 10
        const newBet = Math.max(10, current - 10)
        setBetAmount(newBet.toString())
        setShowBetPopup(true)
        setTimeout(() => setShowBetPopup(false), 1500)
      }}
      disabled={spinning || parseFloat(betAmount) <= 10}
      className="w-12 h-12 md:w-14 md:h-14 rounded-full 
        bg-gray-900 hover:bg-gray-800 
        disabled:opacity-50 disabled:cursor-not-allowed 
        flex items-center justify-center 
        text-white font-bold text-2xl 
        transition-all duration-150
        active:scale-90 hover:ring-2 hover:ring-purple-500"
      title="Decrease Bet"
    >
      −
    </button>

    {/* SPIN BUTTON (BIGGEST) */}
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!spinning && parseFloat(betAmount) > 0 && parseFloat(betAmount) <= balance) {
          spinReels()
        } else if (parseFloat(betAmount) <= 0) {
          setError('Please enter a bet amount')
        } else if (parseFloat(betAmount) > balance) {
          setError('Insufficient balance')
        }
      }}
      disabled={spinning || parseFloat(betAmount) <= 0 || parseFloat(betAmount) > balance}
      className="relative w-16 h-16 md:w-20 md:h-20 rounded-full
        bg-gradient-to-br from-purple-700 to-pink-700
        hover:from-purple-800 hover:to-pink-800
        disabled:opacity-50 disabled:cursor-not-allowed
        flex items-center justify-center
        transition-all duration-200
        active:scale-90
        hover:ring-4 hover:ring-pink-500 spinButtonPop"
      title="Spin"
      style={{
        animation:
          !spinning &&
          parseFloat(betAmount) > 0 &&
          parseFloat(betAmount) <= balance
            ? 'spinButtonPop 2s ease-in-out infinite'
            : 'none'
      }}
    >
      <div className="absolute -top-1 -left-1 text-white text-sm">✨</div>

      <svg
        className="w-7 h-7 md:w-9 md:h-9 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
        />
      </svg>
    </button>

    {/* Plus Button */}
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const current = parseFloat(betAmount) || 10
        const maxBet = Math.min(balance, 1000)
        const newBet = Math.min(maxBet, current + 10)
        setBetAmount(newBet.toString())
        setShowBetPopup(true)
        setTimeout(() => setShowBetPopup(false), 1500)
      }}
      disabled={spinning || parseFloat(betAmount) >= balance || parseFloat(betAmount) >= 1000}
      className="w-12 h-12 md:w-14 md:h-14 rounded-full 
        bg-gray-900 hover:bg-gray-800 
        disabled:opacity-50 disabled:cursor-not-allowed 
        flex items-center justify-center 
        text-white font-bold text-2xl 
        transition-all duration-150
        active:scale-90 hover:ring-2 hover:ring-purple-500"
      title="Increase Bet"
    >
      +
    </button>
  </div>

  {/* AUTOPLAY BUTTON */}
  <button
    onClick={(e) => {
      e.preventDefault()
      e.stopPropagation()
      handleAutoSpin(5)
    }}
    disabled={spinning || parseFloat(betAmount) <= 0 || parseFloat(betAmount) > balance || autoSpin}
    className="px-5 py-2.5 
      bg-purple-900 hover:bg-purple-800 
      disabled:opacity-50 disabled:cursor-not-allowed
      text-white text-sm font-bold 
      rounded-xl 
      transition-all duration-150
      active:scale-95 hover:ring-2 hover:ring-purple-500
      flex items-center gap-2"
    title="Autoplay 5 Spins"
  >
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    AUTOPLAY (5)
  </button>
</div>

                      
                      {/* Checkbox with "TEKRAR GÖSTERME" text */}
                      {/* <div className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          id="doNotShowAgain"
                          checked={doNotShowAgain}
                          onChange={(e) => setDoNotShowAgain(e.target.checked)}
                          className="w-4 h-4 md:w-5 md:h-5 rounded border-2 border-yellow-400 bg-transparent text-yellow-400 focus:ring-2 focus:ring-yellow-400 focus:ring-offset-0 cursor-pointer"
                          style={{ accentColor: '#fbbf24' }}
                        />
                        <label htmlFor="doNotShowAgain" className="text-white text-xs md:text-sm font-medium cursor-pointer">
                          TEKRAR GÖSTERME
                        </label>
                      </div> */}
                    </div>
                    
                    </div>
                  </div>
              </div>
            </div>

          {/* Right Sidebar - Other Realtime Games - Beside Game Div */}
            <div 
              className={`bg-white/95 backdrop-blur-md z-40 shadow-2xl overflow-y-auto flex-shrink-0 transition-all duration-300 ease-in-out ${
                showGamesSidebar ? 'w-[280px] md:w-[320px] opacity-100' : 'w-0 opacity-0 overflow-hidden'
              }`}
              style={{ 
                height: '100%', 
                maxHeight: '100%',
                minWidth: showGamesSidebar ? '280px' : '0',
                maxWidth: 'min(320px, 30vw)',
                boxSizing: 'border-box'
              }}
            >
              {showGamesSidebar && (
                <>
                  {/* Sidebar Header */}
                  <div className="bg-purple-600 p-4 flex items-center justify-between sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                      </svg>
                      <span className="text-white font-semibold">Games</span>
                    </div>
                    <button
                      onClick={() => setShowGamesSidebar(false)}
                      className="text-white hover:text-gray-200 transition-colors"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

              {/* Search and Filter */}
              <div className="p-4 border-b border-gray-200">
                <div className="relative mb-3">
                  <input
                    type="text"
                    placeholder="Search By Game Name"
                    value={gamesSearchQuery}
                    onChange={(e) => setGamesSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <svg className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <select
                  value={gamesProvider}
                  onChange={(e) => setGamesProvider(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Providers</option>
                  <option value="Pragmatic Play">Pragmatic Play</option>
                  <option value="NetEnt">NetEnt</option>
                  <option value="Evolution">Evolution</option>
                </select>
              </div>

              {/* Games List */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3">All</h3>
                <div className="grid grid-cols-2 gap-3">
                  {otherGames
                    .filter(game => {
                      const matchesSearch = !gamesSearchQuery || game.name.toLowerCase().includes(gamesSearchQuery.toLowerCase())
                      const matchesProvider = gamesProvider === 'all' || game.provider === gamesProvider
                      return matchesSearch && matchesProvider
                    })
                    .map(game => (
                      <div
                        key={game.id}
                        className="relative cursor-pointer group hover:scale-105 transition-transform"
                        onClick={() => {
                          // Navigate to game or handle click
                          if (game.name === 'Sweet Bonanza') {
                            setShowGamesSidebar(false)
                          } else {
                            // router.push(`/game/${game.id}`)
                          }
                        }}
                      >
                        <div className="aspect-video bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg overflow-hidden relative">
                          {game.image ? (
                            <img src={game.image} alt={game.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">
                              {game.name}
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                        </div>
                        <p className="text-xs text-gray-700 mt-1 font-medium truncate">{game.name}</p>
                      </div>
                    ))}
                </div>
              </div>
                </>
              )}
            </div>
          </div>
        </main>

        {/* Bet Amount Popup */}
        {showBetPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-2xl font-bold text-xl animate-bounce">
              BET: ₺{betAmount}
            </div>
          </div>
        )}

       
        {/* Game Rules Modal */}
        {showGameRules && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4" onClick={() => setShowGameRules(false)}>
            <div className="bg-gradient-to-br from-[#1a0f2e] via-[#2d1b4e] to-[#1a0f2e] rounded-xl md:rounded-2xl p-4 md:p-6 lg:p-8 max-w-2xl w-full mx-2 sm:mx-4 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto border-2 border-white/20 shadow-2xl custom-scrollbar" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 pr-2">
                  SWEET BONANZA - GAME RULES
                </h2>
                <button
                  onClick={() => setShowGameRules(false)}
                  className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all flex-shrink-0"
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined text-white text-lg md:text-xl">close</span>
                </button>
              </div>

              <div className="space-y-4 md:space-y-6 text-white">
                {/* Game Overview */}
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-yellow-400">Game Overview</h3>
                  <p className="text-white/80 leading-relaxed text-sm md:text-base">
                    Sweet Bonanza is a 6-reel, 5-row slot game with a cluster pays mechanic. Match symbols horizontally or vertically to win!
                  </p>
                </div>

                {/* How to Play */}
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-yellow-400">How to Play</h3>
                  <ul className="space-y-2 text-white/80 list-disc list-inside text-sm md:text-base">
                    <li>Set your bet amount using the +/- buttons or quick bet options</li>
                    <li>Click the SPIN button to start the game</li>
                    <li>Match 8 or more identical symbols anywhere on the reels to win</li>
                    <li>Symbols can connect horizontally or vertically</li>
                    <li>More symbols = Higher multiplier!</li>
                  </ul>
                </div>

                {/* Symbol Multipliers */}
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-yellow-400">Symbol Multipliers</h3>
                  <div className="grid grid-cols-3 gap-2 md:gap-3">
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">💎</span>
                      <span className="font-bold text-yellow-400 text-sm md:text-base">100x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">⭐</span>
                      <span className="font-bold text-yellow-400 text-sm md:text-base">50x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍓</span>
                      <span className="font-bold text-pink-400 text-sm md:text-base">20x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍎</span>
                      <span className="font-bold text-red-400 text-sm md:text-base">15x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍌</span>
                      <span className="font-bold text-yellow-300 text-sm md:text-base">12x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍉</span>
                      <span className="font-bold text-green-400 text-sm md:text-base">10x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍊</span>
                      <span className="font-bold text-orange-400 text-sm md:text-base">8x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍋</span>
                      <span className="font-bold text-yellow-300 text-sm md:text-base">6x</span>
                    </div>
                    <div className="bg-white/10 rounded-lg p-2 md:p-3 flex items-center justify-between">
                      <span className="text-2xl md:text-3xl">🍇</span>
                      <span className="font-bold text-purple-400 text-sm md:text-base">5x</span>
                    </div>
                  </div>
                </div>

                {/* Special Features */}
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-yellow-400">Special Features</h3>
                  <ul className="space-y-2 text-white/80 text-sm md:text-base">
                    <li><strong className="text-white">Scatter Symbols (⭐ and 💎):</strong> Can appear anywhere and count towards cluster wins</li>
                    <li><strong className="text-white">Free Spins:</strong> Triggered by 3+ scatter symbols</li>
                    <li><strong className="text-white">Random Multiplier:</strong> Up to 100x multiplier in free spins</li>
                    <li><strong className="text-white">Tumble Feature:</strong> Winning symbols disappear and new ones fall down</li>
                  </ul>
                </div>

                {/* Winning Rules */}
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-yellow-400">Winning Rules</h3>
                  <ul className="space-y-2 text-white/80 list-disc list-inside text-sm md:text-base">
                    <li>Minimum 8 matching symbols required for a win</li>
                    <li>Symbols must be adjacent (horizontally or vertically)</li>
                    <li>Wins are calculated based on symbol multiplier × bet amount</li>
                    <li>Multiple clusters can win simultaneously</li>
                    <li>Maximum win: 21,100x your bet!</li>
                  </ul>
                </div>

                {/* Volatility */}
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 text-yellow-400">Volatility</h3>
                  <p className="text-white/80 text-sm md:text-base">
                    This game has <strong className="text-yellow-400">HIGH VOLATILITY</strong> (5/5). 
                    This means wins may be less frequent but can be significantly larger when they occur.
                  </p>
                </div>
              </div>

              <div className="mt-4 md:mt-6 flex justify-end">
                <button
                  onClick={() => setShowGameRules(false)}
                  className="px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-bold rounded-lg transition-all text-sm md:text-base min-h-[44px]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Custom Animations */}
        <style>{`
          @keyframes winningGlow {
            0%, 100% {
              box-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
              transform: scale(1);
            }
            50% {
              box-shadow: 0 0 40px rgba(255, 215, 0, 1);
              transform: scale(1.1);
            }
          }
          
          @keyframes gradientShift {
            0%, 100% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
          }
          
          @keyframes spinButtonPop {
            0%, 100% {
              transform: translateY(0) scale(1);
            }
            50% {
              transform: translateY(-8px) scale(1.05);
            }
          }
          
          @keyframes titleBlink {
            0%, 100% {
              opacity: 1;
            }
            50% {
              opacity: 0.7;
            }
          }
          
          @keyframes glowPulse {
            0%, 100% {
              box-shadow: 0 0 20px rgba(255,215,0,0.8), 0 0 40px rgba(255,215,0,0.6), inset 0 2px 8px rgba(255,255,255,0.5);
            }
            50% {
              box-shadow: 0 0 30px rgba(255,215,0,1), 0 0 60px rgba(255,215,0,0.8), inset 0 2px 8px rgba(255,255,255,0.7);
            }
          }
          
          @keyframes neonGlow {
            0%, 100% {
              box-shadow: 0 0 15px rgba(255, 215, 0, 0.4), inset 0 0 10px rgba(255, 215, 0, 0.1);
              border-color: rgba(255, 215, 0, 0.5);
            }
            50% {
              box-shadow: 0 0 25px rgba(255, 215, 0, 0.7), 0 0 35px rgba(255, 215, 0, 0.5), inset 0 0 15px rgba(255, 215, 0, 0.2);
              border-color: rgba(255, 215, 0, 0.8);
            }
          }
          
          /* Hide scrollbars but keep scrolling functionality */
          main.main-content,
          .hide-scrollbar,
          .hide-scrollbar * {
            scrollbar-width: none !important; /* Firefox */
            -ms-overflow-style: none !important; /* IE and Edge */
          }
          
          main.main-content::-webkit-scrollbar,
          .hide-scrollbar::-webkit-scrollbar,
          .hide-scrollbar *::-webkit-scrollbar {
            display: none !important; /* Chrome, Safari, Opera */
            width: 0 !important;
            height: 0 !important;
            background: transparent !important;
          }
          
          /* Additional hiding for webkit browsers */
          main.main-content::-webkit-scrollbar-track,
          .hide-scrollbar::-webkit-scrollbar-track,
          .hide-scrollbar *::-webkit-scrollbar-track {
            display: none !important;
            background: transparent !important;
          }
          
          main.main-content::-webkit-scrollbar-thumb,
          .hide-scrollbar::-webkit-scrollbar-thumb,
          .hide-scrollbar *::-webkit-scrollbar-thumb {
            display: none !important;
            background: transparent !important;
          }
          
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          
          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 10px;
          }
          
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: linear-gradient(to bottom, #ff6b9d, #9333ea);
            border-radius: 10px;
          }
          
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(to bottom, #ff8fb3, #a855f7);
          }
          
          /* Mobile Optimizations */
          @media (max-width: 640px) {
            /* Ensure touch targets are at least 44x44px */
            button {
              min-height: 44px;
              min-width: 44px;
            }
            
            /* Improve readability on small screens */
            body {
              -webkit-text-size-adjust: 100%;
              -moz-text-size-adjust: 100%;
              text-size-adjust: 100%;
            }
            
            /* Prevent horizontal scroll */
            * {
              max-width: 100%;
            }
            
            /* Ensure containers don't overflow */
            .game-container,
            .reels-grid,
            .bet-controls {
              max-width: 100vw;
              box-sizing: border-box;
            }
            
            /* Sidebar responsive */
            .sidebar-container {
              max-width: min(320px, 90vw) !important;
            }
            
            /* Optimize animations for mobile performance */
            .animate-spin,
            .animate-pulse,
            .animate-bounce {
              will-change: transform;
            }
          }
          
          /* Tablet optimizations */
          @media (min-width: 641px) and (max-width: 1024px) {
            /* Adjust spacing for tablets */
            .game-container {
              padding: 1rem;
            }
          }
          
          /* Laptop optimizations - Make game smaller */
          @media (min-width: 1025px) and (max-width: 1440px) {
            /* Scale down game area for laptop screens */
            .game-area-laptop {
              transform: scale(0.85) !important;
              transform-origin: center top;
            }
          }
          
          /* Prevent text selection on game elements */
          .game-area * {
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
          }
          
          /* Improve touch interactions */
          @media (hover: none) and (pointer: coarse) {
            button:active {
              transform: scale(0.95);
            }
          }
        `}</style>
        
        {/* Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            className="fixed top-4 right-4 z-50 w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all"
            title="Close Game"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
  )
}

export default SweetBonanzaPage
