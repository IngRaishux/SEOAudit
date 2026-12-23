export function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="mockup-code text-xs sm:text-sm">
      <pre data-prefix="#" className="text-base-content/60">
        <code>{label}</code>
      </pre>
      {code.split('\n').map((line, index) => (
        <pre key={index} data-prefix={index + 1}>
          <code>{line}</code>
        </pre>
      ))}
    </div>
  );
}
