import { courseOffer } from "@/content/event";
import { CourseOfferForm } from "./CourseOfferForm";
import { OfferInfo } from "./OfferInfo";

/** Offer band near the end of the page, for visitors who skipped the popup. */
export function CourseOffer() {
  return (
    <section className="offer" id="course-offer" aria-labelledby="course-offer-title">
      <div className="wrap">
        <div className="offer-card dark">
          <div className="offer-copy">
            <p className="label">{courseOffer.label}</p>
            <div className="offer-head">
              <h2 id="course-offer-title">{courseOffer.title}</h2>
              <OfferInfo />
            </div>
          </div>
          <CourseOfferForm source="section" />
        </div>
      </div>
    </section>
  );
}
