import { PICTURE_STORIES } from './stories.js?v=3';
import { renderPictureFrame } from './illustrations.js?v=4';
import { GENERATED_PICTURE_IMAGE_KEYS } from './generated-picture-images.js';
import { pictureAudio } from './audio.js?v=3';
import { HOTSPOT_AUDIO_KEYS } from './hotspot-audio.js?v=3';
import { createPrintBook } from './print-book.js?v=2';

const STORAGE_KEY = 'ke-chuyen-theo-tranh-v1';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel, root = document) => (root ? Array.from(root.querySelectorAll(sel)) : []);

const state = {
  theme: 'all',
  currentStory: null,
  mode: 'read', // 'read' | 'order' | 'create'
  frameIdx: 0,
  hideCaption: false,
  autoPlay: false,
  autoTimer: null,
  orderWinTimer: null,
  orderPool: [],
  orderPicked: [],
  recordingKey: null,
  progress: loadProgress(),
};

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedStoryIds: [], puzzleSolvedIds: [], customCaptions: {}, stars: 0 };
    const p = JSON.parse(raw);
    return {
      completedStoryIds: Array.isArray(p.completedStoryIds) ? p.completedStoryIds : [],
      puzzleSolvedIds: Array.isArray(p.puzzleSolvedIds) ? p.puzzleSolvedIds : [],
      customCaptions: p.customCaptions && typeof p.customCaptions === 'object' ? p.customCaptions : {},
      stars: Number(p.stars) || 0,
    };
  } catch {
    return { completedStoryIds: [], puzzleSolvedIds: [], customCaptions: {}, stars: 0 };
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch { /* ignore */ }
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2500);
}

function updateStatsUI() {
  const done = state.progress.completedStoryIds.length;
  const solved = state.progress.puzzleSolvedIds.length;
  const total = PICTURE_STORIES.length;
  $('#topDoneCount').textContent = `${done}/${total}`;
  $('#topStarCount').textContent = String(state.progress.stars);
  $('#heroDoneStories').textContent = `${done} / ${total}`;
  $('#heroSolvedPuzzles').textContent = `${solved} / ${total}`;

  if (done === 0) {
    $('#heroNote').textContent = 'Chọn một bộ tranh bên dưới để bắt đầu hành trình kể chuyện nhé!';
  } else if (done < total) {
    $('#heroNote').textContent = `Giỏi quá! Bé đã khám phá ${done}/${total} bộ tranh và gom ${state.progress.stars} sao ⭐`;
  } else {
    $('#heroNote').textContent = `Hoan hô! Bé đã hoàn thành cả ${total} bộ tranh truyện rồi đó 🏆`;
  }
}

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function storyById(storyId) {
  return PICTURE_STORIES.find(story => story.id === storyId);
}

function renderPictureArt(storyId, frameIdx) {
  if (GENERATED_PICTURE_IMAGE_KEYS.has(`${storyId}:${frameIdx}`)) {
    const story = storyById(storyId);
    const alt = story ? `${story.title} - tranh ${frameIdx + 1}` : `Tranh ${frameIdx + 1}`;
    return `<img class="picture-ai-img" src="./assets/images/${storyId}-f${frameIdx}.jpg" alt="${escapeHtml(alt)}" loading="lazy" />`;
  }
  return renderPictureFrame(storyId, frameIdx);
}

