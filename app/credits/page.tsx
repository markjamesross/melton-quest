import type { Metadata } from "next";
import images from "@/content/images.json";
import type { ImagesFile } from "@/lib/types/images";

export const metadata: Metadata = { title: "Photo credits | Melton Quest" };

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
          <li key={img.id} className="flex gap-4 rounded-2xl border border-border bg-surface p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} width={img.width} height={img.height} alt={img.alt} loading="lazy" className="h-24 w-32 shrink-0 rounded-lg object-cover" />
            <div>
              <p className="font-semibold">{img.credit}</p>
              <p>
                {img.licenceUrl ? (
                  <a className="underline" href={img.licenceUrl}>{img.licence}</a>
                ) : (
                  img.licence
                )}
                {img.sourceUrl ? (
                  <>
                    {" "}
                    <a className="underline" href={img.sourceUrl}>Original photo</a>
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
