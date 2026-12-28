import { withBase } from "@/lib/base-path";
/**
 * All event content lives here. Edit this file to change copy, the programme,
 * speakers or links; the components only handle layout.
 */

/** Every Register button points here: our own registration page. */
export const REGISTER_URL = "/register";

/**
 * Ticket prices in Malaysian ringgit, per seat. The server charges from this list,
 * never from what the browser sends. A tier applies until its `endsAt`; the last
 * tier applies until sales close. Prices match GAICC's published terms
 * (hub.gaicc.org/events/ai-governance-conference/terms): early bird MYR 588 until
 * 24 Dec 2026, standard MYR 788 from 25 Dec 2026.
 */
const EARLY_BIRD_AMOUNT = 588;
const STANDARD_AMOUNT = 788;
export const tickets = {
  currency: "MYR",
  /** Seats one payment can cover. Bigger groups make a second booking. */
  maxSeats: 10,
  /** Participants one HRD Corp registration can list. */
  maxHrdParticipants: 20,
  salesCloseAt: "2027-01-24T08:30:00+08:00",
  tiers: [
    { id: "early-bird", label: "Early bird", amount: EARLY_BIRD_AMOUNT, endsAt: "2026-12-25T00:00:00+08:00" },
    { id: "standard", label: "Standard", amount: STANDARD_AMOUNT as number | null, endsAt: null as string | null },
  ],
} as const;

export const event = {
  name: "AI Governance Conference",
  year: 2027,
  organiser: "GAICC",
  organiserFull: "Global AI Certification Council",
  /** ISO timestamps with the Malaysia offset (MYT, UTC+8). */
  start: "2027-01-24T08:30:00+08:00",
  end: "2027-01-24T17:30:00+08:00",
  dateLabel: "Sun, 24 January 2027",
  dateLong: "Sunday 24 January 2027",
  dateShort: "24 January",
  timeLabel: "08:30–17:30 MYT",
  doorsLabel: "Doors open 08:30 MYT, Sunday 24 January 2027",
  earlyBird: {
    price: `MYR ${EARLY_BIRD_AMOUNT}`,
    untilLabel: "24 December 2026",
    /** Hide the early-bird line from this moment on. Same moment as the early-bird tier in `tickets`. */
    expiresAt: tickets.tiers[0].endsAt,
    note: "HRD Corp claimable",
    /** Shown in place of the early-bird line once it has ended. */
    standardPrice: `MYR ${STANDARD_AMOUNT}`,
  },
  /** Shown under the date, time and place in the hero. */
  hrd: {
    title: "HRD Corp claimable",
    text: "Employers registered with HRD Corp can claim the registration fee.",
  },
} as const;

export const venue = {
  name: "The Majestic Hotel Kuala Lumpur",
  addressLines: ["5 Jalan Sultan Hishamuddin", "50000 Kuala Lumpur, Malaysia"],
  street: "5 Jalan Sultan Hishamuddin",
  postcode: "50000",
  city: "Kuala Lumpur",
  country: "MY",
  description:
    "A restored 1932 heritage landmark opposite KL's old railway station. Buffet lunch plus morning and afternoon tea are included in the day.",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Majestic+Hotel+Kuala+Lumpur",
  /** Google Maps embed (no API key needed); shows the hotel with a pin. */
  mapEmbedUrl: "https://www.google.com/maps?q=The+Majestic+Hotel+Kuala+Lumpur,+5+Jalan+Sultan+Hishamuddin&z=16&output=embed",
  /** Venue photos for the gallery; the first one shows large. */
  photos: [
    { src: withBase("/images/venue/ballroom.jpg"), caption: "Grand ballroom", alt: "Ballroom set with round tables, gold chairs and crystal chandeliers" },
    { src: withBase("/images/venue/lobby.webp"), caption: "Hotel lobby", alt: "Circular marble lobby under a domed chandelier" },
    { src: withBase("/images/venue/orchid-conservatory.webp"), caption: "Orchid Conservatory", alt: "Glasshouse dining room lined with orchids and hanging lanterns" },
    { src: withBase("/images/venue/lobby-evening.webp"), caption: "Lobby in the evening", alt: "Lobby atrium lit in blue and gold with Union Jack banners" },
    { src: withBase("/images/venue/railway-station-view.webp"), caption: "Opposite the old KL railway station", alt: "View over Kuala Lumpur's historic railway station and the city skyline" },
    { src: withBase("/images/venue/ballroom-conference.jpg"), caption: "Ballroom in conference layout", alt: "Ballroom with banquet tables facing a stage and large screen" },
    { src: withBase("/images/venue/terrace.jpg"), caption: "Rooftop terrace", alt: "Evening rooftop pavilion with cocktail tables and a city view" },
    { src: withBase("/images/venue/pool.jpg"), caption: "Pool & spa", alt: "Colonial-style spa building beside a pool at dusk" },
  ],
  gettingThere: [
    { label: "From KLIA", text: "About 58 km, roughly an hour by car. The hotel offers airport transfers on request." },
    { label: "KL Sentral", text: "Minutes away, with a hotel shuttle to the station." },
    { label: "MRT", text: "Muzium Negara is the nearest station." },
    { label: "Parking", text: "On-site self parking and valet." },
  ],
} as const;