/* ============ IN SÁCH CHO BỐ MẸ ============ */
// In ra giấy khổ A4/A5 (Ctrl+P hoặc nút In) để bố mẹ cùng bé đọc, không cần màn hình.
const printStoryAdapter = {
  pageCount(story) {
    return story.frames.length;
  },
  title(story) {
    return story.title;
  },
  cover(story) {
    return {
      kicker: 'KỂ CHUYỆN THEO TRANH',
      subtitle: story.description,
      meta: `${story.themeLabel} · ${story.age}`,
      art: pictureArtForPrint(story.id, 0),
      hint: 'Bố mẹ đọc cùng bé: xem tranh, bé kể lại theo trí nhớ rồi đọc lời kể bên dưới.',
    };
  },
  pageImage(story, i) {
    return pictureArtForPrint(story.id, i);
  },
  pageText(story, i) {
    // Nếu bé đã viết lời kể riêng trong chế độ "Bé tự kể", in lời kể của bé thay lời mẫu.
    const custom = state.progress.customCaptions[story.id] && state.progress.customCaptions[story.id][i];
    return (custom && custom.trim()) ? custom.trim() : story.frames[i].caption;
  },
  pageExtra(story, i) {
    const frame = story.frames[i];
    return {
      prompt: frame.prompt,
      vocab: frame.vocab,
    };
  },
  closing(story) {
    return {
      heading: '💛 Cùng bé kể lại',
      prompt: `Bé hãy kể lại toàn bộ câu chuyện "${story.title}" bằng lời của mình nhé!`,
      footer: 'Chúc bố mẹ và bé có giờ đọc sách thật vui!',
    };
  },
};

function pictureArtForPrint(storyId, frameIdx) {
  if (GENERATED_PICTURE_IMAGE_KEYS.has(`${storyId}:${frameIdx}`)) {
    const story = storyById(storyId);
    const alt = story ? `${story.title} - tranh ${frameIdx + 1}` : `Tranh ${frameIdx + 1}`;
    return { kind: 'img', src: `./assets/images/${storyId}-f${frameIdx}.jpg`, alt };
  }
  return { kind: 'svg', markup: renderPictureFrame(storyId, frameIdx) };
}

const printBook = createPrintBook({
  appName: 'Kể Chuyện Theo Tranh',
  appIcon: '🖼️',
  storyAdapter: printStoryAdapter,
  printRoot: $('#printRoot'),
  sheetsEl: $('#printSheets'),
  infoEl: $('#printInfo'),
  hintEl: $('#printHint'),
  modeEl: $('#printMode'),
  defaultMode: 'spread',
  variant: 'picture',
  onBeforeOpen() {
    // In là thao tác chủ động: dừng audio/ghi âm để không lẫn tiếng.
    stopAutoPlay();
    pictureAudio.stopRecorder();
    state.recordingKey = null;
    if (pictureAudio.bgMusicOn) {
      pictureAudio.stopBgMusic();
      const btn = $('#btnBgMusic');
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        $('#bgMusicLabel').textContent = 'Nhạc nền';
      }
    }
  },
  onClose() {
    if (state.currentStory) {
      const btn = $('#btnPrintStoryView') || $('#btnPrintStory');
      if (btn && !btn.hidden) btn.focus();
    }
  },
});
const btnPrintTop = $('#btnPrintStory');
if (btnPrintTop) btnPrintTop.addEventListener('click', () => {
  if (state.currentStory) printBook.open(state.currentStory);
});
const btnPrintStoryView = $('#btnPrintStoryView');
if (btnPrintStoryView) btnPrintStoryView.addEventListener('click', () => {
  if (state.currentStory) printBook.open(state.currentStory);
});
printBook.attachShortcut({
  getStory: () => $('#storyView') && !$('#storyView').hidden ? state.currentStory : null,
  onNoStory: () => {
    if (state.currentStory) printBook.open(state.currentStory);
    else showToast('Mở một bộ tranh rồi nhấn Ctrl+P (hoặc nút In) để in cho bố mẹ đọc cùng bé nhé!');
  },
});

function playHotspotHint(hint) {
  if (!hint) return;
  if (state.autoPlay) stopAutoPlay();
  pictureAudio.sfxPop();
  $('#hotspotTip').textContent = `✨ ${hint}`;
  const audioKey = HOTSPOT_AUDIO_KEYS[hint] || null;
  pictureAudio.speak(hint, null, audioKey);
}

function renderHotspotChips(hints) {
  const box = $('#hotspotChips');
  if (!box) return;
  box.innerHTML = '';
  const uniqueHints = Array.isArray(hints) ? [...new Set(hints)] : [];
  if (uniqueHints.length === 0) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  box.innerHTML = uniqueHints.map((hint) => {
    const label = hint.length > 44 ? `${hint.slice(0, 44)}…` : hint;
    return `<button class="hint-chip" type="button" data-hint="${escapeHtml(hint)}">💡 ${escapeHtml(label)}</button>`;
  }).join('');
  $$('.hint-chip', box).forEach((button) => {
    button.addEventListener('click', () => playHotspotHint(button.dataset.hint));
  });
}

