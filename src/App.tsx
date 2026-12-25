import React, { useState, useEffect } from 'react';
import { 
  FinancialMetric, 
  Match, 
  MatchEvent, 
  NewsItem, 
  OrgTier, 
  Player, 
  SportType, 
  UserProfile,
  UserRole 
} from './types';
import { 
  INITIAL_FINANCIALS, 
  INITIAL_MATCHES, 
  INITIAL_NEWS, 
  INITIAL_PLAYERS, 
  INITIAL_TEAMS 
} from './data/mockData';
import { MOCK_USER_PROFILES } from './data/mockUsers';
import { Header } from './components/Header';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { LiveScoresCenter } from './components/LiveScoresCenter';
import { RostersAndMetrics } from './components/RostersAndMetrics';
import { TournamentSchedule } from './components/TournamentSchedule';
import { FinancialHub } from './components/FinancialHub';
import { NewsAndAlerts } from './components/NewsAndAlerts';
import { BlueprintView } from './components/BlueprintView';
import { StripeCheckoutModal } from './components/StripeCheckoutModal';
import { WithdrawalModal } from './components/WithdrawalModal';
import { AuthModal } from './components/AuthModal';
import { IdentityCardModal } from './components/IdentityCardModal';
import { PushNotificationBanner } from './components/PushNotificationBanner';
import { InstallAppModal } from './components/InstallAppModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AiAnalyticsLab } from './components/AiAnalyticsLab';
import { IotTelemetryHub } from './components/IotTelemetryHub';
import { AcademicHub } from './components/AcademicHub';
import { WifiOff, Download } from 'lucide-react';

