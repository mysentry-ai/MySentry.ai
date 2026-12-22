import { yearEndOfferHtml } from "@shared/year-end-offer";
import "../../public/year-end-hero.20261222.bfff35a88057.css";

export default function YearEndOffer() {
  return <div className="year-end-offer-slot" dangerouslySetInnerHTML={{ __html: yearEndOfferHtml() }} />;
}