function renderBookGrid() {
  const grid = $('#bookGrid');
  const doneSet = new Set(state.progress.completedStoryIds);
  const solvedSet = new Set(state.progress.puzzleSolvedIds);

  const list = PICTURE_STORIES.filter((s) => state.theme === 'all' || s.theme === state.theme);

  grid.innerHTML = list
    .map((story) => {
      const isDone = doneSet.has(story.id);
      const isSolved = solvedSet.has(story.id);
      return `
        <article class="book-card" data-story-id="${story.id}" tabindex="0" role="button" aria-label="Mở bộ tranh ${story.title}">
          <div class="book-thumb">
            ${renderPictureArt(story.id, 0)}
            <div class="book-badges">
              <span class="b-pill">${story.emoji} 4 tranh</span>
              ${isDone ? '<span class="b-pill done">✓ Đã đọc</span>' : ''}
            </div>
          </div>
          <div class="book-body">
            <h3 class="book-title">${story.title}</h3>
            <p class="book-desc">${story.description}</p>
            <div class="book-meta">
              <span>${story.themeLabel} · ${story.age}</span>
              <span>${isSolved ? '🧩⭐' : '📖'}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  $$('.book-card', grid).forEach((card) => {
    const open = () => openStory(card.dataset.storyId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function stopAutoPlay() {
  state.autoPlay = false;
  if (state.autoTimer) {
    clearTimeout(state.autoTimer);
    state.autoTimer = null;
  }
  if (state.orderWinTimer) {
    clearTimeout(state.orderWinTimer);
    state.orderWinTimer = null;
  }
  pictureAudio.stopSpeak();
  updateAutoPlayBtn();
}

function updateAutoPlayBtn() {
  const btn = $('#btnAutoStory');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(state.autoPlay));
  btn.textContent = state.autoPlay ? '⏹️ Dừng tự kể' : '▶️ Tự kể';
}

function playAutoFromCurrent() {
  const story = state.currentStory;
  if (!story || !state.autoPlay) return;
  const idx = state.frameIdx;
  const text = story.frames[idx].caption;
  updateAutoPlayBtn();
  pictureAudio.speak(
    text,
    () => {
      if (!state.autoPlay || !state.currentStory) return;
      if (state.frameIdx < state.currentStory.frames.length - 1) {
        state.autoTimer = setTimeout(() => {
          if (!state.autoPlay || !state.currentStory) return;
          state.frameIdx += 1;
          renderReadMode();
          playAutoFromCurrent();
        }, 850);
      } else {
        state.autoPlay = false;
        updateAutoPlayBtn();
        pictureAudio.sfxSuccess();
        showToast('🎉 Đã kể xong cả 4 bức tranh rồi!');
      }
    },
    `${story.id}-f${idx}`,
  );
}

function openStory(storyId) {
  const story = PICTURE_STORIES.find((s) => s.id === storyId);
  if (!story) return;

  stopAutoPlay();
  state.currentStory = story;
  state.mode = 'read';
  state.frameIdx = 0;
  state.hideCaption = false;

  $('#libraryView').hidden = true;
  $('#storyView').hidden = false;
  $('#storyTitle').textContent = `${story.emoji} ${story.title}`;
  $('#storyAge').textContent = story.age;
  if (btnPrintTop) btnPrintTop.hidden = false;

  switchMode('read');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeStory() {
  stopAutoPlay();
  pictureAudio.stopRecorder();
  state.recordingKey = null;
  if (!state.currentStory) return;
  state.currentStory = null;
  if (btnPrintTop) btnPrintTop.hidden = true;
  $('#storyView').hidden = true;
  $('#libraryView').hidden = false;
  updateStatsUI();
  renderBookGrid();
}

function getVisiblePictureStories() {
  return PICTURE_STORIES.filter((story) => state.theme === 'all' || story.theme === state.theme);
}

function getAdjacentPictureStory(delta) {
  if (!state.currentStory) return null;
  let list = getVisiblePictureStories();
  if (list.length < 2 || !list.some((story) => story.id === state.currentStory.id)) {
    list = PICTURE_STORIES;
  }
  const idx = list.findIndex((story) => story.id === state.currentStory.id);
  if (idx < 0) return null;
  return list[(idx + delta + list.length) % list.length];
}

function changeFrame(delta) {
  if (!state.currentStory || state.mode !== 'read') return;
  stopAutoPlay();
  const story = state.currentStory;
  const next = state.frameIdx + delta;
  if (next >= 0 && next < story.frames.length) {
    state.frameIdx = next;
    renderReadMode();
    return;
  }
  const target = getAdjacentPictureStory(delta > 0 ? 1 : -1);
  if (target && target.id !== story.id) {
    openStory(target.id);
  }
}

function isFrameSwipeBlocked(target) {
  return Boolean(target && target.closest
    && target.closest('button, a, input, select, textarea, label, [role="button"], .hotspot, .hint-chip'));
}

function setupFrameSwipe() {
  const surface = document.querySelector('.picture-stage-card');
  if (!surface) return;
  let drag = null;

  surface.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isFrameSwipeBlocked(e.target)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), axis: null };
    try { surface.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  });

  surface.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) drag.axis = 'x';
      else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) drag.axis = 'y';
    }
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const elapsed = Date.now() - drag.t;
    const horizontal = drag.axis === 'x' || (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2);
    const threshold = Math.min(90, Math.max(42, surface.clientWidth * 0.14));
    const isSwipe = horizontal && Math.abs(dx) >= threshold && elapsed < 900;
    drag = null;
    try { surface.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (!isSwipe || !state.currentStory || state.mode !== 'read' || $('#storyView').hidden) return;
    changeFrame(dx < 0 ? 1 : -1);
  };

  surface.addEventListener('pointerup', endDrag);
  surface.addEventListener('pointercancel', (e) => {
    if (drag && e.pointerId === drag.id) drag = null;
  });
}

function handleFrameKeydown(e) {
  if (!state.currentStory || state.mode !== 'read' || $('#storyView').hidden) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const target = e.target;
  if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
  e.preventDefault();
  changeFrame(e.key === 'ArrowRight' ? 1 : -1);
}

function switchMode(mode) {
  stopAutoPlay();
  pictureAudio.stopRecorder();
  state.recordingKey = null;
  state.mode = mode;

  $$('.mode-tab').forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  $('#modeRead').hidden = mode !== 'read';
  $('#modeOrder').hidden = mode !== 'order';
  $('#modeCreate').hidden = mode !== 'create';

  if (mode === 'read') renderReadMode();
  if (mode === 'order') initOrderPuzzle();
  if (mode === 'create') renderCreateMode();
}

/* ============ CHẾ ĐỘ 1: XEM TRANH & NGHE KỂ ============ */
function renderReadMode() {
  const story = state.currentStory;
  if (!story) return;

  const idx = state.frameIdx;
  const frame = story.frames[idx];
  const total = story.frames.length;

  $('#frameCounter').textContent = `Tranh ${idx + 1} / ${total}`;
  const svgBox = $('#readSvgContainer');
  const frameMarkup = renderPictureFrame(story.id, idx);
  if (GENERATED_PICTURE_IMAGE_KEYS.has(`${story.id}:${idx}`)) {
    svgBox.innerHTML = `<img class="picture-ai-frame" src="./assets/images/${story.id}-f${idx}.jpg" alt="${escapeHtml(`${story.title} - tranh ${idx + 1}`)}" />`;
    const temp = document.createElement('div');
    temp.innerHTML = frameMarkup;
    const hints = Array.from(temp.querySelectorAll('.hotspot[data-hint]'))
      .map((node) => node.getAttribute('data-hint'))
      .filter(Boolean);
    renderHotspotChips(hints);
    $('#hotspotTip').textContent = hints.length > 0
      ? '💡 Chạm vào các gợi ý bên dưới để nghe nhé!'
      : '💡 Tranh minh họa AI';
  } else {
    svgBox.innerHTML = frameMarkup;
    renderHotspotChips([]);
    $('#hotspotTip').textContent = '💡 Mẹo: Chạm vào nhân vật hoặc đồ vật trong tranh để nghe gợi ý vui nhé!';
    // Gắn sự kiện hotspot trong SVG
    $$('.hotspot', svgBox).forEach((node) => {
      node.addEventListener('click', () => playHotspotHint(node.getAttribute('data-hint')));
    });
  }

  $('#readCaption').textContent = frame.caption;
  $('#captionBox').classList.toggle('hidden-text', state.hideCaption);
  $('#btnToggleCaption').setAttribute('aria-pressed', String(state.hideCaption));
  $('#btnToggleCaption').textContent = state.hideCaption ? '👀 Hiện chữ' : '🙈 Ẩn chữ';

  $('#vocabRow').innerHTML = frame.vocab.map((w) => `<span class="vocab-tag"># ${w}</span>`).join('');
  $('#readPrompt').textContent = frame.prompt;

  $('#btnPrevFrame').disabled = idx === 0;
  $('#btnNextFrame').textContent = idx === total - 1 ? '🏆 Hoàn thành bộ tranh' : 'Tranh sau →';

  $('#thumbStrip').innerHTML = story.frames
    .map((_, i) => `<button class="thumb-dot ${i === idx ? 'active' : ''}" data-i="${i}" type="button">${i + 1}</button>`)
    .join('');

  $$('.thumb-dot', $('#thumbStrip')).forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAutoPlay();
      state.frameIdx = Number(btn.dataset.i);
      renderReadMode();
    });
  });

  if (idx === total - 1 && !state.progress.completedStoryIds.includes(story.id)) {
    state.progress.completedStoryIds.push(story.id);
    state.progress.stars += 2;
    saveProgress();
    updateStatsUI();
    if (!state.autoPlay) {
      pictureAudio.sfxSuccess();
    }
    showToast('🌟 Tuyệt vời! Bé hoàn thành bộ tranh và nhận +2 sao!');
  }
}

