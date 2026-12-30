import { previewImage, previewImageMetadata } from "@/features/home/preview-image";

export const generateImageMetadata = () => previewImageMetadata("lo");

export default function OpenGraphImage() {
  return previewImage("lo");
}
