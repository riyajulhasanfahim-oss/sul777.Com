import React, { useState } from 'react';
import { Pin, RefreshCw, Search, Trophy, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton } from './ArcadeEffects';

interface BetswizExchangeViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

interface MatchItem {
  id: string;
  sport: 'cricket' | 'soccer';
  inPlay: boolean;
  timeLabel: string;
  teamA: string;
  teamB: string;
  scoreNote?: string;
  backOdds: number;
  layOdds: number;
  hasStream?: boolean;
}

const MATCHES: MatchItem[] = [
  {
    id: 'm1',
    sport: 'cricket',
    inPlay: true,
    timeLabel: 'In-Play',
    teamA: 'Northern Districts',
    teamB: 'Canterbury Kings',
    backOdds: 1.84,
    layOdds: 1.88,
    hasStream: true,
  },
  {
    id: 'm2',
    sport: 'cricket',
    inPlay: true,
    timeLabel: 'In-Play',
    teamA: 'India A W',
    teamB: 'England A W',
    scoreNote: 'Ytb : 153/3',
    backOdds: 1.56,
    layOdds: 1.60,
  },
  {
    id: 'm3',
    sport: 'cricket',
    inPlay: true,
    timeLabel: 'In-Play',
    teamA: 'Nepal A',
    teamB: 'Bahrain',
    scoreNote: 'Ytb : 123/5',
    backOdds: 1.42,
    layOdds: 1.46,
  },
  {
    id: 'm4',
    sport: 'cricket',
    inPlay: true,
    timeLabel: 'In-Play',
    teamA: 'Central Smashers',
    teamB: 'Western Warriors',
    backOdds: 2.12,
    layOdds: 2.18,
    hasStream: true,
  },
  {
    id: 'm5',
    sport: 'cricket',
    inPlay: true,
    timeLabel: 'In-Play',
    teamA: 'Melbourne Renegades SRL',
    teamB: 'Adelaide Strikers SRL',
    backOdds: 1.95,
    layOdds: 2.02,
  },
  {
    id: 'm6',
    sport: 'cricket',
    inPlay: false,
    timeLabel: '12:00',
    teamA: 'Joburg Super Kings SRL',
    teamB: 'Durban Super Giants SRL',
    backOdds: 1.78,
    layOdds: 1.82,
  },
  {
    id: 'm7',
    sport: 'cricket',
    inPlay: false,
    timeLabel: '13:00',
    teamA: 'Auckland SRL',
    teamB: 'Central Districts SRL',
    backOdds: 1.90,
    layOdds: 1.96,
  },
  {
    id: 'm8',
    sport: 'cricket',
    inPlay: false,
    timeLabel: '13:30',
    teamA: 'Maldives',
    teamB: 'Bhutan',
    backOdds: 1.68,
    layOdds: 1.74,
  },
  {
    id: 'm9',
    sport: 'soccer',
    inPlay: false,
    timeLabel: '14:00',
    teamA: 'Nairobi Lions',
    teamB: 'Meru Thunders',
    backOdds: 2.05,
    layOdds: 2.12,
    hasStream: true,
  },
];

