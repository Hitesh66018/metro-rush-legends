export const PokiBridge = {
  async init() {
    if (window.PokiSDK) {
      await window.PokiSDK.init();
      window.PokiSDK.gameLoadingFinished?.();
    }
  },
  gameplayStart() {
    window.PokiSDK?.gameplayStart?.();
  },
  gameplayStop() {
    window.PokiSDK?.gameplayStop?.();
  },
  async rewardedBreak(reason = 'reward') {
    if (window.PokiSDK?.rewardedBreak) return window.PokiSDK.rewardedBreak();
    console.info(`[Ad Placeholder] Rewarded break: ${reason}`);
    return true;
  },
  commercialBreak(reason = 'level-end') {
    if (window.PokiSDK?.commercialBreak) return window.PokiSDK.commercialBreak();
    console.info(`[Ad Placeholder] Commercial break: ${reason}`);
    return Promise.resolve();
  }
};
