import { useEffect, useRef } from "react";
import { Formatter, Renderer, Stave, StaveNote, Voice } from "vexflow";
import type { Clef, Note as TrainerNote } from "../types";

interface StaffProps {
  clef: Clef;
  note: TrainerNote;
  ariaLabel: string;
}

export default function Staff({ clef, note, ariaLabel }: StaffProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const drawStaff = () => {
      const width = Math.max(280, Math.floor(container.getBoundingClientRect().width));
      container.replaceChildren();

      const renderer = new Renderer(container, Renderer.Backends.SVG);
      renderer.resize(width, 250);
      const context = renderer.getContext();
      const stave = new Stave(12, 64, width - 24);
      stave.addClef(clef);
      stave.setContext(context).draw();

      const staveNote = new StaveNote({
        keys: [`${note.letter.toLowerCase()}/${note.octave}`],
        duration: "q",
        clef,
      });
      const voice = new Voice({ numBeats: 1, beatValue: 4 });
      voice.addTickables([staveNote]);
      new Formatter().joinVoices([voice]).format([voice], width - 100);
      voice.draw(context, stave);
    };

    drawStaff();
    const observer = new ResizeObserver(drawStaff);
    observer.observe(container);
    return () => observer.disconnect();
  }, [clef, note]);

  return (
    <div
      ref={containerRef}
      className="staff-renderer w-full"
      role="img"
      aria-label={ariaLabel}
    />
  );
}
