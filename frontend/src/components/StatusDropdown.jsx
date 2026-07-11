import { useEffect, useRef, useState } from "react";
import { ChevronDown, Pencil, Check } from "lucide-react";
import { STATUS_ORDER, statusStyle } from "../lib/constants";

export default function StatusDropdown({ status, onChange, size = "md" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const style = statusStyle(status);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const pad = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={`flex items-center gap-1.5 rounded-full font-semibold ${style.bg} ${style.text} ${pad} transition hover:brightness-95`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
        {status}
        <Pencil size={12} className="opacity-60" />
        <ChevronDown size={13} className={`opacity-60 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-black/5 bg-white shadow-card"
          onClick={(e) => e.stopPropagation()}
        >
          {STATUS_ORDER.map((s) => {
            const st = statusStyle(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onChange(s);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-mist"
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                  {s}
                </span>
                {s === status && <Check size={14} className="text-violet-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
