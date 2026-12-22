"use client";
import { useState } from "react";

function copy(text: string) {
  if (!text) return;
  navigator.clipboard.writeText(text);
}

export default function CitationButtons({
  doi,
  pdf,
  bibtex,
  press
}: { doi?: string; pdf?: string; bibtex?: string; press?: { label: string; url: string }[] }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="mt-3 flex flex-wrap gap-3 text-sm">
      {doi && (
        <a className="underline" href={`https://doi.org/${doi}`} target="_blank" rel="noreferrer">
          DOI
        </a>
      )}
      {pdf && pdf !== "#" && (
        <a className="underline" href={pdf} target="_blank" rel="noreferrer">
          PDF
        </a>
      )}
      {bibtex && (
        <button
          className="underline"
          onClick={() => {
            copy(bibtex);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
        >
          {copied ? "Copied BibTeX ✓" : "Copy BibTeX"}
        </button>
      )}
      {press?.map((item) => (
        <a key={item.url} className="underline" href={item.url} target="_blank" rel="noreferrer">
          Press: {item.label}
        </a>
      ))}
    </div>
  );
}
