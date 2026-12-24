// Markajul Uloom money receipt
// Install: npm i html-to-image jspdf
import { useEffect, useRef } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FONT_CSS, LOGO, CALLIGRAPHY } from '../assets/fonts/receipts-assets';

const W = 1060, H = 540;              // design size
const PDF_W = 210, PDF_H = (210 * H) / W; // mm

const BN = '০১২৩৪৫৬৭৮৯';
const WORDS = ('শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ ' +
  'বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ ' +
  'চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ' +
  'ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি ' +
  'আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই').split(' ');

export function amountInWords(n) {
  n = Math.floor(Number(n) || 0);
  if (n === 0) return WORDS[0];
  const out = [];
  if (n >= 10000000) { out.push(amountInWords(Math.floor(n / 10000000)), 'কোটি'); n %= 10000000; }
  for (const [size, name] of [[100000, 'লক্ষ'], [1000, 'হাজার'], [100, 'শত']]) {
    if (n >= size) { out.push(WORDS[Math.floor(n / size)], name); n %= size; }
  }
  if (n) out.push(WORDS[n]);
  return out.join(' ');
}

const bnNum = (v) => String(v).replace(/\d/g, (d) => BN[d]);
const money = (v) => (v === '' || v == null || Number(v) === 0 ? '' : bnNum(Number(v).toLocaleString('en-IN')));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// static text: x = left, y = vertical centre, w = exact width
const t = (x, y, w, text, size, cls = '', extra = '') =>
  `<div class="t ${cls}" data-w="${w}" style="left:${x}px;top:${y - size}px;font-size:${size}px;line-height:${size * 2}px;${extra}">${text}</div>`;
// dynamic value: shrinks if longer than max
const v = (x, y, max, text, size = 22, center = false) =>
  `<div class="val" data-max="${max}" style="left:${x}px;top:${y - size}px;width:${max}px;font-size:${size}px;line-height:${size * 2}px;text-align:${center ? 'center' : 'left'}"><span>${esc(text)}</span></div>`;
const dots = (x1, x2, y) => `<div class="dots" style="left:${x1}px;width:${x2 - x1}px;top:${y}px"></div>`;
const box = (x, y, w, h, dashed) => `<div class="box" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${dashed ? 'border-style:dashed' : ''}"></div>`;

const CSS = `
.rc{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#dce9dd;color:#1f2421;font-family:RcBn,RcEn,sans-serif;letter-spacing:0}
.rc *{box-sizing:border-box;margin:0;padding:0}
.rc .t,.rc .val{position:absolute;white-space:nowrap;transform-origin:left center}
.rc .en{font-family:RcEn,RcBn,sans-serif}
.rc .ar{font-family:RcAr,serif;direction:rtl}
.rc .b{font-weight:700}
.rc .val{color:#10165c;font-weight:600}
.rc .val span{display:inline-block;transform-origin:left center}
.rc .dots{position:absolute;border-top:2px dotted #4a504c}
.rc .box{position:absolute;background:#fbfdfb;border:1.5px solid #6d746f}
.rc img{position:absolute;display:block}
`;

