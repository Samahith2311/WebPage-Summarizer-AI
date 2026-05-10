export async function extractYouTubeTranscript(): Promise<string | null> {
  try {
    // Check if we are on a YouTube video page
    if (!window.location.href.includes('youtube.com/watch')) return null;

    // Try to find the transcript from the page data
    // This is a simplified approach, real-world might need more robust scraping or API
    const response = await fetch(window.location.href);
    const text = await response.text();
    
    const ytInitialPlayerResponse = text.match(/ytInitialPlayerResponse\s*=\s*({.+?});/);
    if (!ytInitialPlayerResponse) return null;

    const playerData = JSON.parse(ytInitialPlayerResponse[1]);
    const captionTracks = playerData.captions?.playerCaptionsTracklistRenderer?.captionTracks;
    
    if (captionTracks && captionTracks.length > 0) {
      const trackUrl = captionTracks[0].baseUrl;
      const transcriptResponse = await fetch(trackUrl);
      const transcriptXml = await transcriptResponse.text();
      
      // Basic XML parsing to get text content
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(transcriptXml, "text/xml");
      const textNodes = xmlDoc.getElementsByTagName('text');
      
      let transcriptText = '';
      for (let i = 0; i < textNodes.length; i++) {
        transcriptText += textNodes[i].textContent + ' ';
      }
      
      return transcriptText.trim();
    }
    
    return null;
  } catch (error) {
    console.error('YouTube Transcript Extraction Error:', error);
    return null;
  }
}
