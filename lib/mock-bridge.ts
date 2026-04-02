import type {
  UserInfo,
  Balance,
  PaymentRequest,
  PaymentResult,
  AwardCashRequest,
  AwardPointsRequest,
  ToastRequest,
} from './azam-bridge';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const MockBridge = {
  async getUserInfo(): Promise<UserInfo> {
    await delay(300);
    return { phoneNumber: '+255712345678', firstName: 'Amina' };
  },

  async getBalance(): Promise<Balance> {
    await delay(400);
    return { amount: 125_000, currency: 'TZS' };
  },

  async requestPayment(req: PaymentRequest): Promise<PaymentResult> {
    await delay(1200);
    console.log('[MockBridge] requestPayment', req);
    return { success: true, txnId: 'MOCK-TXN-' + Date.now() };
  },

  async awardCash(req: AwardCashRequest): Promise<{ success: boolean }> {
    await delay(800);
    console.log('[MockBridge] awardCash', req);
    return { success: true };
  },

  async awardPoints(req: AwardPointsRequest): Promise<{ success: boolean }> {
    await delay(600);
    console.log('[MockBridge] awardPoints', req);
    return { success: true };
  },

  async closeMiniApp(): Promise<void> {
    await delay(100);
    console.log('[MockBridge] closeMiniApp');
    if (typeof window !== 'undefined') window.history.back();
  },

  async showToast(req: ToastRequest): Promise<void> {
    await delay(50);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mock-toast', { detail: req.message }));
    }
  },

  async vibrate(): Promise<void> {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }
  },
};
