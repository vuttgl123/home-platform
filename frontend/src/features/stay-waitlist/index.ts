export const loadWaitingList = async () => ({ Component: (await import('./WaitingPages')).WaitingListPage })
export const loadWaitingNeed = async () => ({ Component: (await import('./WaitingPages')).WaitingNeedPage })
