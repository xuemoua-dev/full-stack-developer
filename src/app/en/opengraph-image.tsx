import { previewImage, previewImageMetadata } from "@/features/home/preview-image";

export const generateImageMetadata = () => previewImageMetadata("en");

export default function OpenGraphImage() {
  return previewImage("en");
}
