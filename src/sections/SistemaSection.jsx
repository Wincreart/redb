import React from 'react';

export default function SistemaSection() {
  return (
    <section
      id="sistema"
      className="flex min-h-[60vh] w-full items-center justify-center border-t border-white/[0.06] bg-black px-6 py-24"
    >
      <div className="text-center">
        <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#00D8FF]/70">
          Próximamente
        </span>
        <h2 className="mt-3 text-2xl font-light tracking-tight text-white/90 md:text-3xl">
          Sistema RED B
        </h2>
      </div>
    </section>
  );
}