function template(d) {
  const fees = d.fees || {};
  const f = {
    admission: fees.admission ?? d.admission_fee,
    food: fees.food ?? d.food_allowance,
    dimKhas: fees.dimKhas ?? d.egg_khash_expense,
    salary: fees.salary ?? d.fee_amount,
    misc: fees.misc ?? d.miscellaneous_expense,
  };
  const total = d.total ?? Object.values(f).reduce((s, x) => s + (Number(x) || 0), 0);
  const words = d.inWords || (Number(total) ? amountInWords(total) + ' টাকা মাত্র' : '');
  return `
  <img src="${LOGO}" style="left:22px;top:38px;width:138px;height:138px">
  <img src="${LOGO}" style="left:350px;top:170px;width:330px;height:330px;opacity:.08">
  <img src="${CALLIGRAPHY}" style="left:160px;top:30px;width:592px;height:70px">
  ${t(167, 127, 580, 'মারকাযুল উলূম আল ইসলামিয়া ঢাকা', 34, 'b', 'color:#76184f')}
  ${t(166, 168, 578, 'Markajul Uloom Al Islamia Dhaka', 33, 'en b', 'color:#1d5a32')}
  ${t(300, 206, 338, 'সিদ্ধিরগঞ্জ হাউজিং, সিদ্ধিরগঞ্জ, নারায়ণগঞ্জ।', 19)}

  ${t(767, 58, 52, 'Re No.', 18, 'en')}
  ${box(824, 28, 176, 54)}
  ${v(830, 56, 164, d.receiptNo, 34, true).replace('class="val"', 'class="val en" data-no="1"')}
  ${dots(776, 942, 108)}${t(944, 108, 52, 'التاريخ:', 19, 'ar')}
  ${t(759, 163, 62, 'Date&nbsp; :', 19, 'en')}${dots(824, 996, 162)}${v(832, 147, 162, d.date, 19)}
  ${t(762, 212, 58, 'Month:', 19, 'en')}${dots(824, 996, 208)}${v(832, 193, 162, d.month, 19)}

  ${t(17, 250, 105, 'নাম/<span class="en">Name</span>', 21)}${t(200, 250, 7, ':', 21, 'en')}${dots(213, 910, 259)}
  ${v(225, 242, 675, d.name)}${t(912, 258, 70, 'الاسم :', 22, 'ar')}
  ${t(17, 304, 155, 'ঠিকানা/<span class="en">Address</span>', 21)}${t(201, 304, 7, ':', 21, 'en')}${dots(213, 906, 311)}
  ${v(225, 294, 672, d.address)}${t(910, 307, 75, 'العنوان :', 22, 'ar')}

  ${t(19, 360, 188, 'বাবদ/<span class="en"> Kind of Donation :</span>', 20)}
  ${t(213, 360, 59, 'ভর্তি ফি', 20)}${box(277, 345, 70, 30)}${v(279, 360, 66, money(f.admission), 19, true)}
  ${t(354, 360, 60, 'খোরাকী', 20)}${box(419, 344, 70, 30)}${v(421, 359, 66, money(f.food), 19, true)}
  ${t(496, 359, 63, 'ডিম/খাস', 20)}${box(564, 344, 83, 30)}${v(566, 359, 79, money(f.dimKhas), 19, true)}
  ${t(655, 359, 40, 'বেতন', 20)}${box(699, 345, 83, 30)}${v(701, 360, 79, money(f.salary), 19, true)}
  ${t(790, 360, 40, 'বিবিধ', 20)}${box(834, 346, 75, 30)}${v(836, 361, 71, money(f.misc), 19, true)}
  ${t(912, 362, 70, 'النوعية :', 22, 'ar')}

  ${t(22, 413, 188, 'মোট টাকা/<span class="en">Total Taka :</span>', 20)}
  ${box(217, 395, 138, 37, true)}${v(220, 413, 132, money(total) && money(total) + '/-', 22, true)}
  ${t(365, 411, 129, 'কথায়/<span class="en"> In Word:</span>', 20)}${dots(501, 900, 419)}
  ${v(510, 403, 386, words, 20)}${t(904, 416, 80, 'بالحروف:', 22, 'ar')}

  ${t(79, 497, 76, 'আদায়কারী/', 17)}${t(156, 497, 60, 'المستلم', 20, 'ar')}
  ${t(270, 493, 510, 'মোবা: ০১৯৩০-৩৭৩৫৩১ (বিকাশ), ০১৯১৮-৩৬২৮১৬ (নগদ/বিকাশ/রকেট)', 18)}
  ${t(833, 492, 72, 'পরিচালক/', 17)}${t(908, 490, 38, 'المدير', 20, 'ar')}

  <div style="position:absolute;left:1003px;top:0;width:57px;height:${H}px;background:#3b446f"></div>
  ${t(0, 0, 468, 'Markajul Uloom Al Islamia Dhaka', 25, 'en b side', 'color:#fff')}
  `;
}

