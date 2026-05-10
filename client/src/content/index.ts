import { Readability } from '@mozilla/readability';
import DOMPurify from 'dompurify';
import { extractYouTubeTranscript } from '../utils/youtube';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'EXTRACT_CONTENT') {
    (async () => {
      try {
        // Handle YouTube specially
        if (window.location.href.includes('youtube.com/watch')) {
          const transcript = await extractYouTubeTranscript();
          if (transcript) {
            sendResponse({
              success: true,
              data: {
                title: document.title,
                content: transcript,
                url: window.location.href,
                favicon: getFavicon(),
                isYouTube: true
              }
            });
            return;
          }
        }

        const documentClone = document.cloneNode(true) as Document;
      const reader = new Readability(documentClone);
      const article = reader.parse();

      if (article) {
        // Sanitize content
        const cleanContent = article.textContent; // Using textContent for AI processing
        const cleanHtml = DOMPurify.sanitize(article.content || '');

        sendResponse({
          success: true,
          data: {
            title: article.title,
            content: cleanContent,
            html: cleanHtml,
            excerpt: article.excerpt,
            byline: article.byline,
            siteName: article.siteName,
            url: window.location.href,
            favicon: getFavicon()
          }
        });
        } else {
          sendResponse({ success: false, error: 'Failed to parse article' });
        }
      } catch (error) {
        console.error('Extraction Error:', error);
        sendResponse({ success: false, error: 'Extraction failed' });
      }
    })();
  }
  return true; // Keep message channel open for async response
});

function getFavicon() {
  const favicon = document.querySelector('link[rel="icon"]') || 
                  document.querySelector('link[rel="shortcut icon"]');
  return favicon ? (favicon as HTMLLinkElement).href : null;
}

// Support for selected text summarization
document.addEventListener('mouseup', () => {
  const selection = window.getSelection()?.toString().trim();
  if (selection && selection.length > 10) {
    // We could show a floating button here
    chrome.runtime.sendMessage({
      type: 'TEXT_SELECTED',
      text: selection
    });
  }
});
