import { pillars } from "@/content/event";
import { SectionHead } from "./SectionHead";

export function Conference() {
  return (
    <section className="alt" id="conference" aria-labelledby="conference-title">
      <div className="wrap">
        <SectionHead id="conference-title" label="The conference" title="From possibility to responsibility">
          AI is moving fast, and governance has to keep pace. The day brings professionals together to work through
          the questions behind responsible AI and the practical steps that follow.
        </SectionHead>
        <div className="pillars">
          {pillars.map((p) => (
            <div className="pillar" key={p.label}>
              <p className="label">{p.label}</p>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
