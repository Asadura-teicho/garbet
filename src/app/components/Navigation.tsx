import { Search, User, Menu, Globe, ChevronDown, Tv, Trophy, Grid3x3, Flame, Zap, Ticket, MonitorPlay, Gift, MoreHorizontal, Bell, MessageSquare, Coins } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface NavigationProps {
  onNavigate?: (page: string) => void;
  onShowSignIn?: () => void;
  onShowSignUp?: () => void;
  onShowDeposit?: () => void;
  onShowMessages?: () => void;
}

export function Navigation({ onNavigate, onShowSignIn, onShowSignUp, onShowDeposit, onShowMessages }: NavigationProps = {}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const handleNavClick = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'tr' : 'en');
  };

  // Get current time
  const currentTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      {/* Top Header Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 sm:h-14">
            {/* Left Side - Logo & Special Buttons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Logo */}
              <button 
                onClick={() => handleNavClick('home')} 
                className="text-xl sm:text-2xl font-bold text-purple-700 hover:text-purple-900 transition-colors mr-2"
              >
                Garbet
              </button>

              {/* Special Buttons */}
              <button className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-md text-xs font-bold transition-colors">
                <Tv className="w-3.5 h-3.5" />
                <span>GARBET TV</span>
              </button>
              <button className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-md text-xs font-bold transition-colors">
                <Trophy className="w-3.5 h-3.5" />
                <span>YONCA YILDIZ</span>
              </button>
            </div>

            {/* Right Side - Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Deposit Button */}
              <button 
                onClick={onShowDeposit}
                className="hidden sm:flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-green-500 hover:bg-green-600 text-white rounded-md text-xs font-bold transition-colors"
              >
                <Coins className="w-3.5 h-3.5" />
                <span className="hidden md:inline">DEPOSIT</span>
                <span className="md:hidden">₺</span>
              </button>

              {/* Bonuses Button */}
              <button 
                onClick={() => handleNavClick('promotions')}
                className="hidden sm:flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-md text-xs font-bold transition-colors"
              >
                <Gift className="w-3.5 h-3.5" />
                <span className="hidden md:inline">BONUSES</span>
              </button>

              {/* Messages Button */}
              <button 
                onClick={onShowMessages}
                className="hidden md:flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-md text-xs font-bold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>MESSAGES</span>
              </button>

              {/* Sign In Button */}
              <Button 
                onClick={onShowSignIn}
                className="hidden sm:flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-md text-xs font-bold h-auto"
              >
                <span>SIGN IN</span>
              </Button>

              {/* Register Button */}
              <Button 
                onClick={onShowSignUp}
                className="hidden sm:flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-md text-xs font-bold h-auto"
              >
                <span>REGISTER</span>
              </Button>

              {/* Language & Time */}
              <div className="hidden lg:flex items-center gap-2 ml-2">
                <button 
                  onClick={toggleLanguage}
                  className="flex items-center gap-1 px-2 py-1 hover:bg-gray-100 rounded text-xs font-medium text-gray-700"
                >
                  <span className="text-xs">{language.toUpperCase()}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                <span className="text-xs text-gray-600 font-medium">{currentTime}</span>
                <button className="relative p-1 hover:bg-gray-100 rounded">
                  <Bell className="w-4 h-4 text-gray-600" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              </div>

              {/* Mobile Menu Button */}
              <button 
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-purple-800">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            {/* Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              <button 
                onClick={() => handleNavClick('sports')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <Flame className="w-4 h-4" />
                <span>LIVE BET</span>
              </button>
              <button 
                onClick={() => handleNavClick('sports')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <Trophy className="w-4 h-4" />
                <span>SPORTS</span>
              </button>
              <button 
                onClick={() => handleNavClick('slots')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <Grid3x3 className="w-4 h-4" />
                <span>SLOT GAMES</span>
              </button>
              <button 
                onClick={() => handleNavClick('livecasino')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <Flame className="w-4 h-4" />
                <span>LIVE CASINO</span>
              </button>
              <button 
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>AVI / ZEPPELIN</span>
              </button>
              <button 
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <Ticket className="w-4 h-4" />
                <span>BILET ÇEKILIŞI</span>
              </button>
              <button 
                onClick={() => handleNavClick('tvgames')}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors"
              >
                <MonitorPlay className="w-4 h-4" />
                <span>TV GAMES</span>
              </button>
              <button 
                onClick={() => handleNavClick('promotions')}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-md text-sm font-semibold transition-colors shadow-lg text-white"
              >
                <Gift className="w-4 h-4" />
                <span>PROMOTIONS</span>
              </button>
            </div>

            {/* More Button */}
            <button className="hidden lg:flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-md text-sm font-semibold transition-colors ml-auto">
              <Grid3x3 className="w-4 h-4" />
              <span>More</span>
            </button>

            {/* Mobile View - Horizontal Scroll */}
            <div className="lg:hidden flex items-center gap-1 overflow-x-auto scrollbar-hide w-full py-1">
              <button 
                onClick={() => handleNavClick('sports')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-white hover:bg-white/10 rounded-md text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>LIVE</span>
              </button>
              <button 
                onClick={() => handleNavClick('sports')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-white hover:bg-white/10 rounded-md text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>SPORTS</span>
              </button>
              <button 
                onClick={() => handleNavClick('slots')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-white hover:bg-white/10 rounded-md text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Grid3x3 className="w-3.5 h-3.5" />
                <span>SLOTS</span>
              </button>
              <button 
                onClick={() => handleNavClick('livecasino')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-white hover:bg-white/10 rounded-md text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>CASINO</span>
              </button>
              <button 
                onClick={() => handleNavClick('tvgames')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-white hover:bg-white/10 rounded-md text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <MonitorPlay className="w-3.5 h-3.5" />
                <span>TV</span>
              </button>
              <button 
                onClick={() => handleNavClick('promotions')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 rounded-md text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>PROMOS</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white shadow-lg">
          <div className="max-w-[1920px] mx-auto px-4 py-4 space-y-2">
            <button 
              onClick={() => { handleNavClick('sports'); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg font-medium transition-colors"
            >
              <Flame className="w-5 h-5" />
              <span>LIVE BET</span>
            </button>
            <button 
              onClick={() => { handleNavClick('sports'); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg font-medium transition-colors"
            >
              <Trophy className="w-5 h-5" />
              <span>{t('nav.sports')}</span>
            </button>
            <button 
              onClick={() => { handleNavClick('slots'); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg font-medium transition-colors"
            >
              <Grid3x3 className="w-5 h-5" />
              <span>SLOT GAMES</span>
            </button>
            <button 
              onClick={() => { handleNavClick('livecasino'); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg font-medium transition-colors"
            >
              <Flame className="w-5 h-5" />
              <span>LIVE CASINO</span>
            </button>
            <button 
              onClick={() => { handleNavClick('tvgames'); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg font-medium transition-colors"
            >
              <MonitorPlay className="w-5 h-5" />
              <span>TV GAMES</span>
            </button>
            <button 
              onClick={() => { handleNavClick('promotions'); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg font-medium transition-colors"
            >
              <Gift className="w-5 h-5" />
              <span>PROMOTIONS</span>
            </button>

            {/* Mobile Auth Buttons */}
            <div className="pt-4 space-y-2 border-t border-gray-200 sm:hidden">
              <Button 
                onClick={onShowSignIn}
                className="w-full bg-purple-700 hover:bg-purple-800 text-white font-bold"
              >
                <User className="w-4 h-4 mr-2" />
                SIGN IN
              </Button>
              <Button 
                onClick={onShowSignUp}
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold"
              >
                REGISTER
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}