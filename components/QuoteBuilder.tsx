"use client";

import { useEffect, useRef, useState } from "react";
import { company } from "@/lib/content";

type Item = { id: string; name: string; qty: string; price: string };

const won = (n: number) => n.toLocaleString("ko-KR");
const num = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export function QuoteBuilder() {
  const idRef = useRef(4);
  const [items, setItems] = useState<Item[]>([
    { id: "r1", name: "", qty: "1", price: "" },
    { id: "r2", name: "", qty: "1", price: "" },
    { id: "r3", name: "", qty: "1", price: "" },
  ]);

  const [receiver, setReceiver] = useState({
    company: "",
    manager: "",
    phone: "",
  });
  const [event, setEvent] = useState({ name: "", date: "", place: "" });
  const [bizNo, setBizNo] = useState("");
  const [note, setNote] = useState("");
  const [validity, setValidity] = useState("견적일로부터 30일");
  const [quoteDate, setQuoteDate] = useState("");
  const [quoteNo, setQuoteNo] = useState("");
  const [vatIncluded, setVatIncluded] = useState(false);

  // 오늘 날짜 자동 (SSR 불일치 방지 위해 마운트 후 설정)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const d = new Date();
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      setQuoteDate(`${yyyy}-${mm}-${dd}`);
      setQuoteNo(`Q-${yyyy}${mm}${dd}`);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const filledItems = items.filter((it) => it.name.trim() || num(it.price) > 0);
  const supply = filledItems.reduce(
    (sum, it) => sum + num(it.qty) * num(it.price),
    0,
  );
  const vat = vatIncluded
    ? Math.round((supply * 10) / 110)
    : Math.round(supply * 0.1);
  const supplyExVat = vatIncluded ? supply - vat : supply;
  const total = vatIncluded ? supply : supply + vat;

  function updateItem(id: string, patch: Partial<Item>) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
  }
  function addItem() {
    setItems((prev) => [
      ...prev,
      { id: `r${idRef.current++}`, name: "", qty: "1", price: "" },
    ]);
  }
  function removeItem(id: string) {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((it) => it.id !== id) : prev,
    );
  }

  const rows = filledItems.length
    ? filledItems
    : [{ id: "e", name: "", qty: "", price: "" }];

  return (
    <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] print:block">
      {/* ── 입력 폼 (인쇄 제외) ── */}
      <div className="no-print flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">견적서 작성</h2>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gold-deep"
          >
            PDF로 저장 / 인쇄
          </button>
        </div>

        <Field label="공급받는자 (상호)">
          <input
            className="form-input"
            value={receiver.company}
            onChange={(e) =>
              setReceiver({ ...receiver, company: e.target.value })
            }
            placeholder="○○ 주식회사"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="담당자">
            <input
              className="form-input"
              value={receiver.manager}
              onChange={(e) =>
                setReceiver({ ...receiver, manager: e.target.value })
              }
              placeholder="홍길동"
            />
          </Field>
          <Field label="연락처">
            <input
              className="form-input"
              value={receiver.phone}
              onChange={(e) =>
                setReceiver({ ...receiver, phone: e.target.value })
              }
              placeholder="010-0000-0000"
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="견적일자">
            <input
              type="date"
              className="form-input"
              value={quoteDate}
              onChange={(e) => setQuoteDate(e.target.value)}
            />
          </Field>
          <Field label="견적번호">
            <input
              className="form-input"
              value={quoteNo}
              onChange={(e) => setQuoteNo(e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field label="행사명">
            <input
              className="form-input"
              value={event.name}
              onChange={(e) => setEvent({ ...event, name: e.target.value })}
              placeholder="(선택)"
            />
          </Field>
          <Field label="행사일">
            <input
              className="form-input"
              value={event.date}
              onChange={(e) => setEvent({ ...event, date: e.target.value })}
              placeholder="(선택)"
            />
          </Field>
          <Field label="장소">
            <input
              className="form-input"
              value={event.place}
              onChange={(e) => setEvent({ ...event, place: e.target.value })}
              placeholder="(선택)"
            />
          </Field>
        </div>

        <Field label="공급자 사업자등록번호">
          <input
            className="form-input"
            value={bizNo}
            onChange={(e) => setBizNo(e.target.value)}
            placeholder="000-00-00000 (선택)"
          />
        </Field>

        {/* 항목 */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-[0.16em] text-faint uppercase">
              품목
            </span>
            <button
              type="button"
              onClick={addItem}
              className="rounded-sm border border-line-strong px-3 py-1.5 text-xs transition-colors hover:border-gold hover:text-gold"
            >
              + 항목 추가
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {items.map((it) => (
              <div key={it.id} className="flex items-center gap-2">
                <input
                  className="form-input flex-1"
                  value={it.name}
                  onChange={(e) => updateItem(it.id, { name: e.target.value })}
                  placeholder="품목명"
                />
                <input
                  className="form-input w-16 text-right"
                  value={it.qty}
                  onChange={(e) => updateItem(it.id, { qty: e.target.value })}
                  placeholder="수량"
                  inputMode="numeric"
                />
                <input
                  className="form-input w-28 text-right"
                  value={it.price}
                  onChange={(e) => updateItem(it.id, { price: e.target.value })}
                  placeholder="단가"
                  inputMode="numeric"
                />
                <button
                  type="button"
                  onClick={() => removeItem(it.id)}
                  className="shrink-0 rounded-sm border border-line px-2.5 py-2 text-xs text-muted transition-colors hover:border-red-400 hover:text-red-500"
                  aria-label="항목 삭제"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={vatIncluded}
            onChange={(e) => setVatIncluded(e.target.checked)}
          />
          단가에 부가세(VAT) 포함
        </label>

        <div className="grid grid-cols-2 gap-4">
          <Field label="유효기간">
            <input
              className="form-input"
              value={validity}
              onChange={(e) => setValidity(e.target.value)}
            />
          </Field>
        </div>
        <Field label="비고">
          <textarea
            className="form-input resize-none"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="특이사항, 조건 등"
          />
        </Field>
      </div>

      {/* ── 견적서 미리보기 / 인쇄 영역 (모던·미니멀) ── */}
      <div className="quote-doc rounded-2xl border border-line bg-white p-9 text-[#16181d] md:p-14">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[0.62rem] font-semibold tracking-[0.4em] text-[#6b7280]">
              QUOTATION
            </div>
            <h1 className="mt-2 text-[2.6rem] font-bold leading-none tracking-tight">
              견적서
            </h1>
          </div>
          <div className="mt-1 text-right text-xs leading-6 text-[#4b5563]">
            <div>
              No.&nbsp;<span className="text-[#16181d]">{quoteNo || "—"}</span>
            </div>
            <div>
              Date&nbsp;<span className="text-[#16181d]">{quoteDate || "—"}</span>
            </div>
          </div>
        </div>

        {/* From / To */}
        <div className="mt-11 grid gap-10 sm:grid-cols-2">
          <div>
            <div className="text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-[#6b7280]">
              To
            </div>
            <div className="mt-2.5 text-lg font-semibold">
              {receiver.company || "○○○"}
              <span className="ml-1 text-sm font-normal text-[#4b5563]">
                귀하
              </span>
            </div>
            <div className="mt-2 flex flex-col gap-0.5 text-sm text-[#374151]">
              {receiver.manager && <div>담당 {receiver.manager}</div>}
              {receiver.phone && <div>{receiver.phone}</div>}
            </div>
          </div>
          <div>
            <div className="text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-[#6b7280]">
              From
            </div>
            <div className="mt-2.5 text-lg font-semibold">{company.nameKo}</div>
            <div className="mt-2 flex flex-col gap-0.5 text-sm text-[#374151]">
              <div>대표 {company.ceo}</div>
              {bizNo && <div>사업자등록번호 {bizNo}</div>}
              <div>{company.address}</div>
              <div>{company.phone}</div>
            </div>
          </div>
        </div>

        {(event.name || event.date || event.place) && (
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-1.5 border-t border-[#d7dbe0] pt-6 text-sm text-[#374151]">
            {event.name && (
              <span>
                <span className="text-[#6b7280]">행사명</span> {event.name}
              </span>
            )}
            {event.date && (
              <span>
                <span className="text-[#6b7280]">행사일</span> {event.date}
              </span>
            )}
            {event.place && (
              <span>
                <span className="text-[#6b7280]">장소</span> {event.place}
              </span>
            )}
          </div>
        )}

        {/* Total banner */}
        <div className="mt-9 flex items-baseline justify-between border-y border-[#16181d] py-5">
          <span className="text-sm font-medium text-[#374151]">
            합계금액 <span className="text-[#6b7280]">(VAT 포함)</span>
          </span>
          <span className="text-[2rem] font-bold leading-none tracking-tight text-[#0d1b2e]">
            {"₩"}
            {won(total)}
          </span>
        </div>

        {/* Line items */}
        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b border-[#16181d] text-[0.72rem] uppercase tracking-wider text-[#6b7280]">
              <th className="pb-3 text-left font-semibold">품목</th>
              <th className="w-16 pb-3 text-right font-semibold">수량</th>
              <th className="w-28 pb-3 text-right font-semibold">단가</th>
              <th className="w-32 pb-3 text-right font-semibold">금액</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((it) => (
              <tr key={it.id} className="border-b border-[#d7dbe0]">
                <td className="py-3.5 pr-3">{it.name || " "}</td>
                <td className="py-3.5 text-right text-[#374151]">
                  {it.qty ? won(num(it.qty)) : ""}
                </td>
                <td className="py-3.5 text-right text-[#374151]">
                  {it.price ? won(num(it.price)) : ""}
                </td>
                <td className="py-3.5 text-right font-medium">
                  {it.name || it.price ? won(num(it.qty) * num(it.price)) : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-6 flex justify-end">
          <div className="flex w-full max-w-[260px] flex-col gap-2.5 text-sm">
            <div className="flex justify-between text-[#374151]">
              <span>공급가액</span>
              <span className="text-[#16181d]">{won(supplyExVat)}</span>
            </div>
            <div className="flex justify-between text-[#374151]">
              <span>부가세 (10%)</span>
              <span className="text-[#16181d]">{won(vat)}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t border-[#16181d] pt-3">
              <span className="text-sm font-semibold">합계</span>
              <span className="text-lg font-bold text-[#0d1b2e]">
                {"₩"}
                {won(total)}
              </span>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="mt-12 flex flex-col gap-1 border-t border-[#d7dbe0] pt-6 text-xs leading-relaxed text-[#4b5563]">
          <div>유효기간 · {validity}</div>
          {note && <div className="whitespace-pre-wrap">비고 · {note}</div>}
          <div className="mt-4 text-[#9aa0a8]">
            본 견적서는 참고용이며, 최종 금액은 협의 후 확정됩니다.
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs tracking-[0.16em] text-faint uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}
