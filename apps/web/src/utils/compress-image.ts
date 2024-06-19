import imageCompression, { Options } from 'browser-image-compression';
import { v4 } from 'uuid';

export type ImageFile = {
  id: string;
  url: string;
  width: number;
  height: number;
  size: number;
  file: File;
};

export async function getImageDetails(file: File): Promise<ImageFile> {
  const url = await imageCompression.getDataUrlFromFile(file);
  const image = await imageCompression.loadImage(url);

  return {
    id: v4(),
    file,
    url,
    size: file.size,
    width: image.width,
    height: image.height,
  };
}

export async function compressImage(
  file: File,
  options?: Options
): Promise<ImageFile> {
  const compressedFile = await imageCompression(file, {
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    ...options,
  });

  return getImageDetails(compressedFile);
}
