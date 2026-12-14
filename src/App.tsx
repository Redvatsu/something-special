import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FloatingAmbience } from './components/FloatingAmbience.tsx';
import { MusicToggle } from './components/MusicToggle.tsx';
import { ProgressHearts } from './components/ProgressHearts.tsx';
import {
  SITE_CONTENT,
  type AdventureOption,
  type AppreciationCardItem,
  type LetterItem,
  type StageId,
  type ThisOrThatOption,
  type ThisOrThatRound,
} from './data/content.ts';
import { musicController } from './lib/music.ts';
import {
  flushEventQueue,
  hasVisitedBefore,
  markVisitedLocally,
  startNewReplaySession,
  trackEvent,
  trackImmediateEvent,
  trackProposalSubmission,
} from './lib/tracker.ts';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { Appreciation } from './pages/Appreciation.tsx';
import { BuildUp } from './pages/BuildUp.tsx';
import { Celebration } from './pages/Celebration.tsx';
import { FirstAdventure } from './pages/FirstAdventure.tsx';
import { Introduction } from './pages/Introduction.tsx';
import { Letters } from './pages/Letters.tsx';
import { MiniGame } from './pages/MiniGame.tsx';
import { Proposal } from './pages/Proposal.tsx';
import { Welcome } from './pages/Welcome.tsx';

function RomanticStoryExperience() {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<StageId>('welcome');
  const [runNumber, setRunNumber] = useState(1);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [selectedAdventure, setSelectedAdventure] = useState<string | null>(null);
  const [proposalResponse, setProposalResponse] = useState<string | null>(null);

  useEffect(() => {
    const isRevisit = hasVisitedBefore();
    markVisitedLocally();

    void flushEventQueue();
    trackEvent(
      'website_opened',
      'welcome',
      { title: SITE_CONTENT.websiteTitle, revisit: isRevisit },
      { onceKey: 'website_opened' },
    );
    trackEvent(
      'session_started',
      'welcome',
      { revisit: isRevisit },
      { onceKey: 'session_started' },
    );

    if (isRevisit) {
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

  const goToStage = (
    nextStage: StageId,
    eventName: string,
    data: Record<string, unknown> = {},
  ) => {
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
    goToStage('letters', 'letters_viewed');
  };

  const handleLetterOpened = (letter: LetterItem, totalOpened: number) => {
    trackEvent(
      'letter_opened',
      'letters',
      {
        letterId: letter.id,
        letterTitle: letter.prompt,
        totalOpened,
      },
      { onceKey: `run_${runNumber}:letter_${letter.id}` },
    );
  };

  const handleAllLettersOpened = () => {
    trackEvent(
      'letters_explored',
      'letters',
      { totalLetters: SITE_CONTENT.letters.items.length },
      { onceKey: `run_${runNumber}:letters_explored` },
    );
  };

  const handleContinueFromLetters = () => {
    goToStage('minigame', 'minigame_started');
  };

  const handleMiniGameAnswer = (
    round: ThisOrThatRound,
    roundIndex: number,
    option: ThisOrThatOption,
  ) => {
    trackEvent(
      'minigame_answered',
      'minigame',
      {
        questionId: round.id,
        questionIndex: roundIndex,
        question: round.prompt,
        answer: option.label,
        optionId: option.id,
      },
      { onceKey: `run_${runNumber}:round_${round.id}` },
    );

    if (roundIndex === SITE_CONTENT.miniGame.rounds.length) {
      trackEvent(
        'minigame_completed',
        'minigame',
        { totalRounds: SITE_CONTENT.miniGame.rounds.length },
        { onceKey: `run_${runNumber}:minigame_completed` },
      );
    }
  };

  const handleCompleteMiniGame = () => {
    goToStage('adventure', 'adventure_viewed');
  };

  const handleSelectAdventure = async (option: AdventureOption) => {
    setSelectedAdventure(option.title);
    await trackImmediateEvent(
      'date_preference_selected',
      'adventure',
      {
        adventureId: option.id,
        adventureTitle: option.title,
      },
    );
  };

  const handleContinueFromAdventure = () => {
    goToStage('buildup', 'buildup_opened');
  };

  const handleContinueFromBuildUp = () => {
    goToStage('proposal', 'proposal_revealed');
  };

  const handleProposalResponse = async (label: string, buttonId: string) => {
    setProposalResponse(label);
    await trackProposalSubmission(label, buttonId);

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, prefersReducedMotion ? 180 : 750);
    });

    setStage('celebration');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

    trackEvent(
      'celebration_opened',
      'celebration',
      { selectedResponse: label, selectedAdventure },
      { onceKey: `run_${runNumber}:celebration_opened` },
    );
    trackEvent(
      'website_completed',
      'celebration',
      { selectedResponse: label, selectedAdventure },
      { onceKey: `run_${runNumber}:website_completed` },
    );
  };

  const handleReplay = () => {
    startNewReplaySession();
    const nextRun = runNumber + 1;
    setRunNumber(nextRun);
    setSelectedAdventure(null);
    setProposalResponse(null);
    setStage('welcome');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    trackEvent(
      'website_revisited',
      'welcome',
      { replayRun: nextRun },
      { onceKey: `replay_${nextRun}:website_revisited` },
    );
    trackEvent(
      'session_started',
      'welcome',
      { revisit: true, replayRun: nextRun },
      { onceKey: `replay_${nextRun}:session_started` },
    );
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

      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-3.5 pb-1 flex items-center justify-between gap-3">
        <span className="font-hand text-xl text-[#8B6F68] whitespace-nowrap shrink-0">
          {SITE_CONTENT.websiteTitle}
        </span>

        <ProgressHearts currentStage={stage} />

        <MusicToggle isPlaying={musicPlaying} onToggle={() => void handleToggleMusic()} />
      </header>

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
            {stage === 'letters' && (
              <Letters
                onLetterOpened={handleLetterOpened}
                onAllLettersOpened={handleAllLettersOpened}
                onContinue={handleContinueFromLetters}
              />
            )}
            {stage === 'minigame' && (
              <MiniGame
                onAnswerSelected={handleMiniGameAnswer}
                onCompleteGame={handleCompleteMiniGame}
              />
            )}
            {stage === 'adventure' && (
              <FirstAdventure
                onSelectAdventure={handleSelectAdventure}
                onContinue={handleContinueFromAdventure}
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
                selectedAdventure={selectedAdventure}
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