/* ============ CHẾ ĐỘ 2: XẾP TRANH ĐÚNG THỨ TỰ ============ */
function initOrderPuzzle() {
  const story = state.currentStory;
  if (!story) return;

  if (state.orderWinTimer) {
    clearTimeout(state.orderWinTimer);
    state.orderWinTimer = null;
  }
  pictureAudio.stopSpeak();

  const indices = [0, 1, 2, 3];
  // Xáo trộn sao cho không trùng nguyên thứ tự 0,1,2,3
  do {
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  } while (indices.every((v, i) => v === i));

  state.orderPool = indices;
  state.orderPicked = [];
  $('#orderFeedback').textContent = '';
  $('#orderFeedback').classList.remove('wrong');
  renderOrderPuzzle();
}

function renderOrderPuzzle() {
  const story = state.currentStory;
  const slotsEl = $('#orderSlots');
  const poolEl = $('#orderPool');

  slotsEl.innerHTML = [0, 1, 2, 3]
    .map((pos) => {
      const pickedFrameIdx = state.orderPicked[pos];
      if (pickedFrameIdx === undefined) {
        return `<div class="order-slot"><span class="slot-num">${pos + 1}</span><span>Tranh số ${pos + 1}</span></div>`;
      }
      return `
        <div class="order-slot filled" data-pos="${pos}" title="Bấm để bỏ tranh này ra">
          <span class="slot-num">${pos + 1}</span>
          ${renderPictureArt(story.id, pickedFrameIdx)}
        </div>
      `;
    })
    .join('');

  $$('.order-slot.filled', slotsEl).forEach((slot) => {
    slot.addEventListener('click', () => {
      const pos = Number(slot.dataset.pos);
      state.orderPicked.splice(pos, 1);
      pictureAudio.sfxPop();
      $('#orderFeedback').textContent = '';
      renderOrderPuzzle();
    });
  });

  const usedSet = new Set(state.orderPicked);
  poolEl.innerHTML = state.orderPool
    .map((frameIdx) => `
      <div class="pool-card ${usedSet.has(frameIdx) ? 'used' : ''}" data-frame="${frameIdx}">
        ${renderPictureArt(story.id, frameIdx)}
      </div>
    `)
    .join('');

  $$('.pool-card:not(.used)', poolEl).forEach((card) => {
    card.addEventListener('click', () => {
      if (state.orderPicked.length >= 4) return;
      state.orderPicked.push(Number(card.dataset.frame));
      pictureAudio.sfxPop();
      renderOrderPuzzle();
      if (state.orderPicked.length === 4) {
        checkOrderAnswer();
      }
    });
  });
}

