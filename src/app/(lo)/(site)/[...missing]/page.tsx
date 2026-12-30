import { notFound } from "next/navigation";

/** Catches every address without a page, so that the 404 page has the right language. */
export default function Missing() {
  notFound();
}
