import Image from "next/image";
import { speakers, type Speaker } from "@/content/event";
import { ExternalLink } from "./ExternalLink";
import { LinkedInIcon } from "./Icons";
import { SectionHead } from "./SectionHead";

function LinkedIn({ speaker }: { speaker: Speaker }) {
  if (!speaker.linkedin) return null;
  return (
    <ExternalLink className="spk-li" href={speaker.linkedin} srHint={`${speaker.name} on LinkedIn`}>
      <LinkedInIcon />
    </ExternalLink>
  );
}

function Portrait({ speaker, sizes }: { speaker: Speaker; sizes: string }) {
  return (
    <div className={speaker.photoRound ? "spk-photo round" : "spk-photo"}>
      {speaker.photo && speaker.photoRound ? (
        <Image src={speaker.photo} alt="" width={200} height={200} sizes="160px" />
      ) : speaker.photo ? (
        <Image src={speaker.photo} alt="" fill sizes={sizes} />
      ) : (
        <span className="spk-initials" aria-hidden="true">
          {speaker.initials}
        </span>
      )}
    </div>
  );
}

export function Speakers() {
  const featured = speakers.filter((s) => s.ours);
  const others = speakers.filter((s) => !s.ours);

  return (
    <section className="alt" id="speakers" aria-labelledby="speakers-title">
      <div className="wrap">
        <SectionHead id="speakers-title" label="Speakers" title="The voices in the room">
          National AI strategy, industry, governance and cybersecurity, with our founder Talaat Alawadhi on the 11:00
          panel.
        </SectionHead>

        {featured.map((s) => (
          <article key={s.name} className="spk-feature reveal">
            <Portrait speaker={s} sizes="(max-width: 640px) 100vw, 280px" />
            <div className="spk-feature-body">
              <span className="ours-badge">Creativity House</span>
              <p className="sess">{s.session}</p>
              <h3>{s.name}</h3>
              <p className="role">
                {s.role}, {s.org}
              </p>
              <LinkedIn speaker={s} />
            </div>
          </article>
        ))}

        <ul className="spk-grid">
          {others.map((s) => (
            <li key={s.name} className="spk reveal">
              <Portrait speaker={s} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px" />
              <div className="spk-body">
                <p className="sess">{s.session}</p>
                <h3>{s.name}</h3>
                <p className="role">{s.role}</p>
                <p className="org">{s.org}</p>
              </div>
              <LinkedIn speaker={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
