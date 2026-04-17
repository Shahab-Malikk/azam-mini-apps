export type UserInfo = {
  phoneNumber: string;
  firstName: string;
};

export type Balance = {
  amount: number;
  currency: 'TZS';
};

export type PaymentRequest = {
  amount: number;
  description: string;
};

export type PaymentResult = {
  success: boolean;
  txnId?: string;
};

export type AwardCashRequest = {
  amount: number;
  description: string;
};

export type AwardPointsRequest = {
  points: number;
  reason: string;
};

export type ToastRequest = {
  message: string;
};

interface FlutterInAppWebView {
  callHandler(name: string, ...args: unknown[]): Promise<unknown>;
}

declare global {
  interface Window {
    flutter_inappwebview?: FlutterInAppWebView;
    AzamBridge?: FlutterInAppWebView;
  }
}

function getRawBridge(): Promise<FlutterInAppWebView> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Not in browser'));
      return;
    }
    if (window.flutter_inappwebview) {
      resolve(window.flutter_inappwebview);
      return;
    }
    const onReady = () => {
      if (window.flutter_inappwebview) {
        resolve(window.flutter_inappwebview);
      } else {
        reject(new Error('AzamBridgeReady fired but flutter_inappwebview is undefined'));
      }
      document.removeEventListener('AzamBridgeReady', onReady);
    };
    document.addEventListener('AzamBridgeReady', onReady);
    setTimeout(() => {
      document.removeEventListener('AzamBridgeReady', onReady);
      reject(new Error('AzamBridge timeout'));
    }, 3000);
  });
}

let bridgePromise: Promise<FlutterInAppWebView> | null = null;

function bridge(): Promise<FlutterInAppWebView> {
  if (!bridgePromise) {
    bridgePromise = getRawBridge();
  }
  return bridgePromise;
}

// Called by BridgeProvider when it falls back to mock — clears the rejected singleton
// so AzamBridge is not accidentally used again in that session.
export function resetBridgePromise() {
  bridgePromise = null;
}

export const AzamBridge = {
  async getUserInfo(): Promise<UserInfo> {
    const b = await bridge();
    return b.callHandler('getUserInfo') as Promise<UserInfo>;
  },
  async getBalance(): Promise<Balance> {
    const b = await bridge();
    return b.callHandler('getBalance') as Promise<Balance>;
  },
  async requestPayment(req: PaymentRequest): Promise<PaymentResult> {
    const b = await bridge();
    return b.callHandler('requestPayment', req) as Promise<PaymentResult>;
  },
  async awardCash(req: AwardCashRequest): Promise<{ success: boolean }> {
    const b = await bridge();
    return b.callHandler('awardCash', req) as Promise<{ success: boolean }>;
  },
  async awardPoints(req: AwardPointsRequest): Promise<{ success: boolean }> {
    const b = await bridge();
    return b.callHandler('awardPoints', req) as Promise<{ success: boolean }>;
  },
  async closeMiniApp(): Promise<void> {
    const b = await bridge();
    await b.callHandler('closeMiniApp');
  },
  async showToast(req: ToastRequest): Promise<void> {
    const b = await bridge();
    await b.callHandler('showToast', req);
  },
  async vibrate(): Promise<void> {
    const b = await bridge();
    await b.callHandler('vibrate');
  },
};
