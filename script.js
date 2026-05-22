/**
 * Spotify Clone - Core Interactive Engine
 * Responsive controls, full Audio state, playlist manipulation, 
 * real-time search, and glassmorphic UI effects.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Tracks Dataset (SoundHelix royalty-free long audio tracks)
    const tracks = [
        {
            id: 0,
            title: "Neon Horizon",
            artist: "Synthwave Voyager",
            cover: "assets/synthwave.png",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            genre: "Synthwave",
            duration: "6:12",
            description: "Retro future synth pads, neon drums, and retro-futuristic bassline."
        },
        {
            id: 1,
            title: "Golden Redwood",
            artist: "Forest Acoustic",
            cover: "assets/acoustic.png",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
            genre: "Acoustic",
            duration: "7:05",
            description: "Warm acoustic fingerpicking, campfire warmth, and cinematic flutes."
        },
        {
            id: 2,
            title: "Rainy Cafe Coding",
            artist: "Lofi Developer",
            cover: "assets/lofi.png",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
            genre: "Lofi",
            duration: "5:02",
            description: "Smooth background rain drops, jazzy keyboard chords, and cozy study beats."
        },
        {
            id: 3,
            title: "Emerald Flow",
            artist: "Ambient Waves",
            cover: "assets/ambient.png",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
            genre: "Ambient",
            duration: "5:38",
            description: "Ethereal metallic flows, premium sweeping synth drone, and meditation chords."
        }
    ];

    // 2. Playlists Setup
    let userPlaylists = [
        { id: 'liked', name: "Liked Songs Playlist", tracks: [] },
        { id: 'focus', name: "Concentration Ambient", tracks: [3] },
        { id: 'relaxing', name: "Cozy Cabin Vibes", tracks: [1] },
        { id: 'developer', name: "Coding Beat Station", tracks: [0, 2] }
    ];

    // 3. Application State variables
    let currentTrackIndex = 0;
    let isPlaying = false;
    let isShuffle = false;
    let isRepeat = false; // false = sequence, 'track' = repeat one, 'playlist' = loop list
    let currentVolume = 0.75;
    let previousVolume = 0.75; // for mute recovery
    let likedSongs = new Set(); // holds track index IDs
    let tabHistory = ['home-tab'];
    let tabHistoryIndex = 0;

    // 4. HTML Elements Selection
    const audio = document.getElementById('audio-engine');
    
    // Main UI Tabs and Headers
    const contentViews = document.querySelectorAll('.content-view');
    const menuItems = document.querySelectorAll('.menu-item');
    const headerSearchContainer = document.getElementById('header-search-container');
    const searchInputField = document.getElementById('search-input-field');
    const searchClearBtn = document.getElementById('search-clear-btn');
    const welcomeGreeting = document.getElementById('welcome-greeting');
    const navPrevBtn = document.getElementById('nav-prev-btn');
    const navNextBtn = document.getElementById('nav-next-btn');

    // Home Grid and dynamic containers
    const featuredSongsGrid = document.getElementById('featured-songs-grid');
    const madeForYouGrid = document.getElementById('made-for-you-grid');
    const searchResultsGrid = document.getElementById('search-results-grid');
    const searchResultsContainer = document.getElementById('search-results-container');
    const genreGrid = document.querySelector('.genre-grid');

    // Sidebar Items
    const likedSongsCountBadge = document.getElementById('liked-songs-count');
    const createPlaylistBtn = document.getElementById('create-playlist-btn');
    const likedSongsNavBtn = document.getElementById('liked-songs-nav-btn');
    const playlistsListContainer = document.getElementById('playlists-list-container');

    // Library Views
    const libraryPlaylistsGrid = document.getElementById('library-playlists-grid');
    const libraryLikedSongsCountText = document.getElementById('library-liked-songs-count');
    const libraryPlayLikedBtn = document.getElementById('library-play-liked-btn');
    const libraryCreatePlaylistBtn = document.getElementById('library-create-playlist-btn');

    // Player Elements
    const currentTrackArtwork = document.getElementById('current-track-artwork');
    const currentTrackTitle = document.getElementById('current-track-title');
    const currentTrackArtist = document.getElementById('current-track-artist');
    const currentTrackHeartBtn = document.getElementById('current-track-heart-btn');
    const playerEqualizer = document.getElementById('player-equalizer');

    // Player Controls Buttons
    const playerPlayBtn = document.getElementById('player-play-btn');
    const playerPrevBtn = document.getElementById('player-prev-btn');
    const playerNextBtn = document.getElementById('player-next-btn');
    const playerShuffleBtn = document.getElementById('player-shuffle-btn');
    const playerRepeatBtn = document.getElementById('player-repeat-btn');

    // Slider controls
    const progressBarContainer = document.getElementById('progress-bar-container');
    const progressBarFill = document.getElementById('progress-bar-fill');
    const progressBarHandle = document.getElementById('progress-bar-handle');
    const playbackCurrentTime = document.getElementById('playback-current-time');
    const playbackTotalTime = document.getElementById('playback-total-time');

    // Utility Right side controls
    const utilityLyricsBtn = document.getElementById('utility-lyrics-btn');
    const utilityQueueBtn = document.getElementById('utility-queue-btn');
    const utilityVolumeBtn = document.getElementById('utility-volume-btn');
    const volumeSliderContainer = document.getElementById('volume-slider-container');
    const volumeBarFill = document.getElementById('volume-bar-fill');
    const volumeBarHandle = document.getElementById('volume-bar-handle');
    const utilityFullscreenBtn = document.getElementById('utility-fullscreen-btn');

    // 5. Initializations
    initGreeting();
    loadTrack(currentTrackIndex, false);
    renderHomeCards();
    updateSidebarPlaylists();
    updateLibraryPlaylists();
    initVolume();

    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 6. Dynamic Welcome Greeting Function
    function initGreeting() {
        const hour = new Date().getHours();
        let greeting = "Good evening";
        if (hour < 12) {
            greeting = "Good morning";
        } else if (hour < 18) {
            greeting = "Good afternoon";
        }
        if (welcomeGreeting) {
            welcomeGreeting.textContent = greeting;
        }
    }

    // 7. Track Loading & Playing System
    function loadTrack(index, autoplay = true) {
        if (index < 0 || index >= tracks.length) return;
        currentTrackIndex = index;
        const track = tracks[currentTrackIndex];

        // Update audio element src
        audio.src = track.audioSrc;
        audio.load();

        // Update standard Player layout elements
        currentTrackArtwork.src = track.cover;
        currentTrackTitle.textContent = track.title;
        currentTrackArtist.textContent = track.artist;

        // Reset seekbar filled progress
        progressBarFill.style.width = '0%';
        progressBarHandle.style.left = '0%';
        playbackCurrentTime.textContent = '0:00';
        playbackTotalTime.textContent = track.duration;

        // Check active liked heart state
        if (likedSongs.has(track.id)) {
            currentTrackHeartBtn.classList.add('liked');
            currentTrackHeartBtn.innerHTML = '<i data-lucide="heart" fill="#1db954"></i>';
        } else {
            currentTrackHeartBtn.classList.remove('liked');
            currentTrackHeartBtn.innerHTML = '<i data-lucide="heart"></i>';
        }

        // Highlight playing items across all views
        highlightPlayingCards();

        if (autoplay) {
            playTrack();
        } else {
            pauseTrack();
        }

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    function playTrack() {
        isPlaying = true;
        audio.play().then(() => {
            playerPlayBtn.innerHTML = '<i data-lucide="pause"></i>';
            playerPlayBtn.querySelector('i').style.fill = '#000';
            currentTrackArtwork.classList.add('playing');
            playerEqualizer.classList.add('playing');
            highlightPlayingCards();
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }).catch(err => {
            console.log("Audio playback failed or interrupted: ", err);
            isPlaying = false;
        });
    }

    function pauseTrack() {
        isPlaying = false;
        audio.pause();
        playerPlayBtn.innerHTML = '<i data-lucide="play"></i>';
        playerPlayBtn.querySelector('i').style.fill = '#000';
        currentTrackArtwork.classList.remove('playing');
        playerEqualizer.classList.remove('playing');
        highlightPlayingCards();
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function togglePlay() {
        if (isPlaying) {
            pauseTrack();
        } else {
            playTrack();
        }
    }

    function nextTrack() {
        if (isShuffle) {
            let randomIndex = Math.floor(Math.random() * tracks.length);
            // Try to avoid repeating same track if possible
            if (randomIndex === currentTrackIndex && tracks.length > 1) {
                randomIndex = (randomIndex + 1) % tracks.length;
            }
            loadTrack(randomIndex, true);
        } else {
            let nextIndex = (currentTrackIndex + 1) % tracks.length;
            loadTrack(nextIndex, true);
        }
    }

    function prevTrack() {
        // If track has been playing for more than 3 seconds, reset track time
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
        } else {
            let prevIndex = currentTrackIndex - 1;
            if (prevIndex < 0) {
                prevIndex = tracks.length - 1;
            }
            loadTrack(prevIndex, true);
        }
    }

    // 8. Player Audio Events Setup
    audio.addEventListener('timeupdate', () => {
        if (!audio.duration) return;
        const progressPercentage = (audio.currentTime / audio.duration) * 100;
        progressBarFill.style.width = `${progressPercentage}%`;
        progressBarHandle.style.left = `${progressPercentage}%`;
        playbackCurrentTime.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener('loadedmetadata', () => {
        playbackTotalTime.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('ended', () => {
        if (isRepeat) {
            audio.currentTime = 0;
            playTrack();
        } else {
            nextTrack();
        }
    });

    function formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // 9. Slider seeking behavior
    progressBarContainer.addEventListener('click', (e) => {
        const rect = progressBarContainer.getBoundingClientRect();
        const clickPositionX = e.clientX - rect.left;
        const width = rect.width;
        const percentageValue = clickPositionX / width;
        
        if (audio.duration) {
            audio.currentTime = percentageValue * audio.duration;
        }
    });

    // Volume seeks
    function initVolume() {
        audio.volume = currentVolume;
        volumeBarFill.style.width = `${currentVolume * 100}%`;
        volumeBarHandle.style.left = `${currentVolume * 100}%`;
        updateVolumeIcon();
    }

    volumeSliderContainer.addEventListener('click', (e) => {
        const rect = volumeSliderContainer.getBoundingClientRect();
        const clickPositionX = e.clientX - rect.left;
        const width = rect.width;
        let percentageValue = clickPositionX / width;
        
        percentageValue = Math.max(0, Math.min(1, percentageValue)); // Clamp 0 to 1
        currentVolume = percentageValue;
        audio.volume = currentVolume;
        volumeBarFill.style.width = `${currentVolume * 100}%`;
        volumeBarHandle.style.left = `${currentVolume * 100}%`;
        updateVolumeIcon();
    });

    function updateVolumeIcon() {
        let iconName = 'volume-2';
        if (audio.muted || currentVolume === 0) {
            iconName = 'volume-x';
        } else if (currentVolume < 0.3) {
            iconName = 'volume';
        } else if (currentVolume < 0.7) {
            iconName = 'volume-1';
        }
        utilityVolumeBtn.innerHTML = `<i data-lucide="${iconName}"></i>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    utilityVolumeBtn.addEventListener('click', () => {
        if (audio.muted || audio.volume === 0) {
            audio.muted = false;
            if (currentVolume === 0) currentVolume = 0.5;
            audio.volume = currentVolume;
            volumeBarFill.style.width = `${currentVolume * 100}%`;
            volumeBarHandle.style.left = `${currentVolume * 100}%`;
        } else {
            audio.muted = true;
            volumeBarFill.style.width = `0%`;
            volumeBarHandle.style.left = `0%`;
        }
        updateVolumeIcon();
    });

    // Shuffle & Repeat
    playerShuffleBtn.addEventListener('click', () => {
        isShuffle = !isShuffle;
        playerShuffleBtn.classList.toggle('active', isShuffle);
    });

    playerRepeatBtn.addEventListener('click', () => {
        isRepeat = !isRepeat;
        playerRepeatBtn.classList.toggle('active', isRepeat);
    });

    // Connect Main Player Controls
    playerPlayBtn.addEventListener('click', togglePlay);
    playerNextBtn.addEventListener('click', nextTrack);
    playerPrevBtn.addEventListener('click', prevTrack);

    // 10. Heart Liked Songs Controller
    function toggleLikeTrack(trackId) {
        const id = parseInt(trackId);
        if (likedSongs.has(id)) {
            likedSongs.delete(id);
            // remove from the default Liked Playlist in data
            const index = userPlaylists[0].tracks.indexOf(id);
            if (index > -1) userPlaylists[0].tracks.splice(index, 1);
        } else {
            likedSongs.add(id);
            // add to Liked Playlist
            if (!userPlaylists[0].tracks.includes(id)) {
                userPlaylists[0].tracks.push(id);
            }
        }
        updateLikedSongsUI(id);
    }

    function updateLikedSongsUI(activeId = null) {
        // Update footer heart if active
        if (activeId === null || activeId === tracks[currentTrackIndex].id) {
            const isLiked = likedSongs.has(tracks[currentTrackIndex].id);
            currentTrackHeartBtn.classList.toggle('liked', isLiked);
            currentTrackHeartBtn.innerHTML = `<i data-lucide="heart" ${isLiked ? 'fill="#1db954"' : ''}></i>`;
        }

        // Sidebar count
        const count = likedSongs.size;
        likedSongsCountBadge.textContent = count;
        likedSongsCountBadge.style.display = count > 0 ? 'block' : 'none';

        // Library text
        libraryLikedSongsCountText.textContent = count;

        // Re-render
        updateSidebarPlaylists();
        updateLibraryPlaylists();
        highlightPlayingCards();
        
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    currentTrackHeartBtn.addEventListener('click', () => {
        toggleLikeTrack(tracks[currentTrackIndex].id);
    });

    // 11. Creating Album Cards (Featured and Made For You sections)
    function renderHomeCards() {
        featuredSongsGrid.innerHTML = '';
        madeForYouGrid.innerHTML = '';

        // Add tracks to grids
        tracks.forEach((track, idx) => {
            // Featured Card Grid
            const featuredCard = createPlaylistCard(track, idx);
            featuredSongsGrid.appendChild(featuredCard);

            // Made For You Grid (Let's reverse or cycle to make it distinct)
            const mfyCard = createPlaylistCard(track, idx);
            madeForYouGrid.appendChild(mfyCard);
        });
    }

    function createPlaylistCard(track, index) {
        const card = document.createElement('div');
        card.className = 'playlist-card';
        card.setAttribute('data-track-index', index);
        card.innerHTML = `
            <div class="card-image-wrap">
                <img src="${track.cover}" alt="${track.title}">
                <button class="card-play-btn" aria-label="Play ${track.title}">
                    <i data-lucide="play" fill="#000" stroke="#000" class="play-arrow-svg"></i>
                </button>
            </div>
            <h3 class="card-title">${track.title}</h3>
            <p class="card-desc">${track.description}</p>
        `;

        // Card actions
        card.addEventListener('click', (e) => {
            // If click inside the circular play button, load and toggle playback immediately
            if (e.target.closest('.card-play-btn')) {
                if (currentTrackIndex === index) {
                    togglePlay();
                } else {
                    loadTrack(index, true);
                }
            } else {
                // Clicking the card body loads the track
                loadTrack(index, true);
            }
        });

        return card;
    }

    // 12. Grid highlight of currently active items
    function highlightPlayingCards() {
        // Welcome items
        document.querySelectorAll('.welcome-card').forEach(card => {
            const indexAttr = card.getAttribute('data-track-index');
            if (indexAttr !== null) {
                const index = parseInt(indexAttr);
                const playBtn = card.querySelector('.play-trigger-btn');
                
                if (index === currentTrackIndex) {
                    card.classList.add('playing-row');
                    if (isPlaying) {
                        card.style.borderColor = 'rgba(29, 185, 84, 0.4)';
                        if (playBtn) playBtn.innerHTML = '<i data-lucide="pause" fill="#000" stroke="#000"></i>';
                    } else {
                        card.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                        if (playBtn) playBtn.innerHTML = '<i data-lucide="play" fill="#000" stroke="#000"></i>';
                    }
                } else {
                    card.classList.remove('playing-row');
                    card.style.borderColor = 'rgba(255,255,255,0.05)';
                    if (playBtn) playBtn.innerHTML = '<i data-lucide="play" fill="#000" stroke="#000"></i>';
                }
            }
        });

        // Track grids items
        document.querySelectorAll('.playlist-card').forEach(card => {
            const indexAttr = card.getAttribute('data-track-index');
            if (indexAttr !== null) {
                const index = parseInt(indexAttr);
                const playBtn = card.querySelector('.card-play-btn');
                
                if (index === currentTrackIndex) {
                    card.classList.add('playing-card');
                    if (isPlaying) {
                        card.style.borderColor = 'rgba(29, 185, 84, 0.3)';
                        if (playBtn) playBtn.innerHTML = '<i data-lucide="pause" fill="#000" stroke="#000"></i>';
                    } else {
                        card.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                        if (playBtn) playBtn.innerHTML = '<i data-lucide="play" fill="#000" stroke="#000"></i>';
                    }
                } else {
                    card.classList.remove('playing-card');
                    card.style.borderColor = 'rgba(255,255,255,0.05)';
                    if (playBtn) playBtn.innerHTML = '<i data-lucide="play" fill="#000" stroke="#000"></i>';
                }
            }
        });

        // Welcome click bindings
        document.querySelectorAll('.welcome-card').forEach(card => {
            // remove listeners first to avoid double hooks
            const newCard = card.cloneNode(true);
            card.parentNode.replaceChild(newCard, card);
            
            const indexAttr = newCard.getAttribute('data-track-index');
            const playlistIdAttr = newCard.getAttribute('data-playlist-id');

            newCard.addEventListener('click', (e) => {
                if (indexAttr !== null) {
                    const idx = parseInt(indexAttr);
                    if (e.target.closest('.play-trigger-btn')) {
                        if (currentTrackIndex === idx) {
                            togglePlay();
                        } else {
                            loadTrack(idx, true);
                        }
                    } else {
                        loadTrack(idx, true);
                    }
                } else if (playlistIdAttr !== null) {
                    playPlaylistById(playlistIdAttr);
                }
            });
        });

        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // Play entire playlist sequence helper
    function playPlaylistById(playlistId) {
        const playlist = userPlaylists.find(p => p.id === playlistId);
        if (!playlist || playlist.tracks.length === 0) {
            alert("This playlist has no tracks to play yet! Click hearts on songs to build your library.");
            return;
        }
        // Load first track of the playlist
        loadTrack(playlist.tracks[0], true);
    }

    // 13. Dynamic Tab-Switching & History Navigation
    function switchTab(tabId, pushHistory = true) {
        contentViews.forEach(view => {
            if (view.id === tabId) {
                view.classList.remove('hidden');
                view.classList.add('active');
            } else {
                view.classList.add('hidden');
                view.classList.remove('active');
            }
        });

        // Sidebar active visual sync
        menuItems.forEach(item => {
            const dataTab = item.getAttribute('data-tab');
            item.classList.toggle('active', dataTab === tabId);
        });

        // Dynamically toggle header search box reveal
        if (tabId === 'search-tab') {
            headerSearchContainer.classList.remove('hidden');
            searchInputField.focus();
        } else {
            headerSearchContainer.classList.add('hidden');
        }

        if (pushHistory) {
            // If we navigated while in middle of history stack, clear future history
            if (tabHistoryIndex < tabHistory.length - 1) {
                tabHistory = tabHistory.slice(0, tabHistoryIndex + 1);
            }
            tabHistory.push(tabId);
            tabHistoryIndex = tabHistory.length - 1;
        }

        updateHistoryButtons();
    }

    // Tab buttons hookups
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    likedSongsNavBtn.addEventListener('click', () => {
        switchTab('library-tab');
    });

    // History arrows navigation
    function updateHistoryButtons() {
        navPrevBtn.style.opacity = tabHistoryIndex > 0 ? '1' : '0.4';
        navPrevBtn.style.pointerEvents = tabHistoryIndex > 0 ? 'auto' : 'none';
        
        navNextBtn.style.opacity = tabHistoryIndex < tabHistory.length - 1 ? '1' : '0.4';
        navNextBtn.style.pointerEvents = tabHistoryIndex < tabHistory.length - 1 ? 'auto' : 'none';
    }

    navPrevBtn.addEventListener('click', () => {
        if (tabHistoryIndex > 0) {
            tabHistoryIndex--;
            switchTab(tabHistory[tabHistoryIndex], false);
        }
    });

    navNextBtn.addEventListener('click', () => {
        if (tabHistoryIndex < tabHistory.length - 1) {
            tabHistoryIndex++;
            switchTab(tabHistory[tabHistoryIndex], false);
        }
    });

    // 14. Real-time Search Filtering
    searchInputField.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (query === '') {
            searchResultsContainer.classList.add('hidden');
            genreGrid.classList.remove('hidden');
        } else {
            genreGrid.classList.add('hidden');
            searchResultsContainer.classList.remove('hidden');
            renderSearchResults(query);
        }
    });

    searchClearBtn.addEventListener('click', () => {
        searchInputField.value = '';
        searchResultsContainer.classList.add('hidden');
        genreGrid.classList.remove('hidden');
        searchInputField.focus();
    });

    // Filter cards and render results
    function renderSearchResults(query) {
        searchResultsGrid.innerHTML = '';
        const filteredTracks = tracks.filter(track => 
            track.title.toLowerCase().includes(query) ||
            track.artist.toLowerCase().includes(query) ||
            track.genre.toLowerCase().includes(query)
        );

        if (filteredTracks.length === 0) {
            searchResultsGrid.innerHTML = `
                <div style="grid-column: span 4; text-align: center; color: var(--text-muted); padding: 40px 0;">
                    <i data-lucide="frown" style="width: 48px; height: 48px; margin-bottom: 12px; stroke-width: 1.5;"></i>
                    <p style="font-weight: 600;">No results found for "${query}"</p>
                    <p style="font-size: 13px; margin-top: 4px;">Make sure your words are spelled correctly or try fewer keywords.</p>
                </div>
            `;
        } else {
            filteredTracks.forEach(track => {
                const card = createPlaylistCard(track, track.id);
                searchResultsGrid.appendChild(card);
            });
        }

        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // Genre card clicks jump to search filtering
    document.querySelectorAll('.genre-card').forEach(card => {
        card.addEventListener('click', () => {
            const genre = card.getAttribute('data-genre');
            searchInputField.value = genre;
            // trigger input event
            const event = new Event('input', { bubbles: true });
            searchInputField.dispatchEvent(event);
        });
    });

    // 15. Sidebar and Library Dynamic Playlist Manager
    function updateSidebarPlaylists() {
        // Keep standard custom items and clear others
        playlistsListContainer.innerHTML = '';
        
        userPlaylists.forEach(playlist => {
            const navEl = document.createElement('div');
            navEl.className = 'playlist-item-nav';
            navEl.setAttribute('data-playlist-id', playlist.id);
            navEl.innerHTML = `<span class="playlist-nav-name">${playlist.name}</span>`;
            
            navEl.addEventListener('click', () => {
                switchTab('library-tab');
                // scroll to library section if needed
            });
            playlistsListContainer.appendChild(navEl);
        });
    }

    function updateLibraryPlaylists() {
        // Clear all elements except Liked Songs big card
        const likedCard = document.getElementById('library-liked-songs-card');
        libraryPlaylistsGrid.innerHTML = '';
        libraryPlaylistsGrid.appendChild(likedCard);

        userPlaylists.forEach(playlist => {
            if (playlist.id === 'liked') return; // Handled separately by big card

            const card = document.createElement('div');
            card.className = 'playlist-card';
            card.innerHTML = `
                <div class="card-image-wrap">
                    <img src="${playlist.tracks.length > 0 ? tracks[playlist.tracks[0]].cover : 'assets/ambient.png'}" alt="${playlist.name}">
                    <button class="card-play-btn" aria-label="Play ${playlist.name}">
                        <i data-lucide="play" fill="#000" stroke="#000"></i>
                    </button>
                </div>
                <h3 class="card-title">${playlist.name}</h3>
                <p class="card-desc">${playlist.tracks.length} tracks inside</p>
            `;

            // Playlist plays its loaded sequence
            card.addEventListener('click', (e) => {
                if (e.target.closest('.card-play-btn')) {
                    playPlaylistById(playlist.id);
                } else {
                    playPlaylistById(playlist.id);
                }
            });

            libraryPlaylistsGrid.appendChild(card);
        });

        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // Creating Custom Playlists
    function handleCreatePlaylist() {
        const name = prompt("Enter your playlist name:", `My Playlist #${userPlaylists.length}`);
        if (name === null || name.trim() === '') return;

        const newId = `playlist-${Date.now()}`;
        userPlaylists.push({
            id: newId,
            name: name.trim(),
            tracks: []
        });

        updateSidebarPlaylists();
        updateLibraryPlaylists();
        alert(`"${name}" was created successfully! You can play playlists directly in the library view.`);
    }

    createPlaylistBtn.addEventListener('click', handleCreatePlaylist);
    libraryCreatePlaylistBtn.addEventListener('click', handleCreatePlaylist);
    libraryPlayLikedBtn.addEventListener('click', () => {
        playPlaylistById('liked');
    });

    // 16. Extra Utility interactive micro-features
    utilityLyricsBtn.addEventListener('click', () => {
        utilityLyricsBtn.classList.toggle('active');
        if (utilityLyricsBtn.classList.contains('active')) {
            alert(`Lyrics Panel Opened for "${tracks[currentTrackIndex].title}"!\n\n[0:05] Coding inside the matrix...\n[0:15] Building gorgeous UI animations...\n[0:30] Antigravity AI coding in style!`);
        }
    });

    utilityQueueBtn.addEventListener('click', () => {
        utilityQueueBtn.classList.toggle('active');
        if (utilityQueueBtn.classList.contains('active')) {
            const listStr = tracks.map((t, idx) => `${idx === currentTrackIndex ? '▶ ' : '   '}${idx + 1}. ${t.title} - ${t.artist}`).join('\n');
            alert(`Current Playlist Queue:\n\n${listStr}`);
        }
    });

    utilityFullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().then(() => {
                utilityFullscreenBtn.classList.add('active');
            }).catch(err => {
                console.log("Error enabling fullscreen: ", err);
            });
        } else {
            document.exitFullscreen();
            utilityFullscreenBtn.classList.remove('active');
        }
    });

    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) {
            utilityFullscreenBtn.classList.remove('active');
        }
    });

    // Header profile widget click interaction
    document.getElementById('profile-dropdown-trigger').addEventListener('click', () => {
        alert("Developer Profile Info:\n\nGuest Mode: Active\nWorkspace: spotify-clone\nRole: Pair Programming Partner");
    });
});
