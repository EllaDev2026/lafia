import { ChevronDown } from 'lucide-react';

/** items : [{ id, title, content }] */
export default function Accordion({ items }) {
  return (
    <div className="accordion">
      {items.map((item, index) => (
        <details key={item.id} open={index === 0}>
          <summary>{item.title}<ChevronDown size={18} aria-hidden="true" /></summary>
          <div className="accordion-body">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
