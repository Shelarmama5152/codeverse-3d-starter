export default function LessonTabs({ title, tabs, active, onSelect }: {
  title: string; tabs: readonly { id: string; title: string }[]; active: string; onSelect: (id: string) => void;
}) {
  return <div className="sequence-tabs" role="tablist" aria-label={`${title} topics`}>
    {tabs.map(({ id, title: label }, index) => <button type="button" key={id} id={`tab-${id}`}
      role="tab" className={`action${id === active ? ' primary' : ''}`} aria-selected={id === active}
      aria-controls={`panel-${id}`} tabIndex={id === active ? 0 : -1} onClick={() => onSelect(id)}
      onKeyDown={(event) => {
        let next: number;
        switch (event.key) {
          case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
          case 'ArrowRight': next = (index + 1) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          default: return;
        }
        event.preventDefault();
        const nextId = tabs[next].id;
        onSelect(nextId);
        document.getElementById(`tab-${nextId}`)?.focus();
      }}>{label}</button>)}
  </div>;
}
