export type EntryPopupStep = 'splash' | 'announcement' | 'app_download' | 'done';

export type EntryPopupAction = 'splash_complete' | 'close_announcement' | 'close_app_download' | 'dismiss_all';

export function shouldShowEntryPopupsOnLoad(hash: string): boolean {
  const normalized = (hash || '').trim().toLowerCase();
  if (!normalized || normalized === '#' || normalized === '#top' || normalized === '#lobby') {
    return true;
  }
  return false;
}

export function getInitialEntryPopupStep(hash: string): EntryPopupStep {
  return shouldShowEntryPopupsOnLoad(hash) ? 'splash' : 'done';
}

export function nextEntryPopupStep(
  current: EntryPopupStep,
  action: EntryPopupAction
): EntryPopupStep {
  if (action === 'dismiss_all') return 'done';

  if (current === 'splash' && action === 'splash_complete') {
    return 'announcement';
  }
  if (current === 'announcement' && action === 'close_announcement') {
    return 'app_download';
  }
  if (current === 'app_download' && action === 'close_app_download') {
    return 'done';
  }
  return current;
}
