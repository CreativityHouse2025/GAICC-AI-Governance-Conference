import { About } from "@/components/About";
import { Audience } from "@/components/Audience";
import { Closing } from "@/components/Closing";
import { Conference } from "@/components/Conference";
import { Hero } from "@/components/Hero";
import { MobileRegisterBar } from "@/components/MobileRegisterBar";
import { Programme } from "@/components/Programme";
import { SiteNav } from "@/components/SiteNav";
import { Speakers } from "@/components/Speakers";
import { Venue } from "@/components/Venue";
import { VideoSection } from "@/components/VideoSection";
import { REGISTER_URL, event, speakers, tickets, venue } from "@/content/event";
import { siteUrl } from "@/lib/site";

/** schema.org Event data so search engines can show date, place and tickets. */
const eventJsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: `${event.name} ${event.year}`,
  startDate: event.start,
  endDate: event.end,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: venue.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: venue.street,
      postalCode: venue.postcode,
      addressLocality: venue.city,
      addressCountry: venue.country,
    },
  },
  organizer: { "@type": "Organization", name: event.organiserFull },
  sponsor: { "@type": "Organization", name: "Creativity House" },
  performer: speakers.map((s) => ({ "@type": "Person", name: s.name })),
  offers: {
    "@type": "Offer",
    url: `${siteUrl}${REGISTER_URL}`,
    price: String(tickets.tiers[0].amount),
    priceCurrency: "MYR",
    availability: "https://schema.org/InStock",
  },
};

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteNav />
      <Hero />
      <main id="main">
        <VideoSection />
        <Conference />
        <Programme />
        <Speakers />
        <Venue />
        <Audience />
        <About />
      </main>
      <Closing />
      <MobileRegisterBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
