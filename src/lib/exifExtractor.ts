import exifr from "exifr";
import type { ExifData } from "../types";

const MISSING_MESSAGE =
  "EXIF metadata not available. The original capture date and location cannot be independently confirmed from this file.";

function formatExifDate(val: unknown): string | undefined {
  if (!val) return undefined;
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().replace("T", " ").slice(0, 19) + " UTC";
  }
  if (typeof val === "string") {
    return val;
  }
  return undefined;
}

export async function extractExifMetadata(
  file: File | Blob,
  claimedDate?: string,
  claimedLocation?: string
): Promise<ExifData> {
  try {
    const parsed = await exifr.parse(file, {
      tiff: true,
      exif: true,
      gps: true,
      xmp: true,
    });

    if (!parsed || Object.keys(parsed).length === 0) {
      return {
        available: false,
        message: MISSING_MESSAGE,
        flags: [
          "Metadata absent — common for images shared via social media platforms (WhatsApp, X, Instagram) which strip EXIF headers automatically.",
        ],
        rawCount: 0,
      };
    }

    const make = parsed.Make ? String(parsed.Make).trim() : undefined;
    const model = parsed.Model ? String(parsed.Model).trim() : undefined;
    const software = parsed.Software ? String(parsed.Software).trim() : undefined;
    const dateTimeOriginal = formatExifDate(parsed.DateTimeOriginal || parsed.CreateDate);
    const modifyDate = formatExifDate(parsed.ModifyDate);

    const hasCoreFields = Boolean(make || model || dateTimeOriginal || modifyDate || software || parsed.latitude);
    if (!hasCoreFields) {
      return {
        available: false,
        message: MISSING_MESSAGE,
        flags: [
          "Only minimal image container headers were found; camera, timestamp, and GPS records are unavailable.",
        ],
        rawCount: Object.keys(parsed).length,
      };
    }

    const gps =
      typeof parsed.latitude === "number" && typeof parsed.longitude === "number"
        ? {
            latitude: parsed.latitude,
            longitude: parsed.longitude,
            altitude: typeof parsed.GPSAltitude === "number" ? Math.round(parsed.GPSAltitude) : undefined,
          }
        : undefined;

    const flags: string[] = [];

    if (software && /(photoshop|gimp|lightroom|canva|snapseed|midjourney|firefly|stable|picsart|affinity)/i.test(software)) {
      flags.push(`Editing software recorded in header: ${software}. This indicates post-processing or export, not necessarily malicious alteration.`);
    }

    if (dateTimeOriginal && modifyDate && dateTimeOriginal.slice(0, 10) !== modifyDate.slice(0, 10)) {
      flags.push(
        `Timestamp gap detected: original capture date (${dateTimeOriginal.slice(0, 10)}) differs from modification date (${modifyDate.slice(0, 10)}).`
      );
    }

    if (claimedDate && dateTimeOriginal) {
      const origMs = Date.parse(dateTimeOriginal.replace(" UTC", "Z"));
      const claimMs = Date.parse(claimedDate);
      if (!Number.isNaN(origMs) && !Number.isNaN(claimMs)) {
        const diffDays = Math.round(Math.abs(claimMs - origMs) / (1000 * 60 * 60 * 24));
        if (diffDays > 7) {
          flags.push(
            `Claimed event date (${claimedDate}) differs from recorded EXIF capture date (${dateTimeOriginal.slice(0, 10)}) by approximately ${diffDays} days.`
          );
        }
      }
    }

    if (gps && claimedLocation && claimedLocation.trim().length > 0) {
      flags.push(
        `GPS coordinates (${gps.latitude.toFixed(4)}, ${gps.longitude.toFixed(4)}) are present — compare manually against claimed location "${claimedLocation}".`
      );
    }

    if (!gps) {
      flags.push("GPS coordinates are absent; location cannot be verified from EXIF metadata alone.");
    }

    return {
      available: true,
      message: `Extracted ${Object.keys(parsed).length} metadata tags from the uploaded file.`,
      make,
      model,
      dateTimeOriginal,
      modifyDate,
      software,
      width: Number(parsed.ExifImageWidth || parsed.ImageWidth || 0) || undefined,
      height: Number(parsed.ExifImageHeight || parsed.ImageHeight || 0) || undefined,
      orientation: parsed.Orientation ? String(parsed.Orientation) : undefined,
      iso: typeof parsed.ISO === "number" ? parsed.ISO : undefined,
      exposureTime:
        typeof parsed.ExposureTime === "number"
          ? parsed.ExposureTime < 1
            ? `1/${Math.round(1 / parsed.ExposureTime)}s`
            : `${parsed.ExposureTime}s`
          : undefined,
      fNumber: typeof parsed.FNumber === "number" ? `f/${parsed.FNumber}` : undefined,
      focalLength: typeof parsed.FocalLength === "number" ? `${parsed.FocalLength}mm` : undefined,
      gps,
      flags,
      rawCount: Object.keys(parsed).length,
    };
  } catch {
    return {
      available: false,
      message: MISSING_MESSAGE,
      flags: ["Metadata parser could not extract readable EXIF blocks from this file."],
      rawCount: 0,
    };
  }
}