export default function App() {
  const [currentSport, setCurrentSport] = useState<SportType>('soccer');
  const [currentTier, setCurrentTier] = useState<OrgTier>('youth');
  const [currentRole, setCurrentRole] = useState<UserRole>('admin');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // User Identity & Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(MOCK_USER_PROFILES.admin);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [isIdentityPassModalOpen, setIsIdentityPassModalOpen] = useState(false);

  // App & PWA Install State
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Application Data States (persisted locally for offline VS Code use)
  const [matches, setMatches] = useState<Match[]>(() => {
    try {
      const saved = window.localStorage.getItem('apg_matches_v1');
      return saved ? JSON.parse(saved) : INITIAL_MATCHES;
    } catch {
      return INITIAL_MATCHES;
    }
  });
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const saved = window.localStorage.getItem('apg_players_v1');
      return saved ? JSON.parse(saved) : INITIAL_PLAYERS;
    } catch {
      return INITIAL_PLAYERS;
    }
  });
  const [financials, setFinancials] = useState<FinancialMetric>(() => {
    try {
      const saved = window.localStorage.getItem('apg_financials_v1');
      return saved ? JSON.parse(saved) : INITIAL_FINANCIALS;
    } catch {
      return INITIAL_FINANCIALS;
    }
  });
  const [news, setNews] = useState<NewsItem[]>(() => {
    try {
      const saved = window.localStorage.getItem('apg_news_v1');
      return saved ? JSON.parse(saved) : INITIAL_NEWS;
    } catch {
      return INITIAL_NEWS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('apg_matches_v1', JSON.stringify(matches));
      window.localStorage.setItem('apg_players_v1', JSON.stringify(players));
      window.localStorage.setItem('apg_financials_v1', JSON.stringify(financials));
      window.localStorage.setItem('apg_news_v1', JSON.stringify(news));
    } catch {
      // Ignore storage quota issues
    }
  }, [matches, players, financials, news]);

  // Interaction Modals & Navigation state
  const [selectedMatchId, setSelectedMatchId] = useState<string>(INITIAL_MATCHES[0].id);
  const [isStripeModalOpen, setIsStripeModalOpen] = useState(false);
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);
  const [stripeCheckoutType, setStripeCheckoutType] = useState<'registration' | 'tuition' | 'ticket'>('registration');
  const [activePushAlert, setActivePushAlert] = useState<{ title: string; message: string } | null>({
    title: 'Apex Pitch Group App Active',
    message: 'App shell initialized. Offline pitch mode and real-time referee WebSockets ready.',
  });

  const liveMatchesCount = matches.filter((m) => m.status === 'live').length;

  // PWA Install Event Listener & Online/Offline status
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleOnline = () => {
      setIsOnline(true);
      handleTriggerPushAlert('Connection Restored', 'Back online! Syncing match telemetry with Apex Pitch Group servers.');
    };

    const handleOffline = () => {
      setIsOnline(false);
      handleTriggerPushAlert('Pitch Offline Mode Active', 'You are currently offline. Match scoring & rosters cached locally.');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handlers
  const handleUpdateMatch = (updatedMatch: Match) => {
    setMatches((prev) => prev.map((m) => (m.id === updatedMatch.id ? updatedMatch : m)));
  };

  const handleAddMatchEvent = (matchId: string, event: Omit<MatchEvent, 'id' | 'timestamp'>) => {
    const newEvt: MatchEvent = {
      ...event,
      id: `evt-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        return {
          ...m,
          events: [newEvt, ...m.events],
        };
      })
    );
  };

  const handleAddPlayer = (newPlayer: Player) => {
    setPlayers((prev) => [newPlayer, ...prev]);
  };

  const handleUpdatePlayer = (updatedPlayer: Player) => {
    setPlayers((prev) => prev.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p)));
  };

  const handlePublishNews = (newItem: NewsItem) => {
    setNews((prev) => [newItem, ...prev]);
  };

  const handleTriggerPushAlert = (title: string, message: string) => {
    setActivePushAlert({ title, message });
  };

  const handlePaymentSuccess = (
    amount: number,
    description: string,
    category: 'registration' | 'tuition' | 'tickets'
  ) => {
    const newTx = {
      id: `tx-${Date.now()}`,
      description,
      amount,
      category,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'succeeded' as const,
      customer: 'Stripe Authenticated User',
      sport: currentSport,
      tier: currentTier,
    };

    setFinancials((prev) => ({
      ...prev,
      totalRevenue: prev.totalRevenue + amount,
      registrationFeesCollected:
        category === 'registration' ? prev.registrationFeesCollected + amount : prev.registrationFeesCollected,
      monthlyRecurringTuition:
        category === 'tuition' ? prev.monthlyRecurringTuition + amount : prev.monthlyRecurringTuition,
      ticketSalesRevenue:
        category === 'tickets' ? prev.ticketSalesRevenue + amount : prev.ticketSalesRevenue,
      recentTransactions: [newTx, ...prev.recentTransactions],
    }));

    handleTriggerPushAlert(
      'Payment Received (Stripe)',
      `Successfully processed payment of $${amount}.00 for ${description}.`
    );
  };

  const handleWithdrawalSuccess = (
    amount: number,
    destination: string,
    speed: 'instant' | 'standard',
    memo: string
  ) => {
    const newTx = {
      id: `tx-po-${Date.now()}`,
      description: `Bank Withdrawal / Payout (${speed === 'instant' ? 'Instant RTP' : 'ACH Standard'}) - ${memo}`,
      amount,
      category: 'payout' as const,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'succeeded' as const,
      customer: destination,
      sport: currentSport,
      tier: currentTier,
    };

    setFinancials((prev) => ({
      ...prev,
      totalRevenue: Math.max(0, prev.totalRevenue - amount),
      payoutStatus: 'in_transit',
      recentTransactions: [newTx, ...prev.recentTransactions],
    }));

    handleTriggerPushAlert(
      'Stripe Bank Withdrawal Dispatched',
      `Successfully initiated ${speed === 'instant' ? 'instant' : 'standard'} withdrawal of $${amount.toLocaleString()} to ${destination}.`
    );
  };

  const handleRoleChange = (newRole: UserRole) => {
    setCurrentRole(newRole);
    if (MOCK_USER_PROFILES[newRole]) {
      setCurrentUser(MOCK_USER_PROFILES[newRole]);
      handleTriggerPushAlert(
        'Identity Role Switched',
        `Active identity updated to ${MOCK_USER_PROFILES[newRole].name} (${newRole.toUpperCase()} - ${MOCK_USER_PROFILES[newRole].sportsIdNumber}).`
      );
    }
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setCurrentRole(user.role);
    setCurrentSport(user.sport);
    setCurrentTier(user.tier);
    handleTriggerPushAlert(
      'Signed In Successfully',
      `Welcome back, ${user.name}! Verified Pass: ${user.sportsIdNumber} (${user.role.toUpperCase()}).`
    );
  };

  const handleSignUpSuccess = (newUser: UserProfile) => {
    setCurrentUser(newUser);
    setCurrentRole(newUser.role);
    setCurrentSport(newUser.sport);
    setCurrentTier(newUser.tier);
    handleTriggerPushAlert(
      'Digital Sports ID Issued',
      `Accreditation granted to ${newUser.name}. Sports Pass #${newUser.sportsIdNumber} is active.`
    );
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    handleTriggerPushAlert(
      'Signed Out',
      'You have been logged out of the Apex Pitch Group platform. Guest browsing mode active.'
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-black">
      
      {/* Top Application Header */}
      <Header
        currentSport={currentSport}
        onSportChange={setCurrentSport}
        currentTier={currentTier}
        onTierChange={setCurrentTier}
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        liveMatchesCount={liveMatchesCount}
        onOpenLiveScores={() => {
          setActiveTab('live-scores');
        }}
        onOpenBlueprint={() => {
          setActiveTab('blueprint');
        }}
        currentUser={currentUser}
        onOpenAuth={(mode) => {
          setAuthModalMode(mode);
          setIsAuthModalOpen(true);
        }}
        onOpenIdentityPass={() => {
          setIsIdentityPassModalOpen(true);
        }}
        onOpenInstallApp={() => {
          setIsInstallModalOpen(true);
        }}
      />

      {/* Offline Status Alert Bar */}
      {!isOnline && (
        <div className="bg-amber-600/90 text-black px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 border-b border-amber-500 shadow-md">
          <WifiOff className="w-4 h-4" />
          <span>Pitch Offline Mode Active — match scoring cached locally on device</span>
        </div>
      )}

      {/* Real-time Push Notification Simulation Banner */}
      {activePushAlert && (
        <PushNotificationBanner
          title={activePushAlert.title}
          message={activePushAlert.message}
          onDismiss={() => setActivePushAlert(null)}
        />
      )}

      {/* Main Workspace Body: Sidebar + Dynamic Content Container */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto pb-20 md:pb-6">
        
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          currentSport={currentSport}
          currentTier={currentTier}
          liveMatchesCount={liveMatchesCount}
          currentUser={currentUser}
          onOpenAuth={(mode) => {
            setAuthModalMode(mode);
            setIsAuthModalOpen(true);
          }}
          onOpenIdentityPass={() => {
            setIsIdentityPassModalOpen(true);
          }}
          onOpenInstallApp={() => {
            setIsInstallModalOpen(true);
          }}
        />

        {/* Tab Content Panels */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {activeTab === 'overview' && (
            <OverviewDashboard
              currentSport={currentSport}
              currentTier={currentTier}
              matches={matches}
              teams={teams}
              players={players}
              financials={financials}
              news={news}
              onSelectMatch={(matchId) => {
                setSelectedMatchId(matchId);
                setActiveTab('live-scores');
              }}
              onOpenScorekeeper={(matchId) => {
                setSelectedMatchId(matchId);
                setActiveTab('live-scores');
              }}
              onOpenTab={setActiveTab}
              onOpenStripeCheckout={(type) => {
                setStripeCheckoutType(type);
                setIsStripeModalOpen(true);
              }}
              onOpenWithdrawal={() => setIsWithdrawalModalOpen(true)}
              onSendInstantAlert={() => {
                handleTriggerPushAlert(
                  'Lightning Safety Alarm',
                  'Fields 3 & 4 outdoor fixtures paused immediately due to detected lightning within 8 miles.'
                );
              }}
            />
          )}

          {activeTab === 'live-scores' && (
            <LiveScoresCenter
              matches={matches}
              selectedMatchId={selectedMatchId}
              onUpdateMatch={handleUpdateMatch}
              onAddMatchEvent={handleAddMatchEvent}
            />
          )}

          {activeTab === 'rosters' && (
            <RostersAndMetrics
              players={players}
              teams={teams}
              currentSport={currentSport}
              currentTier={currentTier}
              onAddPlayer={handleAddPlayer}
              onUpdatePlayer={handleUpdatePlayer}
            />
          )}

          {activeTab === 'tournaments' && (
            <TournamentSchedule
              teams={teams}
              currentSport={currentSport}
              currentTier={currentTier}
            />
          )}

          {activeTab === 'fintech' && (
            <FinancialHub
              financials={financials}
              currentSport={currentSport}
              currentTier={currentTier}
              onOpenStripeCheckout={(type) => {
                setStripeCheckoutType(type);
                setIsStripeModalOpen(true);
              }}
              onOpenWithdrawal={() => setIsWithdrawalModalOpen(true)}
            />
          )}

          {activeTab === 'news' && (
            <NewsAndAlerts
              news={news}
              currentSport={currentSport}
              currentTier={currentTier}
              onPublishNews={handlePublishNews}
              onSendInstantAlert={handleTriggerPushAlert}
            />
          )}

          {activeTab === 'ai-lab' && (
            <AiAnalyticsLab
              players={players}
              teams={teams}
              currentSport={currentSport}
            />
          )}

          {activeTab === 'iot-hub' && (
            <IotTelemetryHub
              onTriggerSafetyAlert={handleTriggerPushAlert}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'academic-hub' && <AcademicHub />}

          {activeTab === 'blueprint' && <BlueprintView />}
        </main>
      </div>

      {/* Stripe Connect Checkout Simulator */}
      <StripeCheckoutModal
        isOpen={isStripeModalOpen}
        onClose={() => setIsStripeModalOpen(false)}
        checkoutType={stripeCheckoutType}
        currentSport={currentSport}
        currentTier={currentTier}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Stripe Connect Instant Bank Withdrawal Modal */}
      <WithdrawalModal
        isOpen={isWithdrawalModalOpen}
        onClose={() => setIsWithdrawalModalOpen(false)}
        availableBalance={financials.totalRevenue}
        currentSport={currentSport}
        currentTier={currentTier}
        onConfirmWithdrawal={handleWithdrawalSuccess}
      />

      {/* User Sign Up & Login Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onSignUpSuccess={handleSignUpSuccess}
      />

      {/* Digital Sports ID Card & Accreditation Modal */}
      {currentUser && (
        <IdentityCardModal
          isOpen={isIdentityPassModalOpen}
          onClose={() => setIsIdentityPassModalOpen(false)}
          user={currentUser}
          onSwitchUser={() => {
            setIsIdentityPassModalOpen(false);
            setAuthModalMode('login');
            setIsAuthModalOpen(true);
          }}
          onSignOut={handleSignOut}
        />
      )}

      {/* PWA / Native App Install Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        currentSport={currentSport}
        deferredPrompt={deferredPrompt}
        onInstallSuccess={() => {
          handleTriggerPushAlert(
            'App Ready on Home Screen',
            'Apex Pitch Group has been added to your device. You can now launch it directly as a standalone app.'
          );
        }}
      />

      {/* Mobile Bottom Navigation Dock */}
      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentSport={currentSport}
        liveMatchesCount={liveMatchesCount}
        currentUser={currentUser}
        onOpenIdentityPass={() => setIsIdentityPassModalOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />
    </div>
  );
}
