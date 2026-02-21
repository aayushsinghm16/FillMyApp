import { handleMessage } from './messageRouter';
import type { BackgroundMessage } from '@shared/types/messages';

chrome.runtime.onInstalled.addListener(() => {
  console.log('FillMyApp installed');
});

chrome.runtime.onMessage.addListener(
  (message: BackgroundMessage, _sender, sendResponse) => {
    handleMessage(message).then(sendResponse);
    return true; // Keep message channel open for async response
  },
);
