import Image from "next/image";
import { event, programme, speakers } from "@/content/event";
import { PersonIcon } from "./Icons";
import { SectionHead } from "./SectionHead";

/** "2027-01-24T08:30:00+08:00" + "09:30" -> "2027-01-24T09:30:00+08:00" for <time dateTime>. */
function slotDateTime(time: string) {
  return event.start.replace(/T\d{2}:\d{2}/, `T${time}`);
}

const byName = new Map(speakers.map((sp) => [sp.name, sp]));

/** Overlapping round photos for the people on a slot. */
function Faces({ names }: { names: string[] }) {
  const people = names.map((n) => byName.get(n)).filter((sp) => sp?.photo);
  if (!people.length) return null;
  return (
    <ul className="faces" aria-label={people.length > 1 ? `${people.length} speakers` : undefined}>
      {people.map((sp) => (
        <li key={sp!.name} title={sp!.name}>
          <Image src={sp!.photo!} alt={people.length > 1 ? sp!.name : ""} width={96} height={96} sizes="48px" />
        </li>
      ))}
    </ul>
  );
}

export function Programme() {
  return (
    <section id="programme" aria-labelledby="programme-title">
      <div className="wrap">
        <SectionHead id="programme-title" label="Programme" title="One day, from first coffee to final connection">
          Morning: why it matters and who is accountable. Midday: how to build it. Afternoon: practise it yourself.
        </SectionHead>
        <ol className="programme">
          {programme.map((s) => (
            <li key={s.time} className={`slot${s.variant === "break" ? " brk" : s.variant === "ours" ? " ours" : ""}`}>
              <time dateTime={slotDateTime(s.time)}>{s.time}</time>
              <div className="slot-main">
                <p className="kind">{s.kind}</p>
                <h3>{s.title}</h3>
                {s.who ? (
                  <p className="who">
                    {s.who}
                    {s.whoNote ? (
                      <>
                        {" · "}
                        <span>{s.whoNote}</span>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </div>
              {s.faces ? (
                <Faces names={s.faces} />
              ) : s.who && s.variant !== "break" ? (
                // Speaker still to be announced: a neutral placeholder keeps the column even.
                <ul className="faces" aria-hidden="true">
                  <li className="tba">
                    <PersonIcon />
                  </li>
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="note">
          Times are MYT. Speaker order and session timings are provisional and may change; see {event.organiser} for
          the latest running order.
        </p>
      </div>
    </section>
  );
}
