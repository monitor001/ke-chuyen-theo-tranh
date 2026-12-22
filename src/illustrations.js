// Trình vẽ minh họa SVG sách tranh tương tác cho 8 bộ tranh × 4 khung hình (32 cảnh riêng biệt)
// Mỗi nhân vật / đồ vật chính có class="hotspot" và data-hint="..." để bé chạm vào nghe gợi ý.

function skyBg(id, top, bottom) {
  return `
    <defs>
      <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${top}"/>
        <stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
    </defs>
    <rect width="560" height="320" fill="url(#bg-${id})"/>
  `;
}

function sun(x, y, hint = 'Ông Mặt Trời tỏa nắng vàng ấm áp!') {
  return `
    <g class="hotspot" data-hint="${hint}">
      <circle cx="${x}" cy="${y}" r="30" fill="#fde047" opacity="0.35"/>
      <circle cx="${x}" cy="${y}" r="22" fill="#facc15"/>
      <circle cx="${x - 6}" cy="${y - 3}" r="2.2" fill="#713f12"/>
      <circle cx="${x + 6}" cy="${y - 3}" r="2.2" fill="#713f12"/>
      <path d="M${x - 5} ${y + 5} Q${x} ${y + 10} ${x + 5} ${y + 5}" stroke="#713f12" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
  `;
}

function cloud(x, y, color = '#ffffff', hint = 'Đám mây bông trôi bồng bềnh trên trời!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y})">
      <circle cx="0" cy="10" r="16" fill="${color}"/>
      <circle cx="20" cy="4" r="20" fill="${color}"/>
      <circle cx="42" cy="10" r="15" fill="${color}"/>
      <rect x="0" y="10" width="42" height="16" rx="8" fill="${color}"/>
    </g>
  `;
}

function rabbit(x, y, scale = 1, happy = true, hint = 'Bạn Thỏ Bông đáng yêu với đôi tai dài!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <ellipse cx="0" cy="24" rx="22" ry="26" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <circle cx="0" cy="-6" r="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <ellipse cx="-8" cy="-34" rx="6" ry="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <ellipse cx="8" cy="-34" rx="6" ry="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <ellipse cx="-8" cy="-33" rx="3" ry="11" fill="#fbcfe8"/>
      <ellipse cx="8" cy="-33" rx="3" ry="11" fill="#fbcfe8"/>
      <circle cx="-6" cy="-9" r="2.5" fill="#1e293b"/>
      <circle cx="6" cy="-9" r="2.5" fill="#1e293b"/>
      <circle cx="0" cy="-3" r="2.8" fill="#f472b6"/>
      ${happy
        ? '<path d="M-5 2 Q0 7 5 2" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>'
        : '<path d="M-4 4 Q0 1 4 4" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>'}
    </g>
  `;
}

function squirrel(x, y, scale = 1, hint = 'Bạn Sóc Nâu có chiếc đuôi bông xù!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <path d="M16 28 Q46 18 42 -12 Q32 -28 18 -10 Q28 4 12 18 Z" fill="#b45309"/>
      <ellipse cx="0" cy="22" rx="18" ry="22" fill="#d97706"/>
      <ellipse cx="-4" cy="24" rx="10" ry="14" fill="#fde68a"/>
      <circle cx="-2" cy="-6" r="15" fill="#d97706"/>
      <polygon points="-14,-15 -8,-28 -2,-16" fill="#d97706"/>
      <polygon points="2,-16 8,-28 13,-15" fill="#d97706"/>
      <circle cx="-7" cy="-8" r="2.4" fill="#1e293b"/>
      <circle cx="3" cy="-8" r="2.4" fill="#1e293b"/>
      <path d="M-5 -1 Q-1 3 3 -1" stroke="#451a03" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
  `;
}

function carrot(x, y, scale = 1, hint = 'Củ cà rốt cam giòn ngọt lắm nè!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <path d="M0 -8 Q-6 -20 -10 -14 M0 -8 Q0 -22 4 -16 M0 -8 Q8 -18 10 -12" stroke="#16a34a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <polygon points="-10,-6 10,-6 0,28" fill="#f97316"/>
      <line x1="-5" y1="4" x2="3" y2="4" stroke="#fdba74" stroke-width="2"/>
      <line x1="-3" y1="12" x2="4" y2="12" stroke="#fdba74" stroke-width="2"/>
    </g>
  `;
}

