import React, { useMemo, useState } from 'react';
import { History, X } from 'lucide-react';
import {
  ALL_SPOTS,
  SPOT_BASE_MULTIPLIERS,
  type BettingHistoryEntry,
  type RoyalSpot,
} from './royalSpinConfig';
import { SPOT_META } from './crazyTimeEngine';
import { HistoryBadgeIcon } from './CrazyTimeArtwork';

interface BettingHistoryDrawerProps {
  history: RoyalSpot[];
  bettingHistory: BettingHistoryEntry[];
  onClose: () => void;
}

type DrawerTab = 'bets' | 'results' | 'paytable';

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--:--';
  return d.toLocaleTimeString('en-GB', { hour12: false });
}

function summarizeBets(bets: Partial<Record<RoyalSpot, number>>): string {
  const entries = (Object.keys(bets) as RoyalSpot[])
    .filter((spot) => (bets[spot] ?? 0) > 0)
    .map((spot) => `${SPOT_META[spot].shortLabel}: ${(bets[spot] ?? 0).toLocaleString()}`);
  return entries.length > 0 ? entries.join(', ') : 'No bet placed';
}

export const BettingHistoryDrawer: React.FC<BettingHistoryDrawerProps> = ({
  history,
  bettingHistory,
  onClose,
}) => {
  const [tab, setTab] = useState<DrawerTab>('bets');

  const frequencyCounts = useMemo(() => {
    const counts: Record<RoyalSpot, number> = {
      '1': 0, '2': 0, '5': 0, '10': 0,
      COIN_FLIP: 0, CASH_HUNT: 0, PACHINKO: 0, CRAZY_TIME: 0,
    };
    for (const s of history) counts[s] = (counts[s] ?? 0) + 1;
    return counts;
  }, [history]);

  return (
    <div data-testid="betting-history-drawer" role="dialog" aria-modal="true" aria-label="Results and Betting History" className="fixed inset-0 z-50 bg-black/72 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-[#111722] border-2 border-[#EAB308] text-white shadow-2xl overflow-hidden">
        <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-white/12 bg-gradient-to-r from-[#0F2C20] via-[#1B122B] to-[#2B0F1A]">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#FDE047]" />
            <h2 className="font-display font-black text-base sm:text-lg text-[#FEF08A]">History &amp; Results</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close history" className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="shrink-0 flex items-center gap-2 px-5 py-2.5 border-b border-white/10 bg-black/25">
          {([
            { key: 'bets' as DrawerTab, label: `Betting History (${bettingHistory.length})` },
            { key: 'results' as DrawerTab, label: `Wheel Results (${history.length})` },
            { key: 'paytable' as DrawerTab, label: 'Multipliers' },
          ]).map((t) => (
            <button key={t.key} type="button" onClick={() => setTab(t.key)} className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold whitespace-nowrap transition ${tab === t.key ? 'bg-amber-400 text-[#231403]' : 'bg-white/8 hover:bg-white/15 text-white/80'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'bets' && (
            bettingHistory.length === 0 ? (
              <div className="py-12 text-center text-sm text-white/60">No completed rounds yet. Place a demo bet and spin the wheel to record your betting history.</div>
            ) : (
              <div className="space-y-2.5">
                {bettingHistory.map((item) => (
                  <div key={item.id} className="rounded-xl bg-white/5 border border-white/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="shrink-0 mt-0.5"><HistoryBadgeIcon spot={item.landedSpot} /></div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-display font-bold text-[#FEF08A]">Round #{item.roundNumber}</span>
                          <span className="text-white/45 tabular-nums">{formatTime(item.timestamp)}</span>
                          <span className="text-white/80 font-semibold">{SPOT_META[item.landedSpot].label} ({item.appliedMultiplier}×)</span>
                          {item.topSlotMatched && <span className="text-[10px] font-bold text-amber-300">Top Slot {item.topSlotMultiplier}×</span>}
                        </div>
                        <div className="text-[11px] text-white/65 truncate">Bets: {summarizeBets(item.bets)}</div>
                        {item.bonusDetail && <div className="text-[11px] text-emerald-300">{item.bonusDetail}</div>}
                      </div>
                    </div>
                    <div className="shrink-0 text-right tabular-nums space-y-0.5">
                      <div className={`font-display font-black text-xs ${item.status === 'WIN' ? 'text-emerald-400' : item.status === 'LOSS' ? 'text-rose-400' : item.status === 'BONUS' ? 'text-amber-300' : 'text-white/55'}`}>
                        {item.status === 'WIN' ? `WIN +${item.totalReturn.toLocaleString()}` : item.status === 'LOSS' ? `LOSS -${item.totalStaked.toLocaleString()}` : item.status === 'BONUS' ? 'BONUS PENDING' : 'NO BET'}
                      </div>
                      <div className="text-[10px] text-white/55">Staked: {item.totalStaked.toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'results' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-bold text-white/65 uppercase tracking-wide mb-2">Latest {history.length} Spins (Newest First)</div>
                <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 justify-items-center bg-black/30 rounded-xl p-3 border border-white/10">
                  {history.map((spot, idx) => <HistoryBadgeIcon key={`${spot}-${idx}`} spot={spot} active={idx === 0} />)}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-white/65 uppercase tracking-wide mb-2">Spot Frequency</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ALL_SPOTS.map((spot) => (
                    <div key={spot} className="rounded-lg bg-white/5 border border-white/10 p-2.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white/85">{SPOT_META[spot].label}</span>
                      <span className="font-display font-black text-sm text-[#FEF08A] tabular-nums">{frequencyCounts[spot]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'paytable' && (
            <div className="space-y-2.5">
              <p className="text-xs text-white/70 mb-2">All multipliers are verified server-side. Virtual demo credits only — no real money.</p>
              {ALL_SPOTS.map((spot) => {
                const meta = SPOT_META[spot];
                const mult = SPOT_BASE_MULTIPLIERS[spot];
                return (
                  <div key={spot} className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <HistoryBadgeIcon spot={spot} />
                      <span className="font-display font-bold text-white">{meta.label}</span>
                    </div>
                    <span className="font-display font-black text-[#FFE875] tabular-nums">
                      {meta.isBonus ? `Interactive Bonus (base ${mult}× · Top Slot up to 20×)` : `Pays ${mult}:1 (Top Slot up to 20×)`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
