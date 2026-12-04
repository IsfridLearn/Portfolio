"use client";

import { useState } from "react";
import { PhotoLightbox } from "@/components/sections/PhotoLightbox";
import { ContentImage } from "@/components/ui/ContentImage";
import { brands, titles } from "@/data/beyond";
import { photos } from "@/data/photos";
import type { Photo } from "@/types";

// The titles that have a photograph. A title without one is listed as text only.
const TITLE_PHOTOS: Record<string, Photo> = {
  "Ginoo ng Ilang": photos.ginoo,
  "Patnubay ng Ilang": photos.patnubay,
};
const FRAMED = [photos.ginoo, photos.patnubay];
const PRINTS = [photos.stage, photos.set, photos.gold];

/**
 * Beyond the screen, on paper: the titles as an index. Pointing at one (or focusing it)
 * wipes its photograph into the frame; pressing it opens the photo viewer. Below, prints
 * from the stage and from a shoot, and the brands I have worked with.
 */
export function Beyond() {
  const [active, setActive] = useState(FRAMED[0].id);
  const viewer = [...FRAMED, ...PRINTS].map((photo) => ({
    ...photo,
    lang: titles.find((title) => TITLE_PHOTOS[title.name]?.id === photo.id)?.lang,
  }));

  return (
    <section id="beyond" className="beyond" data-ground="paper" aria-labelledby="beyond-title">
      <div className="bey-frame" data-wipe>
        {FRAMED.map((photo) => (
          <button
            key={photo.id}
            type="button"
            className="bey-shot"
            data-on={photo.id === active ? "" : undefined}
            data-lightbox={photo.id}
            data-cursor="View photo"
            tabIndex={-1}
            aria-hidden="true"
          >
            <ContentImage image={photo} sizes="(max-width: 899px) 92vw, 44vw" />
          </button>
        ))}
      </div>

      <div className="bey-copy">
        <p className="t-label">Beyond the screen</p>
        <h2 id="beyond-title" className="t-title" data-rise>
          <span>
            <span>On camera</span>
          </span>{" "}
          <span>
            <span>and on stage.</span>
          </span>
        </h2>
        <p className="bey-lead t-body" data-fade>
          Model, brand ambassador and pageant titleholder.
        </p>

        <ol className="bey-titles" aria-label="Titles">
          {titles.map((title) => {
            const photo = TITLE_PHOTOS[title.name];
            const content = (
              <>
                <span className="bey-name" lang={title.lang}>
                  {title.name}
                </span>
                <span className="bey-year t-meta">{title.year}</span>
              </>
            );
            return (
              <li key={title.name}>
                {photo ? (
                  <button
                    type="button"
                    className="bey-title"
                    aria-current={photo.id === active ? "true" : undefined}
                    data-lightbox={photo.id}
                    onPointerEnter={() => setActive(photo.id)}
                    onFocus={() => setActive(photo.id)}
                  >
                    {content}
                    <span className="sr-only">, view photo</span>
                  </button>
                ) : (
                  <div className="bey-title">{content}</div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="bey-brands">
          <h3 className="t-label">Brand work</h3>
          <ul>
            {brands.map((brand) => (
              <li key={brand.name}>
                {brand.name}
                {brand.note && <span className="t-meta"> {brand.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="bey-prints" aria-label="More photographs">
        {PRINTS.map((photo) => (
          <li key={photo.id}>
            <button type="button" className="bey-print" data-lightbox={photo.id} data-cursor="View photo" data-wipe>
              <ContentImage image={{ ...photo, alt: "" }} sizes="(max-width: 899px) 46vw, 22vw" />
              <span className="sr-only">View photo: {photo.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <PhotoLightbox photos={viewer} />
    </section>
  );
}