function turtle(x, y, scale = 1, hint = 'Bạn Rùa Con chậm rãi nhưng rất kiên trì!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <ellipse cx="-16" cy="18" rx="8" ry="6" fill="#4ade80"/>
      <ellipse cx="14" cy="18" rx="8" ry="6" fill="#4ade80"/>
      <path d="M-28 16 A28 24 0 0 1 28 16 Z" fill="#15803d"/>
      <path d="M-18 14 Q0 -4 18 14" stroke="#86efac" stroke-width="2.5" fill="none"/>
      <circle cx="34" cy="6" r="12" fill="#4ade80"/>
      <circle cx="38" cy="3" r="2.2" fill="#14532d"/>
      <path d="M35 10 Q39 13 43 10" stroke="#14532d" stroke-width="2" fill="none"/>
    </g>
  `;
}

function bear(x, y, scale = 1, hint = 'Bạn Gấu Con tốt bụng và ấm áp!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <circle cx="-18" cy="-22" r="9" fill="#92400e"/>
      <circle cx="18" cy="-22" r="9" fill="#92400e"/>
      <ellipse cx="0" cy="24" rx="26" ry="28" fill="#b45309"/>
      <ellipse cx="0" cy="28" rx="14" ry="16" fill="#fde68a"/>
      <circle cx="0" cy="-6" r="22" fill="#b45309"/>
      <ellipse cx="0" cy="0" rx="10" ry="8" fill="#fde68a"/>
      <circle cx="-8" cy="-10" r="2.6" fill="#1e293b"/>
      <circle cx="8" cy="-10" r="2.6" fill="#1e293b"/>
      <circle cx="0" cy="-3" r="3" fill="#451a03"/>
      <path d="M-5 3 Q0 7 5 3" stroke="#451a03" stroke-width="2" fill="none"/>
    </g>
  `;
}