/**
 * The video section. An MP4 link plays by itself, muted, when it scrolls into view;
 * a YouTube or Vimeo link shows that site's player instead. Leave empty to show the
 * "coming soon" placeholder.
 *
 * Hosted on Bunny Stream (company account), library "GAICC Conference Website"
 * (ID 834370), video "GAICC AI Governance Conference 2027 promo (website)".
 * The source is 854×480, so play_480p.mp4 is the largest MP4 Bunny makes.
 * The library blocks requests that carry no Referer header, so these URLs play
 * on web pages but not when pasted into the address bar.
 * To swap the video: upload the new one to that library, then paste its video ID here.
 */
const BUNNY_VIDEO = "https://vz-c2893da8-ba4.b-cdn.net/8c72354b-723f-4d39-a862-b26e721917b9";
export const VIDEO_URL = `${BUNNY_VIDEO}/play_480p.mp4`;
/** Still image shown before the video plays (the custom thumbnail set in Bunny). */
export const VIDEO_POSTER = `${BUNNY_VIDEO}/thumbnail_a77e859a.jpg`;

export const pillars = [
  { label: "01 · Why", title: "Understand the stakes", text: "Readiness, trust and accountability when AI shapes decisions." },
  { label: "02 · How", title: "Explore the approaches", text: "Ideas that connect governance frameworks to your own organisation." },
  { label: "03 · What", title: "Put it into practice", text: "A hands-on Govern365.ai workshop, with a certificate of participation." },
] as const;

export type Slot = {
  time: string;
  kind: string;
  title: string;
  who?: string;
  whoNote?: string;
  variant?: "break" | "ours";
  /** Speaker names (as in `speakers`) whose photos show on this slot. */
  faces?: string[];
};

export const programme: Slot[] = [
  { time: "08:30", kind: "Arrival", title: "Registration & welcome coffee" },
  { time: "09:00", kind: "Opening", title: "Opening remarks", who: "Nur Isnatasha Ismail Shah, PMP", whoNote: "Auto Selection Malaysia", faces: ["Nur Isnatasha Ismail Shah, PMP"] },
  { time: "09:30", kind: "Keynote 01", title: "AI Governance", who: "Dr. Latha Karthigaa Murugesan", whoNote: "GAICC", faces: ["Dr. Latha Karthigaa Murugesan"] },
  { time: "10:00", kind: "Keynote 02", title: "Accelerating AI Readiness via Governance and Education", who: "Sam Majid", whoNote: "Former CEO, National AI Office", faces: ["Sam Majid"] },
  { time: "10:30", kind: "Break", title: "Morning tea", variant: "break" },
  { time: "11:00", kind: "Panel", title: "AI accountability & governance", who: "Featuring Talaat Alawadhi, Creativity House", whoNote: "Plus five more panellists", variant: "ours", faces: ["Talaat Alawadhi", "Dato Dr Amirudin Abdul Wahab", "William Song", "Adj. Prof. Murugason R. Thangaratnam", "Hong H. Ong", "Zaara Goraya"] },
  { time: "12:00", kind: "Keynote 03", title: "Session to be announced", who: "Darmain Segaran", whoNote: "National AI Office (NAIO)", faces: ["Darmain Segaran"] },
  { time: "12:30", kind: "Break", title: "Networking lunch", variant: "break" },
  { time: "13:30", kind: "Keynote 04", title: "Session to be announced", who: "Speaker to be announced" },
  { time: "14:00", kind: "Keynote 05", title: "Governing Agentic AI: From Ethical Principles to Enterprise Controls", who: "Effendy Zulkifly, MBA", whoNote: "CABAR", faces: ["Effendy Zulkifly, MBA"] },
  { time: "14:30", kind: "Break", title: "Afternoon tea", variant: "break" },
  { time: "15:00", kind: "Keynote 06", title: "Session to be announced", who: "Dr. Selvakumar Manickam (provisional)", whoNote: "CYRES, Universiti Sains Malaysia", faces: ["Dr. Selvakumar Manickam"] },
  { time: "15:30", kind: "Speaker session", title: "Session to be announced", who: "Ts. Dr. Tay Hui Chong", whoNote: "Malaysia CIO Network (MCION)", faces: ["Ts. Dr. Tay Hui Chong"] },
  { time: "16:00", kind: "Workshop", title: "AI Governance Practical Workshop with Govern365.ai", who: "Priya Pubalan", whoNote: "Workshop facilitator · bring a laptop", faces: ["Priya Pubalan"] },
  { time: "17:00", kind: "Closing", title: "Honorarium, closing remarks & networking", who: "Nur Isnatasha Ismail Shah, PMP", whoNote: "Auto Selection Malaysia", faces: ["Nur Isnatasha Ismail Shah, PMP"] },
];

