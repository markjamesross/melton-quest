import type { Metadata } from "next";
import images from "@/content/images.json";
import type { ImagesFile } from "@/lib/types/images";

export const metadata: Metadata = { title: "Photo credits | Melton Quest" };

const LINK = "inline-flex min-h-11 min-w-11 items-center justify-center underline";

export default function Credits() {
  const list = (images as ImagesFile).images;
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl font-bold">Photo credits</h1>
      <p className="mt-4">
        The photos in this game are shared by their makers under open
        licences. Thank you to everyone listed here. We resized the photos so
        they load faster.
      </p>
      <ul className="mt-6 space-y-4">
        {list.map((img) => (
          <li key={img.id} className="flex min-w-0 gap-4 rounded-2xl border border-border bg-surface p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} width={img.width} height={img.height} alt={img.alt} loading="lazy" className="h-24 w-32 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 break-words">
              <p className="font-semibold">{img.credit}</p>
              <p className="flex flex-wrap gap-x-4">
                {img.licenceUrl ? (
                  <a className={LINK} href={img.licenceUrl}>{img.licence}</a>
                ) : (
                  <span className="inline-flex min-h-11 items-center">{img.licence}</span>
                )}
                {img.sourceUrl ? (
                  <>
                    <a className={LINK} href={img.sourceUrl}>Original photo</a>
                  </>
                ) : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
