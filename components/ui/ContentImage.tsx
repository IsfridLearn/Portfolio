import Image from "next/image";
import type { ComponentProps } from "react";
import type { Shot } from "@/types";

type ContentImageProps = Omit<ComponentProps<typeof Image>, "src" | "alt" | "width" | "height"> & {
  image: Shot;
};

/** Renders an image entry from the data files; serves local SVGs directly outside /photos optimizer rules. */
export function ContentImage({ image, preload, ...imageProps }: ContentImageProps) {
  const { src, alt, width, height } = image;

  if (src.endsWith(".svg")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- local SVG brand mark
      <img src={src} alt={alt} width={width} height={height} loading={preload ? "eager" : "lazy"} />
    );
  }

  return <Image src={src} alt={alt} width={width} height={height} preload={preload} {...imageProps} />;
}