export type Speaker = {
  name: string;
  initials: string;
  session: string;
  role: string;
  org: string;
  /** File under /public, wrapped in withBase(), e.g. withBase("/images/speakers/talaat.jpg"). Initials show until set. */
  photo?: string;
  /** Low-resolution source: show as a smaller round portrait instead of filling the card. */
  photoRound?: boolean;
  ours?: boolean;
  /** Full LinkedIn profile URL. */
  linkedin?: string;
};

export const speakers: Speaker[] = [
  { name: "Dr. Latha Karthigaa Murugesan", initials: "LM", session: "Keynote 01 · 09:30", role: "Director & Head of AI Governance", org: "Global AI Certification Council (GAICC)", photo: withBase("/images/speakers/latha-karthigaa.png"), linkedin: "https://www.linkedin.com/in/lathakarthigaa/" },
  { name: "Sam Majid", initials: "SM", session: "Keynote 02 · 10:00", role: "Former CEO", org: "National AI Office, Malaysia", photo: withBase("/images/speakers/sam-majid.jpg"), linkedin: "https://www.linkedin.com/in/sammajid/" },
  { name: "Darmain Segaran", initials: "DS", session: "Keynote 03 · 12:00", role: "Policy Manager", org: "National AI Office Malaysia (NAIO)", photo: withBase("/images/speakers/darmain-segaran.jpg"), linkedin: "https://www.linkedin.com/in/darmain-segaran/" },
  { name: "Effendy Zulkifly, MBA", initials: "EZ", session: "Keynote 05 · 14:00", role: "Founder", org: "Centre for AI, Blockchain & Advanced Research", photo: withBase("/images/speakers/effendy-zulkifly.png"), linkedin: "https://www.linkedin.com/in/effendyzulkifly/" },
  { name: "Dr. Selvakumar Manickam", initials: "SM", session: "Keynote 06 · 15:00 (provisional)", role: "Director, CYRES", org: "Universiti Sains Malaysia", photo: withBase("/images/speakers/selvakumar-manickam.png"), linkedin: "https://www.linkedin.com/in/selvakumarmanickam/" },
  { name: "Ts. Dr. Tay Hui Chong", initials: "TC", session: "Speaker session · 15:30", role: "AI Risk Advisory", org: "Malaysia CIO Network (MCION)", photo: withBase("/images/speakers/tay-hui-chong.jpg"), linkedin: "https://www.linkedin.com/in/ts-dr-tay-hui-chong-risk-leader-ai-crisc-cbcp-fmva-esg-a6abbb94/" },
  { name: "Priya Pubalan", initials: "PP", session: "Workshop · 16:00", role: "Workshop Facilitator", org: "Govern365.ai workshop", photo: withBase("/images/speakers/priya-pubalan.png"), linkedin: "https://www.linkedin.com/in/priya-pubalan/" },
  { name: "Talaat Alawadhi", initials: "TA", session: "Panel · 11:00", role: "Founder & CEO", org: "Creativity House", ours: true, photo: withBase("/images/speakers/talaat-alawadhi.jpg"), linkedin: "https://www.linkedin.com/in/talaat-alawadhi-%D8%B7%D9%84%D8%B9%D8%AA-%D8%A7%D9%84%D8%B9%D9%88%D8%A7%D8%B6%D9%8A/" },
  { name: "Dato Dr Amirudin Abdul Wahab", initials: "AW", session: "Panel · 11:00", role: "Former CEO", org: "CyberSecurity Malaysia", photo: withBase("/images/speakers/amirudin-abdul-wahab.png"), linkedin: "https://www.linkedin.com/in/dato-dr-amirudin-abdul-wahab-9270ba127/" },
  { name: "William Song", initials: "WS", session: "Panel · 11:00", role: "CEO & CISO", org: "Defendian Global Sdn Bhd", photo: withBase("/images/speakers/william-song.png"), linkedin: "https://www.linkedin.com/in/william-song-21b16142/" },
  { name: "Adj. Prof. Murugason R. Thangaratnam", initials: "MT", session: "Panel · 11:00", role: "Cyber Defence & Intelligence Lead", org: "Equanimity Group · UNIMY", photo: withBase("/images/speakers/murugason-thangaratnam.png"), linkedin: "https://www.linkedin.com/in/adj-professor-murugason-r-thangaratnam-a355b834/" },
  { name: "Hong H. Ong", initials: "HO", session: "Panel · 11:00", role: "Executive Technology Leader", org: "Labuan Financial Services Authority", photo: withBase("/images/speakers/hong-ong.jpg"), linkedin: "https://www.linkedin.com/in/hongong/" },
  { name: "Zaara Goraya", initials: "ZG", session: "Panel moderator · 11:00", role: "Founder & CEO", org: "LFAI Academy", photo: withBase("/images/speakers/zaara-goraya.png"), linkedin: "https://www.linkedin.com/in/zaaragoraya/" },
  { name: "Nur Isnatasha Ismail Shah, PMP", initials: "NS", session: "Opening & closing", role: "Head of Business Operations", org: "Auto Selection Malaysia", photo: withBase("/images/speakers/nur-isnatasha.png"), linkedin: "https://www.linkedin.com/in/nur-isnatasha-ismail-shah/" },
];

