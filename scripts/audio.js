/* ============================================
   MUSIC PLAYER - THEME MUSIC SYSTEM
   ============================================ */

class MusicPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.playBtn = document.getElementById('musicPlayBtn');
        this.volumeBtn = document.getElementById('musicVolumeBtn');
        this.progressSlider = document.getElementById('progressSlider');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.progressBar = document.getElementById('progressBar');
        this.musicTitle = document.getElementById('musicTitle');
        this.isPlaying = false;
        this.isYouTube = false;
        this.youtubeLink = null;
        this.currentAudioUrl = null;

        if (this.audio && this.playBtn) {
            this.initializeEventListeners();
        }
    }

    initializeEventListeners() {
        // Play/Pause button
        this.playBtn.addEventListener('click', () => this.togglePlay());

        // Audio events
        this.audio.addEventListener('play', () => this.onPlay());
        this.audio.addEventListener('pause', () => this.onPause());
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.onEnded());
        this.audio.addEventListener('loadedmetadata', () => this.onMetadataLoaded());
        this.audio.addEventListener('error', () => this.onAudioError());

        // Progress slider
        this.progressSlider.addEventListener('input', (e) => this.seek(e));

        // Volume slider
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e));

        // Volume button
        this.volumeBtn.addEventListener('click', () => this.toggleMute());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    loadMusic(musicUrl, musicTitle) {
        if (!musicUrl) {
            console.warn('No music URL provided');
            return;
        }

        // Processa a URL (detecta YouTube)
        const processed = youtubeProcessor.processUrl(musicUrl);
        
        if (processed.type === 'youtube') {
            console.log('YouTube video detected:', processed.videoId);
            this.loadYouTubeMusic(processed.videoId, musicTitle, processed.audioUrl, processed.url);
        } else {
            console.log('Direct audio URL detected');
            this.loadDirectAudio(musicUrl, musicTitle);
        }
    }

    loadDirectAudio(audioUrl, musicTitle) {
        this.isYouTube = false;
        this.currentAudioUrl = audioUrl;
        this.audio.src = audioUrl;
        this.musicTitle.textContent = musicTitle || 'Trilha Sonora';
        this.progressSlider.value = 0;
        this.progressBar.style.width = '0%';
        this.isPlaying = false;
        this.updatePlayButton();
    }

    loadYouTubeMusic(videoId, musicTitle, audioProxyUrl, originalUrl) {
        this.isYouTube = true;
        this.youtubeLink = `https://www.youtube.com/watch?v=${videoId}`;
        this.currentAudioUrl = audioProxyUrl;
        
        // Carrega o áudio do proxy
        this.audio.src = audioProxyUrl;
        
        // Cria título com indicação de YouTube
        const titleText = musicTitle || 'Trilha Sonora (YouTube)';
        this.musicTitle.innerHTML = `
            <span>${titleText}</span>
            <a href="${this.youtubeLink}" target="_blank" title="Abrir no YouTube" style="
                margin-left: 8px;
                font-size: 12px;
                color: var(--accent-color);
                text-decoration: none;
                opacity: 0.7;
                transition: opacity 0.3s;
            " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.7'">
                ▶ YouTube
            </a>
        `;
        
        this.progressSlider.value = 0;
        this.progressBar.style.width = '0%';
        this.isPlaying = false;
        this.updatePlayButton();
        
        console.log('YouTube audio loaded from proxy:', audioProxyUrl);
    }

    togglePlay() {
        if (this.audio.src === '') {
            console.warn('No audio loaded');
            return;
        }

        if (this.isPlaying) {
            this.audio.pause();
        } else {
            this.audio.play().catch(error => {
                console.error('Error playing audio:', error);
                if (this.isYouTube) {
                    console.log('Abrindo no YouTube...');
                    window.open(this.youtubeLink, '_blank');
                }
            });
        }
    }

    onPlay() {
        this.isPlaying = true;
        this.updatePlayButton();
    }

    onPause() {
        this.isPlaying = false;
        this.updatePlayButton();
    }

    onEnded() {
        this.isPlaying = false;
        this.updatePlayButton();
        this.progressSlider.value = 0;
        this.progressBar.style.width = '0%';
    }

    onMetadataLoaded() {
        this.progressSlider.max = this.audio.duration || 100;
    }

    onAudioError() {
        console.error('Audio playback error:', this.audio.error);
        if (this.isYouTube) {
            console.warn('Falha ao reproduzir áudio do YouTube. Tente abrir no YouTube.');
        }
    }

    updateProgress() {
        if (this.audio.duration) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressBar.style.width = percent + '%';
            this.progressSlider.value = this.audio.currentTime;
        }
    }

    seek(event) {
        const time = parseFloat(event.target.value);
        if (!isNaN(time)) {
            this.audio.currentTime = time;
        }
    }

    setVolume(event) {
        const volume = parseFloat(event.target.value) / 100;
        this.audio.volume = volume;
        this.updateVolumeButton();
    }

    toggleMute() {
        if (this.audio.volume > 0) {
            this.audio.volume = 0;
            this.volumeSlider.value = 0;
        } else {
            this.audio.volume = 0.7;
            this.volumeSlider.value = 70;
        }
        this.updateVolumeButton();
    }

    updatePlayButton() {
        if (this.isPlaying) {
            this.playBtn.textContent = '⏸';
            this.playBtn.classList.add('playing');
            this.playBtn.title = 'Pausar';
        } else {
            this.playBtn.textContent = '▶';
            this.playBtn.classList.remove('playing');
            this.playBtn.title = 'Reproduzir';
        }
    }

    updateVolumeButton() {
        if (this.audio.volume === 0) {
            this.volumeBtn.textContent = '🔇';
        } else if (this.audio.volume < 0.5) {
            this.volumeBtn.textContent = '🔉';
        } else {
            this.volumeBtn.textContent = '🔊';
        }
    }

    handleKeyboard(event) {
        // Space to play/pause
        if (event.code === 'Space' && event.target === document.body) {
            event.preventDefault();
            this.togglePlay();
        }

        // M to mute
        if (event.code === 'KeyM' && event.ctrlKey) {
            event.preventDefault();
            this.toggleMute();
        }

        // Arrow keys for volume
        if (event.code === 'ArrowUp') {
            event.preventDefault();
            const newVolume = Math.min(this.audio.volume + 0.1, 1);
            this.audio.volume = newVolume;
            this.volumeSlider.value = newVolume * 100;
            this.updateVolumeButton();
        }

        if (event.code === 'ArrowDown') {
            event.preventDefault();
            const newVolume = Math.max(this.audio.volume - 0.1, 0);
            this.audio.volume = newVolume;
            this.volumeSlider.value = newVolume * 100;
            this.updateVolumeButton();
        }
    }
}

// Initialize music player when DOM is ready
let musicPlayer;
document.addEventListener('DOMContentLoaded', () => {
    musicPlayer = new MusicPlayer();
    
    // Set initial volume
    musicPlayer.audio.volume = 0.7;
    musicPlayer.volumeSlider.value = 70;
    musicPlayer.updateVolumeButton();

    console.log('Music player initialized');
});

// Function to load music for a story (called from reader.js)
function loadStoryMusic(musicUrl, musicTitle) {
    if (musicPlayer) {
        musicPlayer.loadMusic(musicUrl, musicTitle);
    }
}
