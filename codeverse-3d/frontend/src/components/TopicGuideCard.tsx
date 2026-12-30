import { Layers3 } from 'lucide-react';
import type { TopicGuide } from '../features/arrays-and-strings/course';

export default function TopicGuideCard({ topic, complexity, syntax, stackUsage, useLabel = 'When to use it', tipLabel = 'Tip', live }: {
  topic: TopicGuide & { title: string }; complexity?: string; syntax?: string; stackUsage?: string;
  useLabel?: string; tipLabel?: string; live?: boolean;
}) {
  return <section className="card reference-card">
    <div className="rail-heading"><Layers3 size={18}/><h2>{topic.title}</h2></div>
    <p className="concept-copy">{topic.theory}</p>
    {syntax && <p className="concept-copy"><strong>Syntax</strong> <code>{syntax}</code></p>}
    <p className="concept-copy" aria-live={live ? 'polite' : undefined}><strong>{useLabel}</strong> {topic.use}</p>
    <p className="concept-copy"><strong>{tipLabel}</strong> {topic.tip}</p>
    {stackUsage && <p className="concept-copy"><strong>Stack operations</strong> {stackUsage}</p>}
    {complexity && <p className="concept-copy"><strong>Time complexity</strong> {complexity}</p>}
  </section>;
}