export const BetswizExchangeView: React.FC<BetswizExchangeViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [sportTab, setSportTab] = useState<'cricket' | 'soccer'>('cricket');
  const [bottomTab, setBottomTab] = useState<'sports' | 'inplay' | 'home'>('home');
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [activeMatch, setActiveMatch] = useState<MatchItem | null>(null);
  const [betSide, setBetSide] = useState<'back' | 'lay'>('back');
  const [stake, setStake] = useState(100);
  const [exposure, setExposure] = useState(0);
  const [placedBets, setPlacedBets] = useState<
    Array<{ id: string; match: string; side: string; odds: number; stake: number }>
  >([]);
  const [showMyBets, setShowMyBets] = useState(false);
  const [notice, setNotice] = useState('');
  const [muted, setMuted] = useState(false);

  const filteredMatches = MATCHES.filter((m) => {
    const matchSport = m.sport === sportTab;
    const matchInPlay = bottomTab === 'inplay' ? m.inPlay : true;
    const matchQuery =
      !query.trim() ||
      m.teamA.toLowerCase().includes(query.toLowerCase()) ||
      m.teamB.toLowerCase().includes(query.toLowerCase());
    return matchSport && matchInPlay && matchQuery;
  });

  const togglePin = (id: string) => {
    playArcadeSound('chip', muted);
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openMatchSlip = (match: MatchItem, side: 'back' | 'lay') => {
    playArcadeSound('chip', muted);
    setActiveMatch(match);
    setBetSide(side);
  };

  const placeExchangeBet = () => {
    if (!activeMatch) return;
    if (balance < stake) {
      setNotice(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    const odds = betSide === 'back' ? activeMatch.backOdds : activeMatch.layOdds;
    onUpdateBalance(-stake);
    setExposure((e) => e + stake);
    playArcadeSound('win', muted);
    setPlacedBets((prev) => [
      {
        id: `${Date.now()}`,
        match: `${activeMatch.teamA} v ${activeMatch.teamB}`,
        side: betSide === 'back' ? activeMatch.teamA : activeMatch.teamB,
        odds,
        stake,
      },
      ...prev,
    ]);
    setNotice(
      language === 'bn'
        ? `ম্যাচ বেট নিশ্চিত! ${betSide.toUpperCase()} @ ${odds} (৳${stake})`
        : `Matched! ${betSide.toUpperCase()} @ ${odds} (৳${stake})`
    );
    setActiveMatch(null);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl bg-white text-[#1E293B] shadow-[0_0_38px_rgba(250,204,21,0.35)] overflow-hidden flex flex-col border-2 border-amber-400/50">
      {/* Top Dark Stadium Exchange Bar */}
      <div className="bg-gradient-to-r from-[#141925] via-[#1E273B] to-[#141925] text-white px-3 py-2 border-b border-amber-400/25 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            setShowMyBets((v) => !v);
            playArcadeSound('chip', muted);
          }}
          className="px-2.5 py-1.5 rounded-lg bg-[#2A3244] hover:bg-[#384258] border border-amber-400/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <span className="w-4 h-4 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#181B22] font-display font-extrabold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(250,204,21,0.7)]">
            $
          </span>
          <span>Bets ({placedBets.length})</span>
        </button>

        <div className="flex items-center gap-2 bg-[#111622] border border-white/10 px-2.5 py-1 rounded-lg text-[11px] font-display tabular-nums">
          <span>
            Main <strong className="text-amber-300">{balance.toFixed(2)}</strong>
          </span>
          <span className="text-slate-500">|</span>
          <span>
            Exp <strong className="text-sky-300">{exposure.toFixed(2)}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
          <button
            type="button"
            onClick={() => {
              playArcadeSound('chip', muted);
              setNotice(language === 'bn' ? 'অডস আপডেট হয়েছে' : 'Odds refreshed');
            }}
            aria-label="Refresh"
            className="w-7 h-7 rounded-lg bg-[#2A3244] flex items-center justify-center text-amber-300 hover:bg-[#384258]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 rounded-lg bg-[#2A3244] flex items-center justify-center text-white hover:bg-red-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* News Bar */}
      <div className="bg-[#1C2230] text-slate-200 px-3 py-1 text-[11px] flex items-center gap-2 border-b border-white/10 shrink-0">
        <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold text-[10px]">
          News
        </span>
        <span className="truncate">
          {game.title} · {language === 'bn' ? 'সরাসরি ক্রিকেট এক্সচেঞ্জ মার্কেট' : 'Live Cricket Exchange Market'}
        </span>
      </div>

      {/* Gold Stadium Sports Strip */}
      <div className="bg-gradient-to-r from-[#F59E0B] via-[#FACC15] to-[#F59E0B] px-2 pt-2 pb-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 shadow-inner">
        <button
          type="button"
          onClick={() => {
            setSportTab('cricket');
            playArcadeSound('chip', muted);
          }}
          className={`relative overflow-hidden px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
            sportTab === 'cricket'
              ? 'bg-[#141925] text-amber-300 shadow-[0_0_12px_rgba(20,25,37,0.45)]'
              : 'bg-white/80 text-[#181B22] hover:bg-white'
          }`}
        >
          <span>Cricket</span>
          <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] leading-none">
            5
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSportTab('soccer');
            playArcadeSound('chip', muted);
          }}
          className={`relative overflow-hidden px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
            sportTab === 'soccer'
              ? 'bg-[#141925] text-amber-300 shadow-[0_0_12px_rgba(20,25,37,0.45)]'
              : 'bg-white/80 text-[#181B22] hover:bg-white'
          }`}
        >
          <span>Soccer</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-700 text-white text-[9px] leading-none">
            1
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowSearch((s) => !s)}
          aria-label="Search matches"
          className="ml-auto w-8 h-8 rounded-lg bg-[#1C2230] text-amber-300 flex items-center justify-center shrink-0 hover:bg-[#2A3244]"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {showSearch && (
        <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 shrink-0">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'bn' ? 'দলের নাম খুঁজুন...' : 'Search team...'}
            className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs focus:outline-none focus:border-[#1B2B44]"
          />
        </div>
      )}

      {/* Highlight Subheader */}
      <div className="bg-gradient-to-r from-[#17253B] via-[#223656] to-[#17253B] text-white px-3 py-1.5 text-xs font-bold tracking-wide flex items-center justify-between shrink-0">
        <span>Highlight</span>
        <div className="flex items-center gap-2 text-[10px] font-semibold">
          <span className="px-2 py-0.5 rounded bg-[#72BBEF] text-[#0F172A]">Back</span>
          <span className="px-2 py-0.5 rounded bg-[#F4A6B8] text-[#0F172A]">Lay</span>
        </div>
      </div>

      {/* Notice / My Bets Drawer */}
      {notice && (
        <div className="animate-jaya-win-pop bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-300 px-3 py-1.5 text-xs text-emerald-900 font-semibold flex items-center justify-between shrink-0">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-emerald-700 font-bold">
            ×
          </button>
        </div>
      )}

      {showMyBets && (
        <div className="bg-slate-50 border-b border-slate-200 p-2.5 space-y-1.5 max-h-36 overflow-y-auto shrink-0">
          <div className="text-xs font-bold text-slate-700">Active Exchange Slips</div>
          {placedBets.length === 0 ? (
            <p className="text-xs text-slate-500">No open bets yet.</p>
          ) : (
            placedBets.map((b) => (
              <div
                key={b.id}
                className="text-[11px] bg-white border border-slate-200 rounded px-2.5 py-1.5 flex justify-between"
              >
                <span className="truncate font-medium">
                  {b.side} @ {b.odds}
                </span>
                <span className="font-display font-bold text-[#1B2B44] tabular-nums">
                  ৳{b.stake}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Match Rows List with Crystal Back/Lay Odds Pills */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-200 bg-white">
        {filteredMatches.map((m) => {
          const isPinned = pinnedIds.includes(m.id);
          return (
            <div
              key={m.id}
              className="px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-amber-50/40 transition-colors"
            >
              <button
                type="button"
                onClick={() => openMatchSlip(m, 'back')}
                className="flex-1 text-left min-w-0"
              >
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      m.inPlay
                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.85)] animate-pulse'
                        : 'bg-slate-300'
                    }`}
                  />
                  {m.hasStream && (
                    <span className="px-1.5 py-[1px] rounded bg-sky-600 text-white text-[9px] font-bold shadow-[0_0_6px_rgba(2,132,199,0.45)]">
                      LIVE
                    </span>
                  )}
                  <span className="px-1 py-[1px] rounded bg-orange-500 text-white text-[9px] font-bold">
                    P
                  </span>
                  <span
                    className={`font-semibold ${
                      m.inPlay ? 'text-emerald-600' : 'text-slate-500'
                    }`}
                  >
                    {m.timeLabel}
                  </span>
                </div>

                <div className="text-[13px] font-bold text-[#0369A1] truncate mt-0.5">
                  {m.teamA}{' '}
                  {m.scoreNote ? (
                    <span className="text-[#059669] font-semibold">{m.scoreNote}</span>
                  ) : (
                    <span className="text-slate-600 font-semibold">v</span>
                  )}{' '}
                  {m.teamB}
                </div>
              </button>

              {/* Quick Crystal Back / Lay Odds Buttons */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openMatchSlip(m, 'back')}
                  className="px-2 py-1.5 rounded-md bg-gradient-to-b from-[#93D2FA] to-[#63B3ED] hover:brightness-105 text-[#0F172A] font-display font-extrabold text-[11px] tabular-nums border border-sky-400/70 shadow-sm"
                >
                  {m.backOdds.toFixed(2)}
                </button>
                <button
                  type="button"
                  onClick={() => openMatchSlip(m, 'lay')}
                  className="px-2 py-1.5 rounded-md bg-gradient-to-b from-[#FBC4D0] to-[#F396AA] hover:brightness-105 text-[#0F172A] font-display font-extrabold text-[11px] tabular-nums border border-rose-400/70 shadow-sm"
                >
                  {m.layOdds.toFixed(2)}
                </button>
                <button
                  type="button"
                  onClick={() => togglePin(m.id)}
                  aria-label="Pin match"
                  className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    isPinned
                      ? 'bg-amber-100 border-amber-400 text-amber-600 shadow-[0_0_8px_rgba(251,191,36,0.4)]'
                      : 'border-slate-300 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Pin className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline Back/Lay Bet Slip Overlay when a match is clicked */}
      {activeMatch && (
        <div className="bg-gradient-to-b from-[#EEF5FC] to-[#E2ECF7] border-t-2 border-[#1B2B44] p-3 space-y-2.5 shrink-0 shadow-[0_-6px_18px_rgba(15,23,42,0.12)]">
          <div className="flex items-center justify-between text-xs font-bold text-[#1B2B44]">
            <span className="truncate">
              {activeMatch.teamA} v {activeMatch.teamB}
            </span>
            <button
              type="button"
              onClick={() => setActiveMatch(null)}
              className="text-slate-500 hover:text-slate-800"
            >
              ×
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setBetSide('back');
                playArcadeSound('chip', muted);
              }}
              className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                betSide === 'back'
                  ? 'bg-gradient-to-b from-[#82CAFA] to-[#5BB2EB] border-[#0284C7] text-slate-900 shadow-sm'
                  : 'bg-sky-100 border-sky-200 text-slate-700'
              }`}
            >
              Back {activeMatch.teamA.split(' ')[0]} · {activeMatch.backOdds.toFixed(2)}
            </button>
            <button
              type="button"
              onClick={() => {
                setBetSide('lay');
                playArcadeSound('chip', muted);
              }}
              className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                betSide === 'lay'
                  ? 'bg-gradient-to-b from-[#F9B4C4] to-[#EE8DA3] border-[#E11D48] text-slate-900 shadow-sm'
                  : 'bg-rose-100 border-rose-200 text-slate-700'
              }`}
            >
              Lay {activeMatch.teamB.split(' ')[0]} · {activeMatch.layOdds.toFixed(2)}
            </button>
          </div>
          <div className="flex items-center gap-2">
            {[100, 500, 1000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setStake(v);
                  playArcadeSound('chip', muted);
                }}
                className={`px-2.5 py-1 rounded text-xs font-display font-bold tabular-nums ${
                  stake === v ? 'bg-[#1B2B44] text-amber-300' : 'bg-white border border-slate-300'
                }`}
              >
                ৳{v}
              </button>
            ))}
            <button
              type="button"
              onClick={placeExchangeBet}
              className="ml-auto px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:brightness-110 text-white text-xs font-bold shadow-[0_0_12px_rgba(16,185,129,0.45)]"
            >
              Place Bet
            </button>
          </div>
        </div>
      )}

      {/* Bottom Dark Exchange Nav */}
      <div className="bg-gradient-to-r from-[#141E30] via-[#1B2B44] to-[#141E30] text-white grid grid-cols-4 text-[11px] font-medium border-t border-amber-400/20 shrink-0">
        <button
          type="button"
          onClick={() => setBottomTab('sports')}
          className={`py-2 flex flex-col items-center gap-0.5 ${
            bottomTab === 'sports' ? 'text-amber-300' : 'text-slate-300'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Sports</span>
        </button>
        <button
          type="button"
          onClick={() => setBottomTab('inplay')}
          className={`py-2 flex flex-col items-center gap-0.5 ${
            bottomTab === 'inplay' ? 'text-amber-300' : 'text-slate-300'
          }`}
        >
          <span className="font-display font-bold text-xs">LIVE</span>
          <span>In-Play</span>
        </button>
        <button
          type="button"
          onClick={() => setBottomTab('home')}
          className={`py-2 flex flex-col items-center gap-0.5 ${
            bottomTab === 'home' ? 'text-amber-300' : 'text-slate-300'
          }`}
        >
          <span className="font-display font-bold text-xs">ALL</span>
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="py-2 flex flex-col items-center gap-0.5 text-slate-300 hover:text-white"
        >
          <X className="w-4 h-4" />
          <span>Exit</span>
        </button>
      </div>
    </div>
  );
};
