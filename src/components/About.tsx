import Image from "next/image";
import { ABOUT_TEXT } from "@/content/event";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="wrap about">
        <Image
          src="/images/creativity-house-logo-transparent.png"
          alt="Creativity House"
          width={664}
          height={672}
          sizes="(max-width: 900px) 150px, 200px"
        />
        <div>
          <p className="label">About us</p>
          <h2 id="about-title" className="brand">Creativity House</h2>
          <p>
            {ABOUT_TEXT || (
              <span className="placeholder-text">
                Placeholder: add 2–3 sentences about what Creativity House does and why it&rsquo;s supporting this
                conference.
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
