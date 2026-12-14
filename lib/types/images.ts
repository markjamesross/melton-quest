export interface SiteImage {
  /** Path-style id, e.g. "stops/swan-porch", "foods/pork-pie", "scenes/hero". */
  id: string;
  /** Under public/, e.g. "/images/stops/swan-porch.webp". */
  src: string;
  width: number;
  height: number;
  /** Plain words for screen readers. */
  alt: string;
  /** Who made it, as the licence asks, e.g. "Photo: Jane Smith". */
  credit: string;
  /** e.g. "CC BY-SA 2.0", "CC0", "Public domain", "Owner's own photo". */
  licence: string;
  licenceUrl?: string;
  /** Page the image came from (Wikimedia Commons, Geograph, ...). */
  sourceUrl?: string;
}

export interface ImagesFile {
  images: SiteImage[];
}
