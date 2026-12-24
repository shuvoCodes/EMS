import { useEffect } from "react";
import { createPortal } from "react-dom";
import logo from "./logo.png";
import calligraphy from "./calligraphy.png";

// Sob maap preview image er pixel (661 x 934) e; ZOOM diye thik A4 hoy
const ZOOM = 794 / 661;
const WIDTHS = [94, 46, 69, 60, 64, 68, 55, 50, 64];
const NAVY = "#3e4b7a";
const FONT = "'Noto Sans Bengali', 'Hind Siliguri', sans-serif";
const LATIN = "Arial, 'Liberation Sans', sans-serif";

const money = (v) => Number(v || 0).toLocaleString("bn-BD");

export default function StatementPad({ data = {}, onClose }) {
  const { title, no, meta = {}, columns = [], rows = [], summary = {}, words, sections = [] } = data;
  const align = (c) => (c.money ? "text-right" : "text-left");
  const cell = "h-[22px] border border-[#6f8578] px-[5px] py-0 leading-[16px]";
  const firstTotal = columns.findIndex((c) => c.total);

  // print er somoy app er baki ongsho lukiye rakhe
  useEffect(() => {
    const root = document.getElementById("root");
    root?.classList.add("print:hidden");
    return () => root?.classList.remove("print:hidden");
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[1400] overflow-auto bg-gray-300 py-4 text-black [-webkit-print-color-adjust:exact] [print-color-adjust:exact] print:static print:overflow-visible print:bg-transparent print:py-0">
      <style>{"@page { size: A4 portrait; margin: 0; } @media print { html, body { margin: 0; padding: 0; background: #e3f0e3; } }"}</style>

      <div className="mx-auto mb-3 flex w-[210mm] justify-end gap-2 print:hidden">
        {onClose && <button onClick={onClose} className="rounded bg-white px-4 py-2">Close</button>}
        <button onClick={() => window.print()} className="rounded bg-[#3e4b7a] px-4 py-2 text-white">
          Print / Download PDF
        </button>
      </div>

      <div
        className="relative mx-auto min-h-[934px] w-[661px] bg-[#e3f0e3] text-[13px] leading-normal print:static print:mx-0"
        style={{ zoom: ZOOM, fontFamily: FONT }}
      >
        <img src={logo} alt="" className="pointer-events-none absolute left-[148px] top-[330px] w-[332px] opacity-[0.08] print:fixed" />

        <div className="absolute inset-y-0 right-0 flex w-[41px] items-center justify-center print:fixed" style={{ background: NAVY }}>
          <span className="whitespace-nowrap text-[19px] font-bold text-white [writing-mode:vertical-rl]" style={{ fontFamily: LATIN }}>
            Markajul Uloom Al Islamia Dhaka
          </span>
        </div>

        <table className="relative w-[620px] border-collapse">
          <thead>
            <tr>
              <td className="pb-0 pl-[28px] pr-[22px] pt-[22px]">
                <header className="relative h-[131px] border-b" style={{ borderColor: NAVY }}>
                  <img src={logo} alt="logo" className="absolute left-0 top-[11px] w-[86px]" />
                  <img src={calligraphy} alt="مركز العلوم الإسلامية" className="absolute left-[149px] top-[2px] h-[42px] w-[366px] object-contain" />
                  <div className="absolute left-[72px] top-[50px] w-[520px] whitespace-nowrap text-center">
                    <div className=" text-[26px] font-bold leading-[29px] text-[#7a1f4f]">মারকাযুল উলূম আল ইসলামিয়া ঢাকা</div>
                    <div className="text-[20px] font-bold leading-[27px] text-[#2e6b3a]" style={{ fontFamily: LATIN }}>
                      Markajul Uloom Al Islamia Dhaka
                    </div>
                    <p className="text-[13.5px] leading-[19px]">সিদ্ধিরগঞ্জ হাউজিং, সিদ্ধিরগঞ্জ, নারায়ণগঞ্জ।</p>
                  </div>
                </header>
              </td>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="pl-[28px] pr-[22px] pt-[7px] align-top">
                <div className="flex h-[24px] items-center justify-between">
                  <h3 className="text-[15px] font-bold" style={{ color: NAVY }}>{title}</h3>
                  {no && (
                    <div className="flex items-center gap-[4px]">
                      নং:
                      <span className="h-[21px] min-w-[68px] border border-gray-600 bg-white px-[6px] text-center font-bold leading-[19px]">{no}</span>
                    </div>
                  )}
                </div>

                <div className="mt-[4px] grid grid-cols-2 gap-x-[25px]">
                  {Object.entries(meta).map(([k, v]) => (
                    <div key={k} className="h-[24px] border-b border-dotted border-gray-600 leading-[22px]">
                      <b>{k}:</b> {v}
                    </div>
                  ))}
                </div>

                {columns.length > 0 && (
                  <table className="mt-[13px] w-full table-fixed border-collapse text-[10px]">
                    {columns.length === WIDTHS.length && (
                      <colgroup>
                        {WIDTHS.map((w, i) => <col key={i} style={{ width: w }} />)}
                      </colgroup>
                    )}
                    <thead>
                      <tr className="text-white" style={{ background: NAVY }}>
                        {columns.map((c) => <th key={c.key} className={`${cell} text-center`}>{c.label}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i} className="break-inside-avoid bg-[#f1f8f1]">
                          {columns.map((c) => (
                            <td key={c.key} className={`${cell} ${align(c)}`}>
                              {c.money ? money(r[c.key]) : r[c.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {firstTotal >= 0 && (
                        <tr className="break-inside-avoid bg-white font-bold">
                          {firstTotal > 0 && <td colSpan={firstTotal} className={`${cell} text-left`}>সর্বমোট</td>}
                          {columns.slice(firstTotal).map((c) => (
                            <td key={c.key} className={`${cell} ${align(c)}`}>
                              {c.total && money(rows.reduce((s, r) => s + Number(r[c.key] || 0), 0))}
                            </td>
                          ))}
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}

                {sections.map(({ heading, head, rows: items }) => (
                  <section key={heading} className="mt-[13px] text-[10px]">
                    <h4 className="mb-[3px] break-after-avoid text-[13px] font-bold" style={{ color: NAVY }}>{heading}</h4>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="text-white" style={{ background: NAVY }}>
                          {head.map((h) => <th key={h} className={`${cell} text-center`}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((r, i) => (
                          <tr key={i} className="break-inside-avoid bg-[#f1f8f1]">
                            {r.map((c, j) => <td key={j} className={cell}>{c}</td>)}
                          </tr>
                        ))}
                        {!items.length && <tr><td colSpan={head.length} className={cell}>কোনো তথ্য নেই।</td></tr>}
                      </tbody>
                    </table>
                  </section>
                ))}

                <div className="mt-[13px] break-inside-avoid">
                  <div className="flex flex-wrap items-center gap-x-[11px] gap-y-[6px]">
                    {Object.entries(summary).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-[4px]">
                        <b>{k}:</b>
                        <span className="h-[21px] min-w-[61px] border border-dashed border-gray-600 bg-white px-[12px] text-center font-bold leading-[19px]">{v}</span>
                      </div>
                    ))}
                  </div>
                  {words && <p className="mt-[5px]"><b>কথায়:</b> {words}</p>}
                </div>
              </td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td><div className="h-[60px]" /></td>
            </tr>
          </tfoot>
        </table>

        <footer className="absolute bottom-[26px] left-[28px] flex w-[570px] items-start justify-between text-center text-[11px] print:fixed">
          <div className="w-[108px] border-t border-dotted border-gray-700 text-[#7a1f4f]">
            আদায়কারী/<span className="text-[15px]">المستلم</span>
          </div>
          <div className="whitespace-nowrap pt-[5px] text-[10px]">
            মোবা: ০১৯৩০-৩৭৩৫৩১ (বিকাশ), ০১৯১৮-৩৬২৮১৬ (নগদ/বিকাশ/রকেট)
          </div>
          <div className="w-[107px] border-t border-dotted border-gray-700 text-[#7a1f4f]">
            পরিচালক/<span className="text-[15px]">المدير</span>
          </div>
        </footer>
      </div>
    </div>,
    document.body
  );
}