/**
 * App entry point
 */

import './styles.css';
import { qs } from './utils/helpers.js';
import { discoverChapters, loadChapter } from './features/chapters.js';
import { getStoredChapter, storeSelectedChapter } from './core/storage.js';
import { swipeGesture } from './features/swipe.js';
import { bindUI, initInfoTooltip, initTouchDetection } from './ui/events.js';
import {
  showSkeleton,
  hideSkeleton,
  updateShuffleUI,
  updateFavouritesUI,
  updateRevisionUI,
  updateTimerUI,
  updateDifficultyUI,
} from './ui/updates.js';

/**
 * Build the chapter select dropdown
 * @param {number[]} chapters
 * @returns {number}
 */
function buildChapterSelect(chapters) {
  const sel = qs('#chapterSelect');
  sel.innerHTML = '';
  chapters.forEach((n) => {
    const opt = document.createElement('option');
    opt.value = String(n);
    opt.textContent = `Chapitre ${n}`;
    sel.appendChild(opt);
  });
  const storedChapter = getStoredChapter(chapters);
  const initial = storedChapter ?? (chapters.includes(1) ? 1 : chapters[0]);
  sel.value = String(initial);
  sel.addEventListener('change', async (e) => {
    const val = parseInt(e.target.value, 10);
    await loadChapter(val);
    storeSelectedChapter(val);
  });

  return initial;
}

/**
 * Initialize the application
 */
async function init() {
  // Early touch detection
  initTouchDetection();

  // Set up event listeners
  bindUI();
  initInfoTooltip();
  swipeGesture.init();

  // Initialize UI state
  updateShuffleUI();
  updateFavouritesUI();
  updateRevisionUI();
  updateTimerUI();
  updateDifficultyUI();

  // Load chapters
  showSkeleton();
  const chapters = await discoverChapters();

  if (!chapters.length) {
    hideSkeleton();
    qs('#counter').textContent = "Aucun chapitre trouvé (dossier 'flashcards/chN_cartes').";
    return;
  }

  const initial = buildChapterSelect(chapters);
  await loadChapter(initial);
  storeSelectedChapter(initial);

  // Ready before the help panel first opens, so its key labels keep their width.
  document.fonts?.load("1em 'Geist Mono'");
}

// Start the application
init();
