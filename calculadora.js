import React, { useState, useEffect, useRef } from "react";

export default function CalculadoraXandy() {
  const [expr, setExpr] = useState("");
  const [preview, setPreview] = useState("");
  const containerRef = useRef(null);

  // Map visual operators to JS operators
  const toJs = (s) => {
    return s
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/％|%/g, "/100")
      .replace(/×%/g, "*0.01");
  };

  const sanitize = (s) => {
    // allow digits, operators, parentheses, decimal point and spaces
    // replace commas
    const cleaned = s.replace(/,/g, ".");
    // block any letters or unexpected chars
    if (/[^0-9+\-*/(). %×÷%]/.test(cleaned)) return null;
    return cleaned;
  };

  const compute = (s) => {
    const sanitized = sanitize(s);
    if (!sanitized) return "Erro";
    try {
      // Convert friendly operators
      const jsExp = toJs(sanitized);
      // Use Function for a quick eval after sanitization
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${jsExp})`)();
      if (typeof val === "number" && !Number.isFinite(val)) return "Erro";
      return String(val);
    } catch (e) {
      return "Erro";
    }
  };

  useEffect(() => {
    // live preview
    if (!expr) return setPreview("");
    const p = compute(expr);
    if (p === "Erro") setPreview("");
    else setPreview(p);
  }, [expr]);

  useEffect(() => {
    const handleKey = (e) => {
      const key = e.key;
      if ((/^[0-9]$/).test(key)) {
        setExpr((v) => v + key);
      } else if (key === ".") setExpr((v) => v + key);
      else if (key === "+" || key === "-" || key === "*" || key === "/") setExpr((v) => v + key);
      else if (key === "Enter") {
        e.preventDefault();
        const res = compute(expr);
        if (res !== "Erro") setExpr(res);
      } else if (key === "Backspace") setExpr((v) => v.slice(0, -1));
      else if (key === "(") setExpr((v) => v + "(");
      else if (key === ")") setExpr((v) => v + ")");
      else if (key.toLowerCase() === "c") { /* ignore */ }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [expr]);

  const buttons = [
    ["C", "DEL", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["( )", "0", ".", "="]
  ];

  const onBtn = (label) => {
    if (label === "C") {
      setExpr("");
      return;
    }
    if (label === "DEL") {
      setExpr((v) => v.slice(0, -1));
      return;
    }
    if (label === "=") {
      const res = compute(expr);
      if (res !== "Erro") setExpr(res);
      return;
    }
    if (label === "( )") {
      // smart parentheses: add '(' or ')'
      const open = (expr.match(/\(/g) || []).length;
      const close = (expr.match(/\)/g) || []).length;
      setExpr((v) => v + (open === close ? "(" : ")"));
      return;
    }
    setExpr((v) => v + label);
  };

  return (
    <div ref={containerRef} className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-100 to-white p-6">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl ring-1 ring-slate-200 overflow-hidden">
        <div className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Calculadora</h1>
              <p className="text-sm text-slate-500 mt-1">Estilo clean — clique ou use teclado</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <div className="text-right text-slate-400 text-sm break-words min-h-[1.2rem]">{expr || '0'}</div>
            <div className="text-right text-3xl font-semibold mt-1 break-words min-h-[2.2rem]">{preview || (expr ? '' : '0')}</div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-3">
            {buttons.flat().map((b, i) => (
              <button
                key={i}
                onClick={() => onBtn(b)}
                className={`py-4 rounded-lg text-lg font-medium shadow-sm focus:outline-none active:scale-95 transform transition ${['C','DEL','%','÷','×','-','+','=', '( )'].includes(b) ? 'bg-gradient-to-tr from-slate-50 to-white' : 'bg-white'}`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="mt-4 text-xs text-slate-500">
            Dica: use Enter para calcular, Backspace para apagar.
          </div>
        </div>
      </div>
    </div>
  );
}