export const audience = [
  { title: "AI governance leaders", text: "Turning responsible-AI principles into working programmes." },
  { title: "Risk & compliance professionals", text: "Connecting accountability, impact assessments and ongoing oversight." },
  { title: "Digital transformation leaders", text: "Building governance into the decisions and workflows that matter." },
] as const;

/** About Creativity House. Leave empty to show the yellow placeholder note. */
export const ABOUT_TEXT =
  "Creativity House helps professionals and organisations lead projects and govern AI with confidence. As a PMI® Authorized Training Partner and a GAICC Authorized Training Partner, we bring together project management discipline and responsible AI practice. Our interactive programmes, from PMP® exam preparation to AI governance, turn global standards into skills teams can apply at work.";

/** Set href to a real URL to show a link; links with an empty href are hidden. */
export const footerLinks = [
  { label: "Website", href: "https://www.creativity-house.com/en" },
  { label: "LinkedIn", href: "" },
  { label: "Contact", href: "" },
] as const;

/** Official GAICC event logo (white, transparent), from hub.gaicc.org. */
/** About GAICC, from gaicc.org/about-us. */
export const GAICC_ABOUT =
  "The Global AI Certification Council (GAICC) is an ISO-authorised body focused on AI governance, compliance and certification. It certifies professionals, organisations and AI systems under ISO/IEC 42001:2023, helping them design, audit and certify ethical AI.";
export const GAICC_URL = "https://gaicc.org";
/** GAICC's own conference page; its /terms and /privacy are the organiser's policies. */
export const GAICC_EVENT_URL = "https://hub.gaicc.org/events/ai-governance-conference";
export const CH_URL = "https://www.creativity-house.com/en";

export const PARTNER_LOGO = {
  src: withBase("/images/gaicc-ai-governance-summit-2027.webp"),
  width: 460,
  height: 144,
  alt: "GAICC AI Governance Summit Malaysia 2027",
};
