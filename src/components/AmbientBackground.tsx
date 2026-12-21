"use client";

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: "var(--bg-base)" }}
    >
      {/* Dark mode rich ambient mesh (pine, arctic harbor, muted bronze, warm burgundy) */}
      <div className="ambient-layer-dark absolute inset-0">
        <div
          className="mesh-1 absolute -top-[18%] -left-[12%] h-[62vw] w-[62vw] max-h-[680px] max-w-[680px] rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(0, 118, 105, 0.62) 0%, rgba(0, 71, 65, 0.25) 48%, transparent 72%)",
          }}
        />
        <div
          className="mesh-2 absolute -top-[10%] -right-[14%] h-[58vw] w-[58vw] max-h-[640px] max-w-[640px] rounded-full blur-[115px]"
          style={{
            background:
              "radial-gradient(circle, rgba(32, 82, 118, 0.56) 0%, rgba(22, 49, 74, 0.22) 50%, transparent 72%)",
          }}
        />
        <div
          className="mesh-3 absolute top-[32%] left-[22%] h-[52vw] w-[52vw] max-h-[580px] max-w-[580px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(168, 126, 86, 0.26) 0%, rgba(92, 62, 38, 0.1) 50%, transparent 74%)",
          }}
        />
        <div
          className="mesh-4 absolute -bottom-[22%] right-[12%] h-[60vw] w-[60vw] max-h-[660px] max-w-[660px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(108, 34, 40, 0.36) 0%, rgba(59, 27, 14, 0.18) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* Light mode muted ambient mesh (zero harsh white, warm stone & sage washes) */}
      <div className="ambient-layer-light absolute inset-0">
        <div
          className="mesh-1 absolute -top-[16%] -left-[12%] h-[62vw] w-[62vw] max-h-[680px] max-w-[680px] rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(18, 98, 88, 0.38) 0%, rgba(18, 98, 88, 0.12) 52%, transparent 72%)",
          }}
        />
        <div
          className="mesh-2 absolute -top-[8%] -right-[14%] h-[58vw] w-[58vw] max-h-[640px] max-w-[640px] rounded-full blur-[115px]"
          style={{
            background:
              "radial-gradient(circle, rgba(78, 114, 138, 0.34) 0%, rgba(78, 114, 138, 0.1) 50%, transparent 72%)",
          }}
        />
        <div
          className="mesh-3 absolute top-[30%] left-[20%] h-[54vw] w-[54vw] max-h-[600px] max-w-[600px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(188, 146, 102, 0.44) 0%, rgba(188, 146, 102, 0.16) 50%, transparent 74%)",
          }}
        />
        <div
          className="mesh-4 absolute -bottom-[20%] right-[10%] h-[58vw] w-[58vw] max-h-[640px] max-w-[640px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(132, 68, 66, 0.22) 0%, rgba(132, 68, 66, 0.08) 50%, transparent 72%)",
          }}
        />
      </div>

      {/* Velvety noise overlay to give real depth */}
      <div className="ambient-grain absolute inset-0" />
    </div>
  );
}