import { audience } from "@/content/event";
import { SectionHead } from "./SectionHead";

export function Audience() {
  return (
    <section className="alt" id="audience" aria-labelledby="audience-title">
      <div className="wrap">
        <SectionHead id="audience-title" label="Who should attend" title="Built for those shaping AI" />
        <ul className="aud">
          {audience.map((a) => (
            <li key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
