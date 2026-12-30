import { CvScreen } from "@/features/resume/cv-screen";
import { cvMetadata } from "@/lib/metadata";

export const generateMetadata = () => cvMetadata("en");

export default function Page() {
  return <CvScreen lang="en" />;
}
