// E2E kiểm tra chức năng IN cho 2 app kể chuyện:
//   APP Ke Chuyen Theo Tranh  (http://127.0.0.1:5182/)
//   APP Ke Chuyen Truoc Khi Ngu (http://127.0.0.1:5181/)
// Chạy: node scripts/e2e-print-book.mjs  (cần Edge + server đã chạy)
// Kiểm tra: nút In, Ctrl+P, bản xem trước A4/A5, số trang, ảnh, PDF A4 ngang,
//           chế độ booklet, đóng bản in, 0 lỗi console.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function assert(cond, message) {
  if (!cond) throw new Error(`ASSERT FAILED: ${message}`);
}

function pdfInfo(buf) {
  const text = buf.toString('latin1');
  const pages = (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
  const mediaBoxes = [...text.matchAll(/MediaBox\s*\[([^\]]+)\]/g)].map((m) => m[1].trim());
  return { pages, mediaBoxes };
}

async function waitJson(url) {
  for (let i = 0; i < 80; i += 1) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch { /* retry */ }
    await sleep(250);
  }
  throw new Error('no devtools');
}

async function withBrowser(port, fn) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-printbook-'));
  const edge = spawn(EDGE, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,900', 'about:blank',
  ], { stdio: 'ignore' });
  try {
    const list = await waitJson(`http://127.0.0.1:${port}/json/list`);
    const target = list.find((t) => t.type === 'page');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let seq = 0;
    const pending = new Map();
    const errors = [];
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
      else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params);
    };
    const send = (method, params = {}) => new Promise((resolve) => {
      const id = ++seq;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
      return r.result?.result?.value;
    };
    const waitFor = async (expression, timeout = 30000) => {
      const t0 = Date.now();
      while (Date.now() - t0 < timeout) {
        if (await evaluate(expression)) return;
        await sleep(200);
      }
      throw new Error(`timeout ${expression}`);
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await fn({ send, evaluate, waitFor, errors, ws });
    ws.close();
    return errors;
  } finally {
    try { edge.kill(); } catch { /* ignore */ }
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

async function waitImages(evaluate) {
  await evaluate("[...document.querySelectorAll('.pb-page img')].every(i => i.complete && i.naturalWidth > 0)");
}

// ============================================================
// 1) APP KỂ CHUYỆN THEO TRANH — http://127.0.0.1:5182/
// ============================================================
async function testPictureApp(port) {
  console.log('\n=== APP Ke Chuyen Theo Tranh ===');
  const errors = await withBrowser(port, async ({ send, evaluate, waitFor }) => {
    await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: 'http://127.0.0.1:5182/' });
    await waitFor("document.querySelectorAll('.book-card').length >= 20", 60000);

    // Mở bộ tranh đầu tiên
    await evaluate("document.querySelector('.book-card').click(); true");
    await waitFor("document.querySelector('#storyView') && !document.querySelector('#storyView').hidden && document.querySelectorAll('.frame-visual img').length > 0");
    const storyTitle = await evaluate("document.querySelector('#storyTitle').textContent");
    assert(storyTitle.includes('Thỏ Bông'), `unexpected story title: ${storyTitle}`);
    // Nút In trong studio-top hiển thị được
    assert(await evaluate("!document.querySelector('#btnPrintStoryView').hidden"), 'btnPrintStoryView visible');

    // Nhấn Ctrl+P khi đang mở truyện -> mở bản xem trước (không mở hộp in của trình duyệt)
    await evaluate("window.__printed = 0; window.print = () => { window.__printed += 1; }; true");
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'p', code: 'KeyP', windowsVirtualKeyCode: 80, modifiers: 2 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'p', code: 'KeyP', windowsVirtualKeyCode: 80, modifiers: 2 });
    await waitFor("document.body.classList.contains('print-preview') && document.querySelectorAll('#printSheets .pb-sheet').length > 0");

    // Mặc định mở chế độ "1 tờ A4 — cả truyện tranh" (chữ in đè tranh, 6 khung/1 tờ).
    const sheet = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet--comic').length;
      const panels = document.querySelectorAll('#printSheets .pb-panel').length;
      const panelKinds = [...document.querySelectorAll('#printSheets .pb-panel')].map(p => p.className);
      const blanks = document.querySelectorAll('#printSheets .pb-panel--blank').length;
      const gridCols = getComputedStyle(document.querySelector('#printSheets .pb-sheet--comic')).gridTemplateColumns.split(' ').length;
      const gridRows = getComputedStyle(document.querySelector('#printSheets .pb-sheet--comic')).gridTemplateRows.split(' ').length;
      const firstArt = document.querySelector('#printSheets .pb-panel--content .pb-panel-art');
      const firstCap = document.querySelector('#printSheets .pb-panel--content .pb-panel-cap');
      const firstText = document.querySelector('#printSheets .pb-panel--content .pb-panel-text');
      const ar = firstArt ? firstArt.getBoundingClientRect() : null;
      const cr = firstCap ? firstCap.getBoundingClientRect() : null;
      const cs = firstText ? getComputedStyle(firstText) : null;
      const sheetRatio = sheets ? +(document.querySelector('#printSheets .pb-sheet').getBoundingClientRect().width / document.querySelector('#printSheets .pb-sheet').getBoundingClientRect().height).toFixed(3) : null;
      const panelBox = document.querySelector('#printSheets .pb-panel').getBoundingClientRect();
      return {
        sheets, panels, blanks, gridCols, gridRows, panelKinds, sheetRatio,
        panelRatio: +(panelBox.width / panelBox.height).toFixed(2),
        captionOverArt: ar && cr ? (cr.top >= ar.top && cr.bottom <= ar.bottom + 1) : false,
        textInsidePanel: cr && panelBox ? (cr.top >= Math.min(panelBox.top, cr.top)) : true,
        textColor: cs ? cs.color : '',
        textShadow: cs ? cs.textShadow !== 'none' : false,
        text: firstText ? firstText.textContent.trim().slice(0, 30) : '',
        info: document.querySelector('#printInfo').textContent,
        hint: document.querySelector('#printHint').textContent,
        mode: document.querySelector('#printMode').value,
      };
    })()`);
    console.log('comic sheet:', JSON.stringify(sheet));
    assert(sheet.mode === 'sheet', `default print mode should be sheet: ${sheet.mode}`);
    assert(sheet.sheets === 1, `comic sheet: 1 A4 sheet, got ${sheet.sheets}`);
    assert(sheet.panels === 6, `comic sheet: 6 panels (bìa+4+cuối), got ${sheet.panels}`);
    assert(sheet.blanks === 0, `comic sheet blanks: ${sheet.blanks}`);
    assert(sheet.gridCols === 2, `comic sheet cols 2: ${sheet.gridCols}`);
    assert(sheet.gridRows === 3, `comic sheet rows 3: ${sheet.gridRows}`);
    assert(sheet.sheetRatio > 1.38 && sheet.sheetRatio < 1.45, `comic sheet A4 landscape: ${sheet.sheetRatio}`);
    assert(sheet.panelRatio > 1.5 && sheet.panelRatio < 2.5, `comic panel ratio: ${sheet.panelRatio}`);
    assert(sheet.captionOverArt, 'comic: caption overlaid on art');
    assert(sheet.textColor === 'rgb(58, 42, 30)', `comic text brown ink: ${sheet.textColor}`);
    assert(sheet.textShadow, 'comic text has halo shadow');
    assert(sheet.info.includes('1 tờ A4') && sheet.info.includes('2 cột × 3 hàng') && sheet.info.includes('chữ in trên tranh'), `sheet info: ${sheet.info}`);
    assert(sheet.hint.includes('Landscape'), `sheet hint: ${sheet.hint}`);
    const sheetPdf = await send('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    const sheetInfo = pdfInfo(Buffer.from(sheetPdf.result.data, 'base64'));
    assert(sheetInfo.pages === 1, `comic sheet PDF pages ${sheetInfo.pages} !== 1`);
    assert(sheetInfo.mediaBoxes.every((b) => /^0 0 841\.\d+ 594\.\d+$/.test(b)), 'comic sheet PDF A4 landscape');
    console.log('comic sheet pdf:', sheetInfo.pages, 'page |', [...new Set(sheetInfo.mediaBoxes)].join(' | '));

    // Tùy chọn A4 đứng: 1 cột × 2 hàng (2 khung/tờ). Truyện 6 khung -> 3 tờ A4 đứng.
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'sheet-portrait'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("document.body.classList.contains('print-comic-portrait') && document.querySelectorAll('#printSheets .pb-sheet--comic').length === 3");
    const portrait = await evaluate(`(() => {
      const sheets = [...document.querySelectorAll('#printSheets .pb-sheet--comic')];
      const ratio = sheets.length ? +(sheets[0].getBoundingClientRect().width / sheets[0].getBoundingClientRect().height).toFixed(3) : null;
      const cols = sheets.map(s => getComputedStyle(s).gridTemplateColumns.split(' ').length);
      const rows = sheets.map(s => getComputedStyle(s).gridTemplateRows.split(' ').length);
      const real = [...document.querySelectorAll('#printSheets .pb-panel')].filter(p => !p.classList.contains('pb-panel--blank')).length;
      return { sheets: sheets.length, ratio, cols, rows, real, info: document.querySelector('#printInfo').textContent, hint: document.querySelector('#printHint').textContent };
    })()`);
    console.log('portrait sheet (picture):', JSON.stringify(portrait));
    assert(portrait.sheets === 3, `portrait sheets: ${portrait.sheets} (6 khung / 2 khung moi to)`);
    assert(portrait.ratio > 0.7 && portrait.ratio < 0.72, `A4 portrait ratio: ${portrait.ratio}`);
    assert(portrait.cols.every(c => c === 1), `portrait cols 1: ${portrait.cols}`);
    assert(portrait.rows.every(r => r === 2), `portrait rows 2: ${portrait.rows}`);
    assert(portrait.real === 6, `portrait real panels: ${portrait.real}`);
    assert(portrait.info.includes('A4 đứng') && portrait.info.includes('1 cột × 2 hàng'), `portrait info: ${portrait.info}`);
    assert(portrait.hint.includes('Portrait'), `portrait hint: ${portrait.hint}`);
    const portraitPdf = await send('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    const portraitInfo = pdfInfo(Buffer.from(portraitPdf.result.data, 'base64'));
    assert(portraitInfo.pages === 3, `portrait PDF pages ${portraitInfo.pages} !== 3`);
    assert(portraitInfo.mediaBoxes.every((b) => /^0 0 594\.\d+ 841\.\d+$/.test(b)), `portrait PDF A4 portrait: ${portraitInfo.mediaBoxes.join(' | ')}`);
    console.log('portrait pdf:', portraitInfo.pages, 'pages |', [...new Set(portraitInfo.mediaBoxes)].join(' | '));

    // Chuyển sang chế độ 2 trang A5/tờ để kiểm tra các bố cục A5 bên dưới
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'spread'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("!document.body.classList.contains('print-comic') && document.querySelectorAll('#printSheets .pb-page').length === 6");

    // Bộ tranh 4 khung: 1 bìa + 4 trang nội dung + 1 lời nhắn cuối = 6 trang A5 -> 3 tờ A4 ngang
    const counts = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const pages = document.querySelectorAll('#printSheets .pb-page').length;
      const nums = [...document.querySelectorAll('#printSheets .pb-page-number')].map(n => n.textContent);
      return { sheets, pages, nums };
    })()`);
    console.log('preview:', JSON.stringify(counts));
    assert(counts.sheets === 3, `spread sheets ${counts.sheets} !== 3`);
    assert(counts.pages === 6, `spread pages ${counts.pages} !== 6`);
    assert(counts.nums.join(',') === 'Trang 1/4,Trang 2/4,Trang 3/4,Trang 4/4', `page labels: ${counts.nums.join(',')}`);

    // Phong cách in tham khảo app Truyện Tranh Cổ Tích:
    // - trang giấy trắng; ảnh tràn hết chiều ngang trang (16:9) ở trên
    // - chữ kể in ngay bên dưới ảnh, font Andika, màu nâu, chữ cái đầu đỏ (drop cap)
    // - không nền/khung màu; mọi ảnh (bìa + nội dung) cùng tỉ lệ 16:9
    const layout = await evaluate(`(() => {
      const page = document.querySelectorAll('#printSheets .pb-page')[1];
      const art = page.querySelector('.pb-content .pb-art');
      const textBox = page.querySelector('.pb-text');
      const textP = page.querySelector('.pb-text-p');
      const prompt = page.querySelector('.pb-prompt');
      const vocab = [...page.querySelectorAll('.pb-vocabtag')].map(v => v.textContent.trim());
      const cs = getComputedStyle(textP);
      const ar = art.getBoundingClientRect();
      const tr = textBox.getBoundingClientRect();
      return {
        artRatio: +(ar.width / ar.height).toFixed(2),
        artFullWidth: +(ar.width / page.getBoundingClientRect().width).toFixed(2),
        textBelowArt: tr.top >= ar.bottom - 1,
        fontFamily: cs.fontFamily,
        fontSize: parseFloat(cs.fontSize),
        textColor: cs.color,
        lineHeight: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize),
        dropCapColor: getComputedStyle(textP, '::first-letter').color,
        promptHasEmoji: prompt ? prompt.textContent.includes('💬') : false,
        vocab,
        captionText: textP.textContent.trim(),
      };
    })()`);
    console.log('comic-like layout:', JSON.stringify(layout));
    assert(layout.artRatio > 1.7 && layout.artRatio < 1.85, `art 16:9 ratio: ${layout.artRatio}`);
    assert(layout.artFullWidth > 0.98, `art full page width: ${layout.artFullWidth}`);
    assert(layout.textBelowArt, 'story text printed below the art');
    assert(layout.fontFamily.includes('Andika'), `Andika font: ${layout.fontFamily}`);
    assert(layout.textColor === 'rgb(58, 42, 30)', `brown ink color: ${layout.textColor}`);
    assert(layout.dropCapColor === 'rgb(184, 68, 44)', `red drop cap: ${layout.dropCapColor}`);
    assert(layout.promptHasEmoji, 'prompt with 💬');
    assert(layout.vocab.length === 3 && layout.vocab[0] === '# cà rốt', `vocab: ${layout.vocab.join(',')}`);
    assert(layout.captionText.startsWith('Sáng sớm đẹp trời'), `caption: ${layout.captionText}`);
    assert(layout.fontSize > 14 && layout.fontSize < 24, `font size in pt range: ${layout.fontSize}px`);

    // Nền trắng, không nền/khung màu + ảnh bìa & nội dung cùng tỉ lệ 16:9
    const paper = await evaluate(`(() => {
      const root = document.querySelector('#printRoot');
      const page = document.querySelectorAll('#printSheets .pb-page')[1];
      const coverArt = document.querySelector('#printSheets .pb-cover-art');
      const contentArt = page.querySelector('.pb-content .pb-art');
      const cs = (el) => getComputedStyle(el);
      const ratio = (el) => +(el.getBoundingClientRect().width / el.getBoundingClientRect().height).toFixed(2);
      return {
        pageBg: cs(page).backgroundColor,
        coverBg: coverArt ? cs(coverArt).backgroundColor : '',
        contentBg: cs(contentArt).backgroundColor,
        coverRatio: coverArt ? ratio(coverArt) : null,
        contentRatio: ratio(contentArt),
        pageNumBg: cs(document.querySelector('#printSheets .pb-page-number')).backgroundColor,
      };
    })()`);
    console.log('paper layout:', JSON.stringify(paper));
    assert(paper.pageBg === 'rgb(255, 255, 255)', `page white: ${paper.pageBg}`);
    assert(paper.contentBg === 'rgba(0, 0, 0, 0)', `no art background: ${paper.contentBg}`);
    assert(paper.coverRatio > 1.7 && paper.coverRatio < 1.85, `cover 16:9: ${paper.coverRatio}`);
    assert(paper.contentRatio > 1.7 && paper.contentRatio < 1.85, `content 16:9: ${paper.contentRatio}`);
    assert(Math.abs(paper.coverRatio - paper.contentRatio) < 0.02, `same ratio: ${paper.coverRatio} vs ${paper.contentRatio}`);

    // Bìa in có tên truyện
    const coverTitle = await evaluate("document.querySelector('#printSheets .pb-cover-title').textContent.trim()");
    assert(coverTitle === 'Thỏ Bông Chia Cà Rốt', `cover title: ${coverTitle}`);

    // Nội dung chữ của trang in khớp với lời kể
    const hasCaption = await evaluate("document.querySelector('#printInfo').textContent.includes('2 trang A5/tờ')");
    assert(hasCaption, 'printInfo spread');
    assert(await evaluate("document.querySelector('#printHint').textContent.includes('Landscape')"), 'printHint');

    // Nút In ngay phải gọi window.print()
    await evaluate("document.querySelector('#btnPrintNow').click(); true");
    assert((await evaluate('window.__printed')) === 1, 'btnPrintNow calls window.print');

    // Ảnh in: ảnh bìa + 4 ảnh nội dung đã nạp
    const imgOk = await evaluate("document.querySelectorAll('#printSheets .pb-page img').length >= 5");
    assert(imgOk, 'print page images rendered');
    const artCount = await evaluate("[...document.querySelectorAll('#printSheets .pb-page img')].filter(i => i.complete && i.naturalWidth > 0).length");
    assert(artCount >= 5, `loaded images ${artCount}`);
    console.log('images:', artCount);

    // PDF A4 ngang: 3 tờ = 3 trang PDF
    const pdf = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const pdfBuf = Buffer.from(pdf.result.data, 'base64');
    const info = pdfInfo(pdfBuf);
    assert(info.pages === 3, `PDF pages ${info.pages} !== 3`);
    assert(info.mediaBoxes.every((b) => /^0 0 841\.\d+ 594\.\d+$/.test(b)), `PDF A4 landscape: ${info.mediaBoxes.join(' | ')}`);
    console.log('pdf:', info.pages, 'pages |', [...new Set(info.mediaBoxes)].join(' | '));

    // Chuyển sang booklet: 6 trang + 2 trang trắng bù = 8 -> 2 tờ, 4 mặt in
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'booklet'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("document.querySelectorAll('#printSheets .pb-sheet').length === 4 && document.querySelectorAll('.pb-sheet-badges').length === 4");
    const booklet = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const blanks = document.querySelectorAll('#printSheets .pb-page.is-blank').length;
      const faces = document.querySelectorAll('.pb-face-label').length;
      const info = document.querySelector('#printInfo').textContent;
      return { sheets, blanks, faces, info };
    })()`);
    console.log('booklet:', JSON.stringify(booklet));
    assert(booklet.sheets === 4, `booklet sheets ${booklet.sheets} !== 4 (2 tờ × 2 mặt)`);
    assert(booklet.blanks === 2, `booklet blanks ${booklet.blanks} !== 2`);
    assert(booklet.faces === 4, `booklet faces ${booklet.faces} !== 4`);
    assert(booklet.info.includes('gấp A4 thành sách A5'), 'booklet info');

    const pdfBooklet = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const bInfo = pdfInfo(Buffer.from(pdfBooklet.result.data, 'base64'));
    assert(bInfo.pages === 4, `booklet PDF pages ${bInfo.pages} !== 4`);
    assert(bInfo.mediaBoxes.every((b) => /^0 0 841\.\d+ 594\.\d+$/.test(b)), 'booklet A4 landscape');
    console.log('booklet pdf:', bInfo.pages, 'pages');

    // Chế độ "2 trang A5/tờ": 2 trang A5 cạnh nhau trên 1 tờ A4 NGANG rồi cắt đôi.
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'spread'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("!document.body.classList.contains('print-booklet') && document.querySelectorAll('#printSheets .pb-sheet').length === 3");
    const spread = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const pagesPerSheet = [...document.querySelectorAll('#printSheets .pb-sheet')].map(s => s.querySelectorAll('.pb-page').length);
      const boxes = [...document.querySelectorAll('#printSheets .pb-sheet')].map(s => {
        const r = s.getBoundingClientRect();
        return +(r.width / r.height).toFixed(3);
      });
      const option = document.querySelector('#printMode option[value="spread"]').textContent.trim();
      return { sheets, pagesPerSheet, boxes, option, info: document.querySelector('#printInfo').textContent };
    })()`);
    console.log('spread 2-up:', JSON.stringify(spread));
    assert(spread.sheets === 3, `spread A4 sheets ${spread.sheets} !== 3`);
    assert(spread.pagesPerSheet.every((n) => n === 2), 'spread: 2 A5 pages per A4 sheet');
    assert(spread.boxes.every((r) => Math.abs(r - 297 / 210) < 0.02), `spread sheet A4 landscape: ${spread.boxes.join(',')}`);
    assert(spread.info.includes('2 trang A5/tờ') && spread.info.includes('tờ A4'), `spread info: ${spread.info}`);
    assert(spread.option.includes('A4 ngang') && spread.option.includes('cắt đôi'), `spread option: ${spread.option}`);
    const spreadPdf = await send('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    const spreadInfo = pdfInfo(Buffer.from(spreadPdf.result.data, 'base64'));
    assert(spreadInfo.pages === 3, `spread PDF pages ${spreadInfo.pages} !== 3`);
    assert(spreadInfo.mediaBoxes.every((b) => /^0 0 841\.\d+ 594\.\d+$/.test(b)), `spread PDF A4 landscape ${spreadInfo.mediaBoxes.join(' | ')}`);
    console.log('spread pdf:', spreadInfo.pages, 'pages |', [...new Set(spreadInfo.mediaBoxes)].join(' | '));


    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'booklet'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("document.body.classList.contains('print-booklet') && document.querySelectorAll('#printSheets .pb-sheet').length === 4");

    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'booklet'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("document.body.classList.contains('print-booklet') && document.querySelectorAll('#printSheets .pb-sheet').length === 4");

    // Nhãn Mặt trước/Mặt sau chỉ thấy trên màn hình, không in
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    assert(await evaluate("getComputedStyle(document.querySelector('.pb-sheet-badges')).display === 'none'"), 'badges hidden in print');
    assert(await evaluate("getComputedStyle(document.querySelector('.pb-toolbar')).display === 'none'"), 'toolbar hidden in print');
    assert(await evaluate("getComputedStyle(document.querySelector('.pb-page-number')).display !== 'none'"), 'page numbers visible in print');
    await send('Emulation.setEmulatedMedia', { media: '' });

    // Đóng bản in -> trở lại đúng màn hình truyện
    await evaluate("document.querySelector('#btnPrintClose').click(); true");
    await waitFor("!document.body.classList.contains('print-preview')");
    assert(await evaluate("!document.querySelector('#storyView').hidden"), 'back to story view');
    assert(await evaluate("document.querySelector('#printSheets').children.length === 0"), 'sheets cleared');

    // Ctrl+P ở thư viện không in trang web: chặn mặc định, hiện toast hướng dẫn
    await evaluate("document.querySelector('#btnBackHome').click(); true");
    await waitFor("!document.querySelector('#libraryView').hidden");
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'p', code: 'KeyP', windowsVirtualKeyCode: 80, modifiers: 2 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'p', code: 'KeyP', windowsVirtualKeyCode: 80, modifiers: 2 });
    await waitFor("!document.querySelector('#toast').hidden");
    const toast = await evaluate("document.querySelector('#toast').textContent");
    assert(toast.includes('Ctrl+P'), `library Ctrl+P toast: ${toast}`);
    assert(await evaluate('window.__printed') === 1, 'library Ctrl+P does not call window.print');
    console.log('console errors:', 0);
  });
  assert(errors.length === 0, `console errors: ${JSON.stringify(errors)}`);
}

