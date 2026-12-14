import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FloatingAmbience } from './components/FloatingAmbience.tsx';
import { MusicToggle } from './components/MusicToggle.tsx';
import { ProgressHearts } from './components/ProgressHearts.tsx';
import {
  SITE_CONTENT,
  type AppreciationCardItem,
  type MiniGameOption,
  type MiniGameQuestion,
  type StageId,
} from './data/content.ts';
import { musicController } from './lib/music.ts';
import {
  flushEventQueue,
  hasCompletedBefore,
  resetSessionOnceFlagsForReplay,
  trackEvent,
  trackProposalSubmission,
} from './lib/tracker.ts';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { Appreciation } from './pages/Appreciation.tsx';
import { BuildUp } from './pages/BuildUp.tsx';
import { Celebration } from './pages/Celebration.tsx';
import { Introduction } from './pages/Introduction.tsx';
import { MiniGame } from './pages/MiniGame.tsx';
import { Proposal } from './pages/Proposal.tsx';
import { Welcome } from './pages/Welcome.tsx';

function RomanticStoryExperience() {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<StageId>('welcome');
  const [runNumber, setRunNumber] = useState(1);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [proposalResponse, setProposalResponse] = useState<string | null>(null);

  // Initial website open & session start tracking
  useEffect(() => {
    void flushEventQueue();
    trackEvent(
      'website_opened',
      'welcome',
      { title: SITE_CONTENT.websiteTitle },
      { onceKey: 'website_opened' },
    );
    trackEvent(
      'session_started',
      'welcome',
      { revisit: hasCompletedBefore() },
      { onceKey: 'session_started' },
    );

    if (hasCompletedBefore()) {
      trackEvent(
        'website_revisited',
        'welcome',
        { timestamp: new Date().toISOString() },
        { onceKey: 'website_revisited' },
      );
    }

    return () => {
      musicController.pause();
    };
  }, []);

  const handleToggleMusic = async () => {
    const playing = await musicController.toggle();
    setMusicPlaying(playing);
  };

  const maybeResumeMusicAfterInteraction = () => {
    if (musicController.getSavedPreference() && !musicController.getPlayingState()) {
      void musicController.play().then((playing) => {
        setMusicPlaying(playing);
      });
    }
  };

  const goToStage = (nextStage: StageId, eventName: string, data: Record<string, unknown> = {}) => {
    setStage(nextStage);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    trackEvent(eventName, nextStage, data, {
      onceKey: `run_${runNumber}:${eventName}`,
    });
  };

  const handleOpenSurprise = () => {
    maybeResumeMusicAfterInteraction();
    trackEvent(
      'envelope_clicked',
      'welcome',
      { action: 'envelope_opened' },
      { onceKey: `run_${runNumber}:envelope_clicked` },
    );
    goToStage('introduction', 'introduction_viewed');
  };

  const handleContinueFromIntro = () => {
    goToStage('appreciation', 'appreciation_viewed');
  };

  const handleCardOpened = (card: AppreciationCardItem, totalOpened: number) => {
    trackEvent(
      'appreciation_card_opened',
      'appreciation',
      {
        cardId: card.id,
        cardTitle: card.title,
        totalOpened,
      },
      { onceKey: `run_${runNumber}:card_${card.id}` },
    );
  };

  const handleAllCardsExplored = () => {
    trackEvent(
      'appreciation_explored',
      'appreciation',
      { totalCards: SITE_CONTENT.appreciation.cards.length },
      { onceKey: `run_${runNumber}:appreciation_explored` },
    );
  };

  const handleContinueFromAppreciation = () => {
    goToStage('minigame', 'minigame_started');
  };

  const handleMiniGameAnswer = (
    question: MiniGameQuestion,
    questionIndex: number,
    option: MiniGameOption,
  ) => {
    trackEvent(
      'minigame_answered',
      'minigame',
      {
        questionId: question.id,
        questionIndex,
        question: question.question,
        answer: option.label,
        optionId: option.id,
      },
      { onceKey: `run_${runNumber}:q_${question.id}` },
    );
  };

  const handleCompleteMiniGame = () => {
    goToStage('buildup', 'buildup_opened');
  };

  const handleContinueFromBuildUp = () => {
    goToStage('proposal', 'proposal_revealed');
  };

  const handleProposalResponse = async (label: string, buttonId: string) => {
    setProposalResponse(label);
    await trackProposalSubmission(label, buttonId);

    // Brief pause so "Answer saved ♡" feels special before celebration
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, prefersReducedMotion ? 180 : 750);
    });

    setStage('celebration');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

    trackEvent(
      'celebration_opened',
      'celebration',
      { selectedResponse: label },
      { onceKey: `run_${runNumber}:celebration_opened` },
    );
    trackEvent(
      'website_completed',
      'celebration',
      { selectedResponse: label },
      { onceKey: `run_${runNumber}:website_completed` },
    );
  };

  const handleReplay = () => {
    resetSessionOnceFlagsForReplay();
    const nextRun = runNumber + 1;
    setRunNumber(nextRun);
    setProposalResponse(null);
    setStage('welcome');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    trackEvent('website_revisited', 'welcome', { replayRun: nextRun });
  };

  const backgroundClass =
    stage === 'proposal'
      ? 'bg-[#FCE8EC]'
      : stage === 'buildup'
        ? 'bg-gradient-to-b from-[#FFF9F3] via-[#FCE8EC]/70 to-[#EEE8FA]/65'
        : 'paper-texture';

  return (
    <div
      className={`min-h-screen w-full relative flex flex-col transition-colors duration-700 ${backgroundClass}`}
    >
      <FloatingAmbience stage={stage} />

      {/* Subtle Compact Top Bar (<15% mobile height) */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-3.5 pb-1 flex items-center justify-between gap-3">
        <span className="font-hand text-xl text-[#8B6F68] whitespace-nowrap shrink-0">
          {SITE_CONTENT.websiteTitle}
        </span>

        <ProgressHearts currentStage={stage} />

        <MusicToggle isPlaying={musicPlaying} onToggle={() => void handleToggleMusic()} />
      </header>

      {/* Main Stage Viewport */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-4 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${stage}-${runNumber}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {stage === 'welcome' && (
              <Welcome onOpenSurprise={handleOpenSurprise} />
            )}
            {stage === 'introduction' && (
              <Introduction onContinue={handleContinueFromIntro} />
            )}
            {stage === 'appreciation' && (
              <Appreciation
                onCardOpened={handleCardOpened}
                onAllExplored={handleAllCardsExplored}
                onContinue={handleContinueFromAppreciation}
              />
            )}
            {stage === 'minigame' && (
              <MiniGame
                onAnswerSelected={handleMiniGameAnswer}
                onCompleteGame={handleCompleteMiniGame}
              />
            )}
            {stage === 'buildup' && (
              <BuildUp onContinue={handleContinueFromBuildUp} />
            )}
            {stage === 'proposal' && (
              <Proposal onSelectResponse={handleProposalResponse} />
            )}
            {stage === 'celebration' && (
              <Celebration
                selectedResponse={proposalResponse}
                onReplay={handleReplay}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminDashboard />;
  }

  return <RomanticStoryExperience />;
}
