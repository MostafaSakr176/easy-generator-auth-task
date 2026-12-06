export function StatusScreen({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="status-screen" role="status">
      <p className="eyebrow">Notes App</p>
      <h1>{title}</h1>
      {detail ? <p>{detail}</p> : null}
    </div>
  );
}