function cat(x, y, scale = 1, hasHat = false, hint = 'Chú Mèo Mun tinh nghịch!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <path d="M20 26 Q42 18 38 -2" stroke="#334155" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="22" rx="20" ry="24" fill="#334155"/>
      <circle cx="0" cy="-6" r="18" fill="#334155"/>
      <polygon points="-16,-16 -10,-32 -2,-20" fill="#334155"/>
      <polygon points="2,-20 10,-32 16,-16" fill="#334155"/>
      <circle cx="-6" cy="-8" r="3" fill="#fde047"/>
      <circle cx="6" cy="-8" r="3" fill="#fde047"/>
      <circle cx="0" cy="-2" r="2.2" fill="#f472b6"/>
      ${hasHat ? '<path d="M-16 -20 Q0 -42 16 -20 Z" fill="#ef4444"/><rect x="-20" y="-21" width="40" height="5" rx="2" fill="#dc2626"/>' : ''}
    </g>
  `;
}

function waterDrop(x, y, scale = 1, hint = 'Giọt Nước Nhỏ trong veo thích khám phá!') {
  return `
    <g class="hotspot" data-hint="${hint}" transform="translate(${x},${y}) scale(${scale})">
      <path d="M0 -28 C16 -6 22 6 22 16 A22 22 0 1 1 -22 16 C-22 6 -16 -6 0 -28 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/>
      <circle cx="-7" cy="12" r="2.6" fill="#082f49"/>
      <circle cx="7" cy="12" r="2.6" fill="#082f49"/>
      <path d="M-5 20 Q0 25 5 20" stroke="#082f49" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>
  `;
}

export function renderPictureFrame(storyId, frameIdx) {
  const uid = `${storyId}-${frameIdx}`;
  let inner = '';

  if (storyId === 'tho-bong-chia-ca-rot') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(485, 58) + cloud(65, 36) +
      '<path d="M0 225 Q180 195 360 225 T560 215 L560 320 L0 320 Z" fill="#86efac"/>';
    if (frameIdx === 0) {
      inner += rabbit(185, 215, 1.1, true, 'Thỏ Bông rất vui vì tìm thấy giỏ cà rốt!') +
        carrot(285, 228, 1.2) + carrot(320, 232, 1.15) + carrot(355, 226, 1.2);
    } else if (frameIdx === 1) {
      inner += rabbit(170, 215, 1.05, true, 'Thỏ Bông gặp Sóc Nâu đang ôm bụng đói.') +
        squirrel(370, 220, 1.1, 'Sóc Nâu đi hái hạt dẻ từ sáng nên hơi mệt.');
    } else if (frameIdx === 2) {
      inner += rabbit(210, 215, 1.05, true, 'Thỏ Bông tặng cà rốt cho Sóc Nâu!') +
        carrot(280, 222, 1.15, 'Củ cà rốt chia đôi, niềm vui nhân đôi!') +
        squirrel(350, 220, 1.1, 'Sóc Nâu vui mừng cảm ơn Thỏ Bông.');
    } else {
      inner += rabbit(200, 215, 1.05, true, 'Hai bạn cùng ăn trưa thật ngon miệng!') +
        squirrel(345, 218, 1.05, 'Tình bạn thật ấm áp biết bao!') +
        '<text x="275" y="135" font-size="34" text-anchor="middle">💛</text>' +
        carrot(260, 235, 0.9) + carrot(295, 235, 0.9);
    }
  } else if (storyId === 'rua-con-len-dinh-doi') {
    inner = skyBg(uid, '#7dd3fc', '#e0f2fe') + sun(82, 58) + cloud(350, 38) +
      '<path d="M0 290 Q240 240 560 120 L560 320 L0 320 Z" fill="#4ade80"/>' +
      '<path d="M0 305 Q250 255 560 155 L560 320 L0 320 Z" fill="#22c55e"/>';
    if (frameIdx === 0) {
      inner += turtle(110, 262, 1.05, 'Rùa Con đứng dưới chân đồi, quyết tâm leo lên đỉnh!');
    } else if (frameIdx === 1) {
      inner += turtle(245, 226, 1.05, 'Dốc hơi cao nhưng Rùa Con cứ bước từng bước nhỏ.') +
        '<text x="245" y="180" font-size="24" text-anchor="middle">💦</text>';
    } else if (frameIdx === 2) {
      inner += turtle(365, 184, 1.05, 'Bạn Chim Sâu bay đến cổ vũ Rùa Con!') +
        '<g class="hotspot" data-hint="Chim Sâu hót vang cổ vũ: Cố lên Rùa Con ơi!"><circle cx="315" cy="126" r="14" fill="#38bdf8"/><polygon points="328,124 338,127 328,130" fill="#f59e0b"/></g>';
    } else {
      inner += turtle(470, 128, 1.1, 'Hoan hô! Rùa Con đã lên tới đỉnh đồi rồi!') +
        '<path d="M160 150 A160 110 0 0 1 460 150" stroke="#f472b6" stroke-width="8" fill="none" opacity="0.65"/>' +
        '<path d="M172 150 A148 98 0 0 1 448 150" stroke="#facc15" stroke-width="8" fill="none" opacity="0.65"/>';
    }
  } else if (storyId === 'giot-nuoc-nho-du-lich') {
    if (frameIdx === 0) {
      inner = skyBg(uid, '#bae6fd', '#e0f2fe') + sun(460, 62) +
        '<path d="M0 220 Q140 198 280 220 T560 220 L560 320 L0 320 Z" fill="#0ea5e9"/>' +
        waterDrop(260, 210, 1.1, 'Giọt Nước Nhỏ đang chơi đùa ngoài biển xanh!');
    } else if (frameIdx === 1) {
      inner = skyBg(uid, '#7dd3fc', '#fef08a') + sun(455, 62, 'Nắng ấm giúp Giọt Nước hóa thành hơi bay lên cao!') +
        '<path d="M0 245 Q140 230 280 245 T560 245 L560 320 L0 320 Z" fill="#0284c7"/>' +
        waterDrop(265, 130, 1.0, 'Giọt Nước nhẹ tênh bay lên bầu trời cao!') +
        '<path d="M240 210 Q255 185 245 165 M285 210 Q300 185 290 165" stroke="#ffffff" stroke-width="3" fill="none" stroke-dasharray="6 5"/>';
    } else if (frameIdx === 2) {
      inner = skyBg(uid, '#94a3b8', '#cbd5e1') +
        cloud(170, 72, '#f8fafc', 'Giọt Nước kết bạn với trăm giọt nước khác thành Đám Mây lớn!') +
        cloud(250, 62, '#e2e8f0') +
        waterDrop(280, 185, 0.9, 'Mây nặng rồi, các giọt mưa nhảy dù xuống đất thôi!') +
        '<line x1="210" y1="150" x2="202" y2="185" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="340" y1="145" x2="332" y2="180" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>';
    } else {
      inner = skyBg(uid, '#bae6fd', '#dcfce7') + sun(470, 60) +
        '<path d="M0 230 Q280 205 560 230 L560 320 L0 320 Z" fill="#22c55e"/>' +
        '<g class="hotspot" data-hint="Bông hoa uống nước mưa nên nở rộ thật tươi!"><rect x="275" y="175" width="8" height="65" fill="#15803d"/><circle cx="279" cy="162" r="22" fill="#f472b6"/><circle cx="279" cy="162" r="10" fill="#fde047"/></g>' +
        waterDrop(205, 225, 0.95, 'Giọt Nước tưới mát cho cây hoa rồi chảy về dòng suối!');
    }
  } else if (storyId === 'meo-mun-tim-mu-do') {
    inner = skyBg(uid, '#fef3c7', '#fde68a') +
      '<rect x="0" y="235" width="560" height="85" fill="#d6b48c"/>';
    if (frameIdx === 0) {
      inner += cat(260, 215, 1.1, false, 'Mèo Mun gãi đầu: Mũ đỏ của mình đâu mất rồi?') +
        '<text x="315" y="160" font-size="34" font-weight="800" fill="#dc2626">?</text>';
    } else if (frameIdx === 1) {
      inner += '<rect x="70" y="165" width="160" height="80" rx="12" fill="#fb923c" class="hotspot" data-hint="Chiếc ghế sofa màu cam — không có mũ đỏ dưới gầm ghế!"/>' +
        cat(330, 218, 1.05, false, 'Mèo Mun cúi xuống tìm quanh ghế sofa.');
    } else if (frameIdx === 2) {
      inner += '<rect x="330" y="155" width="140" height="90" rx="12" fill="#93c5fd" class="hotspot" data-hint="A! Chiếc mũ đỏ nằm ngay trên giỏ đồ chơi gọn gàng!"/>' +
        '<path d="M380 155 Q400 125 420 155 Z" fill="#ef4444" class="hotspot" data-hint="Tìm thấy chiếc mũ đỏ rồi!"/>' +
        cat(225, 218, 1.05, false, 'Mèo Mun reo lên khi thấy chiếc mũ đỏ!');
    } else {
      inner += cat(275, 215, 1.15, true, 'Mèo Mun đội mũ đỏ thật bảnh bao và hứa sẽ cất đồ gọn gàng!') +
        '<text x="275" y="110" font-size="28" text-anchor="middle">✨🎩✨</text>';
    }
  } else if (storyId === 'cay-hat-dau-be-na') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(470, 56) +
      '<rect x="0" y="240" width="560" height="80" fill="#a16207"/>';
    const pot = '<polygon points="225,210 335,210 318,280 242,280" fill="#ea580c" class="hotspot" data-hint="Chậu đất nhỏ ấm áp của bé Na!"/>';
    if (frameIdx === 0) {
      inner += pot + '<ellipse cx="280" cy="202" rx="11" ry="7" fill="#fef08a" class="hotspot" data-hint="Hạt đậu nhỏ xíu vừa được gieo vào chậu đất!"/>';
    } else if (frameIdx === 1) {
      inner += pot + '<g class="hotspot" data-hint="Bình tưới nước màu xanh giúp hạt đậu uống nước mỗi sáng!"><rect x="130" y="135" width="60" height="42" rx="8" fill="#0ea5e9"/><line x1="190" y1="150" x2="232" y2="178" stroke="#0284c7" stroke-width="8" stroke-linecap="round"/></g>' +
        '<path d="M280 210 L280 185" stroke="#22c55e" stroke-width="5"/><ellipse cx="270" cy="184" rx="10" ry="5" fill="#4ade80"/>';
    } else if (frameIdx === 2) {
      inner += pot + '<path d="M280 210 L280 128" stroke="#16a34a" stroke-width="7" class="hotspot" data-hint="Cây đậu vươn cao lên đón ánh nắng mặt trời!"/>' +
        '<ellipse cx="256" cy="166" rx="20" ry="10" fill="#22c55e"/><ellipse cx="304" cy="152" rx="20" ry="10" fill="#22c55e"/>';
    } else {
      inner += pot + '<path d="M280 210 L280 96" stroke="#15803d" stroke-width="8"/>' +
        '<ellipse cx="252" cy="160" rx="24" ry="11" fill="#22c55e"/><ellipse cx="308" cy="146" rx="24" ry="11" fill="#22c55e"/>' +
        '<g class="hotspot" data-hint="Bông hoa trắng xinh xắn đã nở trên ngọn cây đậu!"><circle cx="280" cy="88" r="18" fill="#ffffff"/><circle cx="280" cy="88" r="8" fill="#facc15"/></g>';
    }
  } else if (storyId === 'gau-con-chiec-o-cau-vong') {
    const rainy = frameIdx < 3;
    inner = skyBg(uid, rainy ? '#64748b' : '#bae6fd', rainy ? '#cbd5e1' : '#fef9c3') +
      '<path d="M0 240 Q280 225 560 240 L560 320 L0 320 Z" fill="#4ade80"/>';
    const umbrella = (x, y) => `
      <g class="hotspot" data-hint="Chiếc ô cầu vồng rực rỡ che mưa cho mọi người!" transform="translate(${x},${y})">
        <path d="M-58 0 A58 46 0 0 1 58 0 Z" fill="#f43f5e"/>
        <path d="M-30 0 A30 44 0 0 1 30 0 Z" fill="#facc15"/>
        <path d="M-12 0 A12 42 0 0 1 12 0 Z" fill="#38bdf8"/>
        <line x1="0" y1="0" x2="0" y2="62" stroke="#78350f" stroke-width="5"/>
      </g>
    `;
    if (frameIdx === 0) {
      inner += bear(260, 222, 1.05) + umbrella(260, 145) +
        '<line x1="120" y1="70" x2="112" y2="115" stroke="#e0f2fe" stroke-width="3"/><line x1="420" y1="80" x2="412" y2="125" stroke="#e0f2fe" stroke-width="3"/>';
    } else if (frameIdx === 1) {
      inner += bear(200, 222, 1.05) + umbrella(200, 145) +
        rabbit(380, 224, 0.95, false, 'Bạn Thỏ bị ướt mưa đang co ro dưới gốc cây!');
    } else if (frameIdx === 2) {
      inner += bear(230, 222, 1.05, 'Gấu Con che ô cùng Thỏ Bông thật ấm áp!') +
        rabbit(315, 226, 0.95, true, 'Thỏ Bông cười tươi vì không còn bị ướt mưa nữa!') +
        umbrella(272, 138);
    } else {
      inner += sun(470, 58) +
        '<path d="M90 190 A190 130 0 0 1 470 190" stroke="#fb7185" stroke-width="10" fill="none" opacity="0.7"/>' +
        '<path d="M106 190 A174 114 0 0 1 454 190" stroke="#facc15" stroke-width="10" fill="none" opacity="0.7"/>' +
        '<path d="M122 190 A158 98 0 0 1 438 190" stroke="#38bdf8" stroke-width="10" fill="none" opacity="0.7"/>' +
        bear(225, 222, 1.05) + rabbit(330, 224, 0.95, true);
    }
  } else if (storyId === 'chuyen-tau-dem-soc-nau') {
    inner = skyBg(uid, '#1e1b4b', '#312e81') +
      '<circle cx="475" cy="58" r="24" fill="#fef08a" class="hotspot" data-hint="Vầng trăng tròn chiếu sáng con đường tàu chạy!"/>' +
      '<rect x="0" y="250" width="560" height="70" fill="#1e293b"/>';
    if (frameIdx === 0) {
      inner += squirrel(180, 220, 1.1, 'Sóc Nâu háo hức cầm vé lên chuyến tàu gỗ!') +
        '<rect x="290" y="175" width="160" height="78" rx="14" fill="#ef4444" class="hotspot" data-hint="Đoàn tàu đỏ rực sẵn sàng khởi hành!"/>';
    } else if (frameIdx === 1) {
      inner += '<rect x="130" y="168" width="290" height="84" rx="16" fill="#3b82f6" class="hotspot" data-hint="Toa tàu lướt qua khu rừng thông lấp lánh sao!"/>' +
        '<rect x="175" y="186" width="58" height="36" rx="8" fill="#fef08a"/>' +
        '<rect x="260" y="186" width="58" height="36" rx="8" fill="#fef08a"/>' +
        squirrel(204, 212, 0.65);
    } else if (frameIdx === 2) {
      inner += '<circle cx="150" cy="120" r="10" fill="#fde047"/><circle cx="380" cy="110" r="12" fill="#fde047"/>' +
        '<rect x="150" y="172" width="260" height="80" rx="16" fill="#8b5cf6" class="hotspot" data-hint="Đàn đom đóm bay quanh cửa sổ toa tàu chào Sóc Nâu!"/>' +
        squirrel(280, 210, 0.8);
    } else {
      inner += '<rect x="110" y="165" width="110" height="88" rx="12" fill="#f59e0b" class="hotspot" data-hint="Ngôi nhà ấm áp của bà ngoại Sóc!"/>' +
        '<polygon points="98,168 165,118 232,168" fill="#dc2626"/>' +
        squirrel(320, 222, 1.1, 'Sóc Nâu đã đến nhà bà ngoại an toàn và vui vẻ!');
    }
  } else {
    // bua-tiec-sinh-nhat-trong-rung
    inner = skyBg(uid, '#bae6fd', '#fef3c7') + sun(80, 56) +
      '<path d="M0 235 Q280 215 560 235 L560 320 L0 320 Z" fill="#4ade80"/>';
    if (frameIdx === 0) {
      inner += bear(265, 220, 1.1, 'Hôm nay là sinh nhật Gấu Con, các bạn đang chuẩn bị bất ngờ!') +
        '<text x="265" y="135" font-size="30" text-anchor="middle">🎈🎉</text>';
    } else if (frameIdx === 1) {
      inner += rabbit(185, 220, 1.0, true, 'Thỏ Bông mang hoa tươi đến trang trí!') +
        squirrel(365, 220, 1.0, 'Sóc Nâu mang bánh kem mật ong thơm lừng!') +
        '<rect x="245" y="196" width="70" height="44" rx="10" fill="#fbcfe8" class="hotspot" data-hint="Chiếc bánh sinh nhật dâu tây thật ngon!"/>';
    } else if (frameIdx === 2) {
      inner += bear(280, 220, 1.05, 'Gấu Con thổi nến ước một điều ước thật đẹp!') +
        '<rect x="240" y="232" width="80" height="36" rx="8" fill="#f472b6"/>' +
        '<rect x="276" y="212" width="8" height="20" fill="#facc15"/>' +
        '<circle cx="280" cy="206" r="6" fill="#f97316"/>';
    } else {
      inner += bear(185, 220, 0.95) + rabbit(285, 220, 0.95, true) + squirrel(380, 220, 0.95) +
        '<text x="285" y="120" font-size="32" text-anchor="middle">🎂🎉💛</text>';
    }
  }

  return `<svg viewBox="0 0 560 320" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