export async function createReceiptElement(data) {
  if (!document.getElementById('rc-style')) {
    const s = document.createElement('style');
    s.id = 'rc-style';
    s.textContent = FONT_CSS + CSS;
    document.head.appendChild(s);
  }
  await Promise.all(['400 20px RcBn', '600 20px RcBn', '700 20px RcBn', '400 20px RcEn', '700 20px RcEn', '400 20px RcAr']
    .map((f) => document.fonts.load(f, f.includes('RcAr') ? 'ا' : f.includes('RcBn') ? 'ক' : 'a')));
  const el = document.createElement('div');
  el.className = 'rc';
  el.innerHTML = template(data);
  return el;
}

// call after the element is in the DOM
export function fitReceipt(el) {
  el.querySelectorAll('.t').forEach((n) => {
    const s = Number(n.dataset.w) / n.offsetWidth;
    if (n.classList.contains('side')) {
      n.style.transformOrigin = '0 0';
      n.style.left = '1056px'; n.style.top = '34px';
      n.style.transform = `rotate(90deg) scaleX(${s})`;
    } else n.style.transform = `scaleX(${s})`;
  });
  el.querySelectorAll('.val').forEach((n) => {
    const span = n.firstElementChild;
    const s = Math.min(1, Number(n.dataset.max) / span.offsetWidth);
    span.style.transformOrigin = 'left center';
    if (s < 1) span.style.transform = `scale(${s})`;
  });
}

// Live preview used by the payment page. The same receipt template powers preview,
// browser printing, and PDF download so the paper layout stays consistent.
export function ReceiptPreview({ data }) {
  const host = useRef(null);
  useEffect(() => {
    let active = true;
    let el;
    createReceiptElement(data).then((node) => {
      if (!active) return;
      el = node;
      host.current?.replaceChildren(node);
      fitReceipt(node);
      const resize = () => {
        if (!host.current) return;
        node.style.transformOrigin = 'top left';
        node.style.transform = `scale(${host.current.clientWidth / W})`;
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host.current);
      node._receiptResizeObserver = observer;
    });
    return () => { active = false; el?._receiptResizeObserver?.disconnect(); el?.remove(); };
  }, [data]);
  return <div className="overflow-auto rounded-lg border border-slate-200 bg-white p-3">
    <div ref={host} style={{ width: 'min(100%, 1060px)', aspectRatio: '1060 / 540' }} />
  </div>;
}

export async function printReceipt(data) {
  const el = await createReceiptElement(data);
  const holder = document.createElement('div');
  holder.appendChild(el);
  document.body.appendChild(holder);
  try {
    fitReceipt(el);
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write(`<!doctype html><meta charset="utf-8"><style>${FONT_CSS}${CSS}@page{size:210mm ${PDF_H}mm;margin:0}html,body{margin:0;width:210mm;height:${PDF_H}mm}.rc{transform-origin:top left;transform:scale(${210 / (W * 25.4 / 96)});}</style>`);
    doc.close();
    doc.body.appendChild(el.cloneNode(true));
    await new Promise((resolve) => setTimeout(resolve, 250));
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 1000);
  } finally { holder.remove(); }
}

export async function downloadReceipt(data) {
  const el = await createReceiptElement(data);
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-10000px;top:0';
  holder.appendChild(el);
  document.body.appendChild(holder);
  try {
    fitReceipt(el);
    const opts = { width: W, height: H, pixelRatio: 3, fontEmbedCSS: FONT_CSS };
    await toPng(el, opts); // first pass warms up fonts/images (Safari)
    const png = await toPng(el, opts);
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [PDF_W, PDF_H] });
    pdf.addImage(png, 'PNG', 0, 0, PDF_W, PDF_H, undefined, 'FAST');
    pdf.save(`receipt-${data.receiptNo || 'blank'}.pdf`);
  } finally {
    holder.remove();
  }
}