function checkOrderAnswer() {
  const story = state.currentStory;
  const ok = state.orderPicked.every((val, i) => val === i);
  const fb = $('#orderFeedback');

  if (ok) {
    fb.classList.remove('wrong');
    fb.textContent = '🎉 Chính xác 100%! Bé xếp cốt truyện siêu giỏi luôn!';
    pictureAudio.sfxSuccess();
    clearTimeout(state.orderWinTimer);
    state.orderWinTimer = setTimeout(() => {
      state.orderWinTimer = null;
      if (state.currentStory && state.mode === 'order') {
        pictureAudio.speak('Hoan hô! Bé đã xếp đúng thứ tự cả bốn bức tranh rồi!', null, 'order-win');
      }
    }, 480);
    if (!state.progress.puzzleSolvedIds.includes(story.id)) {
      state.progress.puzzleSolvedIds.push(story.id);
      state.progress.stars += 3;
      saveProgress();
      updateStatsUI();
      showToast('🧩 Bé nhận được +3 sao xếp tranh!');
    }
  } else {
    fb.classList.add('wrong');
    fb.textContent = '🤔 Gần đúng rồi! Bé bấm vào ô tranh phía trên để đổi lại thứ tự nhé.';
    pictureAudio.sfxOops();
  }
}

/* ============ CHẾ ĐỘ 3: BÉ TỰ KỂ & SÁNG TẠO ============ */
function renderCreateMode() {
  const story = state.currentStory;
  if (!story) return;

  const container = $('#createFrames');
  const saved = state.progress.customCaptions[story.id] || ['', '', '', ''];

  container.innerHTML = story.frames
    .map((frame, i) => {
      const recKey = `${story.id}-${i}`;
      const isRec = state.recordingKey === recKey;
      const hasRec = pictureAudio.hasRecording(recKey);
      return `
        <div class="create-item">
          <div class="create-item-svg">${renderPictureArt(story.id, i)}</div>
          <div class="create-item-body">
            <label class="create-label" for="cap-${i}">Tranh ${i + 1} — Lời kể của bé:</label>
            <textarea class="create-textarea" id="cap-${i}" data-idx="${i}" placeholder="Gợi ý: ${frame.prompt}">${saved[i] || ''}</textarea>
            <div class="create-actions">
              <button class="rec-btn ${isRec ? 'recording' : ''}" data-rec="${i}" type="button">
                ${isRec ? '⏹️ Dừng thu âm' : '🎙️ Thu âm giọng bé'}
              </button>
              ${hasRec ? `<button class="play-rec-btn" data-play="${i}" type="button">▶️ Nghe giọng bé</button>` : ''}
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  $$('.create-textarea', container).forEach((ta) => {
    ta.addEventListener('input', () => {
      const idx = Number(ta.dataset.idx);
      if (!state.progress.customCaptions[story.id]) {
        state.progress.customCaptions[story.id] = ['', '', '', ''];
      }
      state.progress.customCaptions[story.id][idx] = ta.value;
      saveProgress();
    });
  });

  $$('.rec-btn', container).forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.rec);
      const key = `${story.id}-${idx}`;
      await pictureAudio.toggleRecord(key, (status) => {
        if (status === 'recording') {
          state.recordingKey = key;
          showToast('🎙️ Đang thu âm giọng kể của bé...');
        } else if (status === 'saved') {
          state.recordingKey = null;
          if (state.currentStory && state.mode === 'create') {
            pictureAudio.sfxSuccess();
            showToast('✅ Đã lưu đoạn thu âm giọng bé!');
          }
        } else {
          state.recordingKey = null;
          showToast(status);
        }
        if (state.currentStory && state.mode === 'create') {
          renderCreateMode();
        }
      });
    });
  });

  $$('.play-rec-btn', container).forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = `${story.id}-${btn.dataset.play}`;
      pictureAudio.playRecording(key);
    });
  });
}

function bindEvents() {
  const brandHome = $('#brandHome');
  brandHome.addEventListener('click', closeStory);
  brandHome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeStory();
    }
  });
  $('#btnBackHome').addEventListener('click', closeStory);

  $$('#themeFilters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = btn.dataset.theme;
      $$('#themeFilters .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderBookGrid();
    });
  });

  $$('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });

  $('#btnPrevFrame').addEventListener('click', () => {
    if (!state.currentStory || state.frameIdx === 0) return;
    stopAutoPlay();
    state.frameIdx -= 1;
    renderReadMode();
  });

  $('#btnNextFrame').addEventListener('click', () => {
    if (!state.currentStory) return;
    stopAutoPlay();
    if (state.frameIdx < state.currentStory.frames.length - 1) {
      state.frameIdx += 1;
      renderReadMode();
    } else {
      switchMode('order');
    }
  });

  $('#btnToggleCaption').addEventListener('click', () => {
    state.hideCaption = !state.hideCaption;
    renderReadMode();
  });

  $('#btnSpeakFrame').addEventListener('click', () => {
    if (!state.currentStory) return;
    stopAutoPlay();
    const text = state.currentStory.frames[state.frameIdx].caption;
    pictureAudio.speak(text, null, `${state.currentStory.id}-f${state.frameIdx}`);
  });

  $('#btnAutoStory').addEventListener('click', () => {
    if (!state.currentStory) return;
    if (state.autoPlay) {
      stopAutoPlay();
    } else {
      if (state.frameIdx >= state.currentStory.frames.length - 1) {
        state.frameIdx = 0;
        renderReadMode();
      }
      state.autoPlay = true;
      playAutoFromCurrent();
    }
  });

  $$('.speed-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      pictureAudio.speechRate = Number(btn.dataset.rate) || 0.95;
      $$('.speed-chip').forEach((b) => b.classList.toggle('active', b === btn));
      if (pictureAudio.voiceEl) {
        pictureAudio.voiceEl.playbackRate = pictureAudio.speechRate;
      }
      showToast(`Đã chỉnh giọng đọc: ${btn.textContent.trim()}`);
    });
  });

  $('#btnBgMusic').addEventListener('click', () => {
    const on = pictureAudio.toggleBgMusic();
    $('#btnBgMusic').setAttribute('aria-pressed', String(on));
    $('#bgMusicLabel').textContent = on ? 'Đang phát nhạc' : 'Nhạc nền';
    showToast(on ? '🎵 Đã bật nhạc nền dịu nhẹ' : '🔇 Đã tắt nhạc nền');
  });

  $('#btnResetOrder').addEventListener('click', initOrderPuzzle);

  $('#btnPlayMyStory').addEventListener('click', () => {
    if (!state.currentStory) return;
    const saved = state.progress.customCaptions[state.currentStory.id] || [];
    const combined = saved.map((s) => s.trim()).filter(Boolean).join('. ');
    if (!combined) {
      showToast('Bé hãy viết vài dòng lời kể vào các ô tranh trước nhé!');
      return;
    }
    const ok = pictureAudio.speak(combined);
    if (ok) {
      showToast('🔊 Đang đọc lại câu chuyện do bé sáng tạo!');
    } else {
      showToast('⚠️ Thiết bị chưa hỗ trợ đọc văn bản tự động, bé thử bấm Nghe giọng bé nhé!');
    }
  });

  const pauseAudioOnHide = () => {
    stopAutoPlay();
    pictureAudio.stopRecorder();
    state.recordingKey = null;
    if (pictureAudio.bgMusicOn) {
      pictureAudio.stopBgMusic();
      $('#btnBgMusic').setAttribute('aria-pressed', 'false');
      $('#bgMusicLabel').textContent = 'Nhạc nền';
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAudioOnHide();
  });
  window.addEventListener('pagehide', pauseAudioOnHide);

  setupFrameSwipe();
  window.addEventListener('keydown', handleFrameKeydown);
}

// Khởi động
updateStatsUI();
renderBookGrid();
bindEvents();
