/* ============================================
   YOUTUBE PROCESSOR - EXTRACT AUDIO FROM YOUTUBE
   ============================================ */

class YouTubeProcessor {
    constructor() {
        this.youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
        this.shortYoutubeRegex = /youtu\.be\/([a-zA-Z0-9_-]{11})/;
    }

    /**
     * Extrai o ID do vídeo de um link do YouTube
     * @param {string} url - URL do YouTube
     * @returns {string|null} - ID do vídeo ou null
     */
    extractVideoId(url) {
        if (!url) return null;

        // Tenta com regex curto primeiro (youtu.be)
        let match = url.match(this.shortYoutubeRegex);
        if (match && match[1]) return match[1];

        // Tenta com regex completo
        match = url.match(this.youtubeRegex);
        if (match && match[1]) return match[1];

        return null;
    }

    /**
     * Verifica se uma URL é um link do YouTube
     * @param {string} url - URL para verificar
     * @returns {boolean}
     */
    isYouTubeUrl(url) {
        if (!url) return false;
        return this.youtubeRegex.test(url) || this.shortYoutubeRegex.test(url);
    }

    /**
     * Gera URL de proxy para extrair áudio do YouTube
     * Usa o serviço yt-api.herokuapp.com que extrai o áudio
     * @param {string} videoId - ID do vídeo
     * @returns {string} - URL do proxy de áudio
     */
    getAudioProxyUrl(videoId) {
        // Serviço que extrai áudio do YouTube em formato MP3
        return `https://yt-api.herokuapp.com/audio?v=${videoId}`;
    }

    /**
     * Gera URL alternativa de proxy
     * @param {string} videoId - ID do vídeo
     * @returns {string}
     */
    getAlternativeProxyUrl(videoId) {
        // Alternativa: usa invidious (frontend privado do YouTube)
        return `https://inv.riverside.rocks/api/v1/videos/${videoId}`;
    }

    /**
     * Processa uma URL (YouTube ou áudio direto)
     * @param {string} url - URL para processar
     * @returns {object} - {type: 'youtube'|'audio'|'invalid', url: string, videoId?: string}
     */
    processUrl(url) {
        if (!url) {
            return { type: 'invalid', url: null };
        }

        if (this.isYouTubeUrl(url)) {
            const videoId = this.extractVideoId(url);
            return {
                type: 'youtube',
                url: url,
                videoId: videoId,
                audioUrl: this.getAudioProxyUrl(videoId),
                alternativeUrl: this.getAlternativeProxyUrl(videoId)
            };
        }

        // Assume que é uma URL de áudio direto
        return {
            type: 'audio',
            url: url
        };
    }

    /**
     * Formata uma URL do YouTube para exibição
     * @param {string} url - URL do YouTube
     * @returns {string} - URL formatada
     */
    formatYouTubeUrl(url) {
        const videoId = this.extractVideoId(url);
        if (!videoId) return url;

        return `https://youtu.be/${videoId}`;
    }

    /**
     * Cria um link para abrir o vídeo no YouTube
     * @param {string} videoId - ID do vídeo
     * @returns {string} - URL do YouTube
     */
    getYouTubeLink(videoId) {
        return `https://www.youtube.com/watch?v=${videoId}`;
    }

    /**
     * Extrai informações do vídeo via API
     * @param {string} videoId - ID do vídeo
     * @returns {Promise<object>} - Informações do vídeo
     */
    async getVideoInfo(videoId) {
        try {
            const response = await fetch(`https://yt-api.herokuapp.com/video?v=${videoId}`);
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.error('Error fetching video info:', error);
        }
        return null;
    }
}

// Instância global
const youtubeProcessor = new YouTubeProcessor();

// Função auxiliar para converter YouTube URL em player
function getAudioPlayerForUrl(url) {
    const processed = youtubeProcessor.processUrl(url);
    
    if (processed.type === 'youtube') {
        // Retorna um objeto que pode ser usado pelo player
        return {
            isYouTube: true,
            videoId: processed.videoId,
            originalUrl: url,
            audioUrl: processed.audioUrl,
            youtubeLink: youtubeProcessor.getYouTubeLink(processed.videoId)
        };
    }
    
    return {
        isYouTube: false,
        audioUrl: url
    };
}

console.log('YouTube Processor loaded');