// ============================================================
// 2) APP KỂ CHUYỆN TRƯỚC KHI NGỦ — http://127.0.0.1:5181/
// ============================================================
async function testBedtimeApp(port) {
  console.log('\n=== APP Ke Chuyen Truoc Khi Ngu ===');
  const errors = await withBrowser(port, async ({ send, evaluate, waitFor }) => {
    await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: 'http://127.0.0.1:5181/' });
    await waitFor("document.querySelectorAll('.story-card').length >= 85", 60000);

    // Mở truyện đầu tiên (truyện 5 trang có ảnh)
    await evaluate("document.querySelector('.story-card').click(); true");
    await waitFor("document.querySelector('#readerView') && !document.querySelector('#readerView').hidden && document.querySelectorAll('#readerIllustration img').length > 0");
    // Nút In truyện hiện
    assert(await evaluate("!document.querySelector('#btnPrintStoryView').hidden"), 'bedtime btnPrintStoryView visible');

    // Nhấn Ctrl+P -> bản xem trước: 1 bìa + 5 trang nội dung + 1 lời nhắn = 7 -> 4 tờ A4
    await evaluate("window.__printed = 0; window.print = () => { window.__printed += 1; }; true");
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'p', code: 'KeyP', windowsVirtualKeyCode: 80, modifiers: 2 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'p', code: 'KeyP', windowsVirtualKeyCode: 80, modifiers: 2 });
    await waitFor("document.body.classList.contains('print-preview') && document.querySelectorAll('#printSheets .pb-sheet').length > 0");

    // Mặc định: 1 tờ A4 chứa cả truyện (7 khung: bìa + 5 trang + lời nhắn), chữ in đè tranh
    const comicBed = await evaluate(`(() => {
      const allSheets = [...document.querySelectorAll('#printSheets .pb-sheet--comic')];
      const sheets = allSheets.length;
      const panels = document.querySelectorAll('#printSheets .pb-panel').length;
      const realPanels = [...document.querySelectorAll('#printSheets .pb-panel')].filter(p => !p.classList.contains('pb-panel--blank')).length;
      const blanks = document.querySelectorAll('#printSheets .pb-panel--blank').length;
      const gridCols = allSheets.map(s => getComputedStyle(s).gridTemplateColumns.split(' ').length);
      const gridRows = allSheets.map(s => getComputedStyle(s).gridTemplateRows.split(' ').length);
      const sheetRatio = sheets ? +(allSheets[0].getBoundingClientRect().width / allSheets[0].getBoundingClientRect().height).toFixed(3) : null;
      const firstArt = document.querySelector('#printSheets .pb-panel--content .pb-panel-art');
      const firstCap = document.querySelector('#printSheets .pb-panel--content .pb-panel-cap');
      const firstText = document.querySelector('#printSheets .pb-panel--content .pb-panel-text');
      const ar = firstArt ? firstArt.getBoundingClientRect() : null;
      const cr = firstCap ? firstCap.getBoundingClientRect() : null;
      const cs = firstText ? getComputedStyle(firstText) : null;
      return {
        sheets, panels, realPanels, blanks, gridCols, gridRows, sheetRatio,
        captionOverArt: ar && cr ? (cr.top >= ar.top && cr.bottom <= ar.bottom + 1) : false,
        textColor: cs ? cs.color : '',
        textShadow: cs ? cs.textShadow !== 'none' : false,
        text: firstText ? firstText.textContent.trim().slice(0, 28) : '',
        info: document.querySelector('#printInfo').textContent,
        mode: document.querySelector('#printMode').value,
      };
    })()`);
    console.log('comic sheet (bedtime):', JSON.stringify(comicBed));
    assert(comicBed.mode === 'sheet', `bedtime default mode sheet: ${comicBed.mode}`);
    assert(comicBed.sheets === 1, `bedtime comic sheet count: ${comicBed.sheets} (bo trang ket dung rieng -> 6 khung = 1 to)`);
    assert(comicBed.realPanels === 6, `bedtime comic real panels: ${comicBed.realPanels}`);
    assert(comicBed.blanks === 0, `bedtime comic blanks: ${comicBed.blanks}`);
    assert(comicBed.gridCols.every(c => c === 2), `bedtime comic cols max 2: ${comicBed.gridCols}`);
    assert(comicBed.gridRows.every(r => r === 3), `bedtime comic rows max 3: ${comicBed.gridRows}`);
    assert(comicBed.sheetRatio > 1.38 && comicBed.sheetRatio < 1.45, `bedtime comic A4 landscape: ${comicBed.sheetRatio}`);
    assert(comicBed.captionOverArt, 'bedtime comic: caption over art');
    assert(comicBed.textColor === 'rgb(58, 42, 30)', `bedtime comic text brown: ${comicBed.textColor}`);
    assert(comicBed.textShadow, 'bedtime comic halo shadow');
    assert(comicBed.info.includes('1 tờ A4') && comicBed.info.includes('2 cột × 3 hàng') && comicBed.info.includes('chữ in trên tranh'), `bedtime sheet info: ${comicBed.info}`);
    const comicBedPdf = await send('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    const comicBedInfo = pdfInfo(Buffer.from(comicBedPdf.result.data, 'base64'));
    assert(comicBedInfo.pages === 1, `bedtime comic sheet PDF pages ${comicBedInfo.pages} !== 1`);
    console.log('bedtime comic sheet pdf:', comicBedInfo.pages, 'page');

    // Tùy chọn A4 đứng: 1 cột × 2 hàng (2 khung/tờ). Truyện 6 khung (bỏ trang kết lẻ) -> 3 tờ A4 đứng.
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'sheet-portrait'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("document.body.classList.contains('print-comic-portrait') && document.querySelectorAll('#printSheets .pb-sheet--comic').length === 3");
    const portrait = await evaluate(`(() => {
      const sheets = [...document.querySelectorAll('#printSheets .pb-sheet--comic')];
      const ratio = sheets.length ? +(sheets[0].getBoundingClientRect().width / sheets[0].getBoundingClientRect().height).toFixed(3) : null;
      const cols = sheets.map(s => getComputedStyle(s).gridTemplateColumns.split(' ').length);
      const rows = sheets.map(s => getComputedStyle(s).gridTemplateRows.split(' ').length);
      const real = [...document.querySelectorAll('#printSheets .pb-panel')].filter(p => !p.classList.contains('pb-panel--blank')).length;
      return { sheets: sheets.length, ratio, cols, rows, real, info: document.querySelector('#printInfo').textContent, hint: document.querySelector('#printHint').textContent };
    })()`);
    console.log('portrait sheet (bedtime):', JSON.stringify(portrait));
    assert(portrait.sheets === 3, `portrait sheets: ${portrait.sheets} (6 khung / 2 khung moi to)`);
    assert(portrait.ratio > 0.7 && portrait.ratio < 0.72, `A4 portrait ratio: ${portrait.ratio}`);
    assert(portrait.cols.every(c => c === 1), `portrait cols 1: ${portrait.cols}`);
    assert(portrait.rows.every(r => r === 2), `portrait rows 2: ${portrait.rows}`);
    assert(portrait.real === 6, `portrait real panels: ${portrait.real}`);
    assert(portrait.info.includes('A4 đứng') && portrait.info.includes('1 cột × 2 hàng'), `portrait info: ${portrait.info}`);
    assert(portrait.hint.includes('Portrait'), `portrait hint: ${portrait.hint}`);
    const portraitPdf = await send('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    const portraitInfo = pdfInfo(Buffer.from(portraitPdf.result.data, 'base64'));
    assert(portraitInfo.pages === 3, `portrait PDF pages ${portraitInfo.pages} !== 3`);
    assert(portraitInfo.mediaBoxes.every((b) => /^0 0 594\.\d+ 841\.\d+$/.test(b)), `portrait PDF A4 portrait: ${portraitInfo.mediaBoxes.join(' | ')}`);
    console.log('portrait pdf:', portraitInfo.pages, 'pages |', [...new Set(portraitInfo.mediaBoxes)].join(' | '));

    // Chuyển sang spread để kiểm tra bố cục A5 bên dưới
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'spread'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("!document.body.classList.contains('print-comic') && document.querySelectorAll('#printSheets .pb-page').length === 6");

    const counts = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const pages = document.querySelectorAll('#printSheets .pb-page').length;
      const nums = [...document.querySelectorAll('#printSheets .pb-page-number')].map(n => n.textContent);
      const blanks = document.querySelectorAll('#printSheets .pb-page.is-blank').length;
      return { sheets, pages, nums, blanks };
    })()`);
    console.log('preview:', JSON.stringify(counts));
    assert(counts.sheets === 3, `spread sheets ${counts.sheets} !== 3 (bo trang ket dung rieng)`);
    assert(counts.pages === 6, `spread pages ${counts.pages} !== 6 (6 = bia + 5 trang)`);
    assert(counts.blanks === 0, `spread blanks ${counts.blanks} !== 0`);
    assert(counts.nums.length === 5, `numbered pages ${counts.nums.length} !== 5`);
    assert(counts.nums[0] === 'Trang 1/5' && counts.nums[4] === 'Trang 5/5', `page labels: ${counts.nums.join(',')}`);
    assert(await evaluate("document.querySelector('#printInfo').textContent.includes('2 trang A5/tờ')"), 'printInfo spread');

    // Phong cách in tham khảo app Truyện Tranh Cổ Tích:
    // - trang giấy trắng, ảnh tràn ngang trang ở trên, chữ kể in bên dưới
    // - font Andika, chữ nâu, chữ cái đầu đỏ (drop cap), không nền/khung màu
    // - ảnh bìa + ảnh nội dung cùng tỉ lệ 16:9
    const layout = await evaluate(`(() => {
      const page = document.querySelectorAll('#printSheets .pb-page')[1];
      const root = document.querySelector('#printRoot');
      const art = page.querySelector('.pb-content .pb-art');
      const textP = page.querySelector('.pb-text-p');
      const coverArt = document.querySelector('#printSheets .pb-cover-art');
      const cs = getComputedStyle(textP);
      const ar = art.getBoundingClientRect();
      const tr = textP.getBoundingClientRect();
      const ratio = (el) => el ? +(el.getBoundingClientRect().width / el.getBoundingClientRect().height).toFixed(2) : null;
      return {
        themeNight: root.classList.contains('theme-night'),
        pageBg: getComputedStyle(page).backgroundColor,
        artBg: getComputedStyle(art).backgroundColor,
        artRatio: ratio(art),
        coverRatio: ratio(coverArt),
        artFullWidth: +(ar.width / page.getBoundingClientRect().width).toFixed(2),
        textBelowArt: tr.top >= ar.bottom - 1,
        fontFamily: cs.fontFamily,
        textColor: cs.color,
        dropCapColor: getComputedStyle(textP, '::first-letter').color,
        text: textP.textContent.trim(),
      };
    })()`);
    console.log('comic-like layout:', JSON.stringify(layout));
    assert(!layout.themeNight, 'no night theme');
    assert(layout.pageBg === 'rgb(255, 255, 255)', `page white: ${layout.pageBg}`);
    assert(layout.artBg === 'rgba(0, 0, 0, 0)', `no art background: ${layout.artBg}`);
    assert(layout.artRatio > 1.7 && layout.artRatio < 1.85, `art 16:9: ${layout.artRatio}`);
    assert(layout.coverRatio > 1.7 && layout.coverRatio < 1.85, `cover 16:9: ${layout.coverRatio}`);
    assert(Math.abs(layout.coverRatio - layout.artRatio) < 0.02, `same ratio: ${layout.coverRatio} vs ${layout.artRatio}`);
    assert(layout.artFullWidth > 0.98, `art full page width: ${layout.artFullWidth}`);
    assert(layout.textBelowArt, 'story text printed below art');
    assert(layout.fontFamily.includes('Andika'), `Andika font: ${layout.fontFamily}`);
    assert(layout.textColor === 'rgb(58, 42, 30)', `brown ink: ${layout.textColor}`);
    assert(layout.dropCapColor === 'rgb(184, 68, 44)', `red drop cap: ${layout.dropCapColor}`);
    assert(layout.text.startsWith('Đêm đã buông xuống'), `caption: ${layout.text}`);

    // Ảnh đã nạp
    await waitImages(evaluate);
    const imgCount = await evaluate("document.querySelectorAll('#printSheets .pb-page img').length");
    console.log('images:', imgCount);
    assert(imgCount >= 6, `images ${imgCount} < 6 (bìa + 5 trang)`);

    // PDF A4 ngang 3 trang (6 trang A5: bìa + 5 trang)
    const pdf = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const info = pdfInfo(Buffer.from(pdf.result.data, 'base64'));
    assert(info.pages === 3, `PDF pages ${info.pages} !== 3`);
    assert(info.mediaBoxes.every((b) => /^0 0 841\.\d+ 594\.\d+$/.test(b)), `PDF A4 landscape: ${info.mediaBoxes.join(' | ')}`);
    console.log('pdf:', info.pages, 'pages |', [...new Set(info.mediaBoxes)].join(' | '));

    // Booklet: 7 trang (bìa + 5 trang + trang kết; trang kết luôn cặp với trang khác) + 1 trang trắng bù = 8 -> 2 tờ = 4 mặt in
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'booklet'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("document.querySelectorAll('#printSheets .pb-sheet').length === 4 && document.querySelectorAll('.pb-sheet-badges').length === 4");
    const booklet = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const blanks = document.querySelectorAll('#printSheets .pb-page.is-blank').length;
      const faces = document.querySelectorAll('.pb-face-label').length;
      return { sheets, blanks, faces, info: document.querySelector('#printInfo').textContent };
    })()`);
    console.log('booklet:', JSON.stringify(booklet));
    assert(booklet.sheets === 4, `booklet sheets ${booklet.sheets} !== 4`);
    assert(booklet.blanks === 1, `booklet blanks ${booklet.blanks} !== 1 (7 trang -> bù 1)`);
    assert(booklet.faces === 4, `booklet faces ${booklet.faces} !== 4`);
    const bPdf = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const bInfo = pdfInfo(Buffer.from(bPdf.result.data, 'base64'));
    assert(bInfo.pages === 4, `booklet PDF pages ${bInfo.pages} !== 4`);
    console.log('booklet pdf:', bInfo.pages, 'pages');

    // Chế độ "2 trang A5/tờ": 2 trang A5 cạnh nhau trên tờ A4 NGANG rồi cắt đôi (6 trang -> 3 tờ A4)
    await evaluate("(() => { const s = document.querySelector('#printMode'); s.value = 'spread'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await waitFor("!document.body.classList.contains('print-booklet') && document.querySelectorAll('#printSheets .pb-sheet').length === 3");
    const spread = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const pagesPerSheet = [...document.querySelectorAll('#printSheets .pb-sheet')].map(s => s.querySelectorAll('.pb-page').length);
      const boxes = [...document.querySelectorAll('#printSheets .pb-sheet')].map(s => {
        const r = s.getBoundingClientRect();
        return +(r.width / r.height).toFixed(3);
      });
      const option = document.querySelector('#printMode option[value="spread"]').textContent.trim();
      return { sheets, pagesPerSheet, boxes, option, info: document.querySelector('#printInfo').textContent };
    })()`);
    console.log('spread 2-up:', JSON.stringify(spread));
    assert(spread.sheets === 3, `spread A4 sheets ${spread.sheets} !== 3`);
    assert(spread.pagesPerSheet.every((n) => n === 2), 'spread: 2 A5 pages per A4 sheet');
    assert(spread.boxes.every((r) => Math.abs(r - 297 / 210) < 0.02), `spread sheet A4 landscape: ${spread.boxes.join(',')}`);
    assert(spread.info.includes('2 trang A5/tờ') && spread.info.includes('tờ A4'), `spread info: ${spread.info}`);
    assert(spread.option.includes('A4 ngang') && spread.option.includes('cắt đôi'), `spread option: ${spread.option}`);
    const spreadPdf = await send('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    const spreadInfo = pdfInfo(Buffer.from(spreadPdf.result.data, 'base64'));
    assert(spreadInfo.pages === 3, `spread PDF pages ${spreadInfo.pages} !== 3`);
    assert(spreadInfo.mediaBoxes.every((b) => /^0 0 841\.\d+ 594\.\d+$/.test(b)), `spread PDF A4 landscape ${spreadInfo.mediaBoxes.join(' | ')}`);
    console.log('spread pdf:', spreadInfo.pages, 'pages |', [...new Set(spreadInfo.mediaBoxes)].join(' | '));

    // Đóng bản in
    await evaluate("document.querySelector('#btnPrintClose').click(); true");
    await waitFor("!document.body.classList.contains('print-preview')");
    assert(await evaluate("!document.querySelector('#readerView').hidden"), 'back to reader view');

    // Truyện "mẹ đọc cho bé" (truyện chữ dài, không ảnh, có fullText): in được, chia trang và không mất chữ
    await evaluate("document.querySelector('#btnBackLibrary').click(); true");
    await waitFor("!document.querySelector('#libraryView').hidden");
    await evaluate("document.querySelector('#momFilterChip').click(); true");
    await waitFor("document.querySelectorAll('.mom-card').length > 0");
    const momTitleBefore = await evaluate("document.querySelector('.mom-card').getAttribute('data-story-id')");
    console.log('mom story:', momTitleBefore);
    await evaluate("document.querySelector('.mom-card').click(); true");
    await waitFor("!document.querySelector('#readerView').hidden");
    // Ở reader dạng chữ, bấm nút In truyện
    await evaluate("document.querySelector('#btnPrintStoryView').click(); true");
    await waitFor("document.body.classList.contains('print-preview') && document.querySelectorAll('#printSheets .pb-sheet').length > 0");
    const momCheck = await evaluate(`(() => {
      const sheets = document.querySelectorAll('#printSheets .pb-sheet').length;
      const pages = document.querySelectorAll('#printSheets .pb-page').length;
      const text = [...document.querySelectorAll('#printSheets .pb-text-p')].map(p => p.textContent).join(' ');
      const nums = [...document.querySelectorAll('#printSheets .pb-page-number')].map(n => n.textContent);
      const textOnly = document.querySelectorAll('#printSheets .pb-content.is-textonly').length;
      const paper = document.querySelector('#printSheets .pb-content.is-textonly');
      const paperBg = paper ? getComputedStyle(paper).backgroundColor : '';
      const paperTextColor = paper ? getComputedStyle(paper.querySelector('.pb-text-p')).color : '';
      return { sheets, pages, textLen: text.length, nums, textOnly, paperBg, paperTextColor };
    })()`);
    console.log('mom print:', JSON.stringify(momCheck));
    assert(momCheck.pages >= 2, `mom print pages ${momCheck.pages} < 2`);
    assert(momCheck.textLen > 300, `mom print text too short: ${momCheck.textLen}`);
    assert(momCheck.nums.length >= 1 && momCheck.nums[0].startsWith('Trang 1/'), `mom labels: ${momCheck.nums.join(',')}`);
    assert(momCheck.textOnly >= momCheck.pages - 2, `mom text-only pages: ${momCheck.textOnly}`);
    assert(momCheck.paperBg === 'rgba(0, 0, 0, 0)', `mom text page no colored background: ${momCheck.paperBg}`);
    assert(momCheck.paperTextColor === 'rgb(58, 42, 30)', `mom text brown on paper: ${momCheck.paperTextColor}`);
  });
  assert(errors.length === 0, `console errors: ${JSON.stringify(errors)}`);
}

const portBase = Number(process.env.PRINT_PORT || 9344);
await testPictureApp(portBase);
await testBedtimeApp(portBase + 1);
console.log('\nALL PRINT E2E TESTS PASSED');
