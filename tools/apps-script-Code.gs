/**
 * 위뉴 홈페이지 상담신청 접수 (Google Apps Script 웹 앱)
 * - 접수 내용을 이 스프레드시트의 '상담신청' 시트에 쌓고, NOTIFY_EMAIL 로 알림 메일을 보냅니다.
 */
const NOTIFY_EMAIL = '';            // 비우면 스크립트 소유자(구글 계정) 메일로 발송
const SHEET_ID = '1WU_qo9bLqfxkqpxy5vKXUer8MVwmnrjQGcnGPbL4WBY';   // 접수 시트(위뉴 홈페이지 상담신청)
const SHEET_NAME = '상담신청';
const KINDS = ['분양대행', '시장조사·분양성 검토', '입주관리·입주촉진', '미분양 판매'];
const HEAD = ['접수일시', '의뢰 분야', '회사명', '담당자', '연락처', '이메일', '사업지 위치', '공급 규모', '분양 예정 시기', '진행 단계', '문의 내용', '처리 상태', '메모'];

function out_(ok, message) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}
function v_(p, k, max) {
  let s = String((p && p[k]) || '').replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (s.length > max) return null;
  if (/^[=+\-@]/.test(s)) s = "'" + s;          // 시트 수식 주입 방지
  return s;
}
function line_(s) { return s.replace(/\s+/g, ' ').trim(); }

function sheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME, 0);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#0a0c10').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, HEAD.length, 140); sh.setColumnWidth(11, 360);
  }
  return sh;
}

function doGet() { return out_(true, 'WENEW inquiry endpoint'); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    if (p.hp) return out_(true, '접수되었습니다.');                       // 봇 숨김칸
    if (Number(p.t) > 0 && Number(p.t) < 3000) return out_(true, '접수되었습니다.');

    const f = {
      kind: v_(p, 'kind', 200), company: v_(p, 'company', 100), name: v_(p, 'name', 50), phone: v_(p, 'phone', 30),
      email: v_(p, 'email', 100), site: v_(p, 'site', 200), size: v_(p, 'size', 100), when: v_(p, 'when', 30),
      stage: v_(p, 'stage', 30), msg: v_(p, 'msg', 3000)
    };
    for (const k in f) if (f[k] === null) return out_(false, '입력 내용이 너무 깁니다. 줄여서 다시 보내 주세요.');
    ['kind','company','name','phone','email','site','size','when','stage'].forEach(k => f[k] = line_(f[k]));
    if (!f.company || !f.name || !f.phone) return out_(false, '회사명, 담당자명, 연락처를 입력해 주세요.');
    if (!/^'?[0-9+\-\s().]{8,30}$/.test(f.phone) || f.phone.replace(/\D/g, '').length < 8) return out_(false, '연락처를 정확히 입력해 주세요.');
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return out_(false, '이메일 주소를 정확히 입력해 주세요.');
    if (p.agree !== '1') return out_(false, '개인정보 수집·이용에 동의해 주세요.');
    f.kind = f.kind.split(',').map(s => s.trim()).filter((s, i, a) => KINDS.indexOf(s) > -1 && a.indexOf(s) === i).join(', ');

    // 같은 연락처 60초 내 중복 접수 제한
    const cache = CacheService.getScriptCache(), key = 'p' + f.phone.replace(/\D/g, '');
    if (cache.get(key)) return out_(false, '잠시 후 다시 시도해 주세요.');

    lock.waitLock(20000);
    const now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    sheet_().appendRow([now, f.kind || '-', f.company, f.name, f.phone, f.email, f.site, f.size, f.when, f.stage, f.msg, '접수', '']);
    lock.releaseLock();
    cache.put(key, '1', 60);

    try {
      const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
      const rows = [['의뢰 분야', f.kind || '-'], ['회사명', f.company], ['담당자', f.name], ['연락처', f.phone], ['이메일', f.email || '-'],
        ['사업지 위치', f.site || '-'], ['공급 규모', f.size || '-'], ['분양 예정 시기', f.when || '-'], ['진행 단계', f.stage || '-']];
      const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const html = '<div style="font-family:sans-serif;font-size:14px;line-height:1.7">'
        + rows.map(r => '<b>■ ' + r[0] + '</b> : ' + esc(r[1])).join('<br>')
        + '<br><br><b>■ 문의 내용</b><br>' + esc(f.msg || '-').replace(/\n/g, '<br>')
        + '<br><br><a href="' + SpreadsheetApp.openById(SHEET_ID).getUrl() + '">접수 시트 열기</a></div>';
      MailApp.sendEmail({ to: to, subject: '[홈페이지 상담신청] ' + f.company + ' / ' + f.name, htmlBody: html, replyTo: f.email || undefined, name: '위뉴 홈페이지' });
    } catch (err) { }

    return out_(true, '접수되었습니다.');
  } catch (err) {
    try { lock.releaseLock(); } catch (e2) { }
    return out_(false, '접수 중 오류가 발생했습니다. 031-8027-3892로 연락 주세요.');
  }
}

/** 최초 1회 실행: 권한 승인 + 시트 머리글 생성 확인 */
function setup() { sheet_(); return SpreadsheetApp.openById(SHEET_ID).getUrl(); }
