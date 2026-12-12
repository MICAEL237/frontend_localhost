const PHOTO_WIDTH = 780;
const PHOTO_HEIGHT = 580;
const CANVAS_WIDTH = 1600;
const CANVAS_HEIGHT = 1200;

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const imageUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error("Une des photos n’a pas pu être ouverte."));
    };
    image.src = imageUrl;
  });

const drawContainedImage = (
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;

  context.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
};

const canvasToJpeg = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Impossible de préparer les photos pour l’envoi."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      0.88,
    );
  });

const composeSignalementPhotos = async (photos: File[]): Promise<File> => {
  if (photos.length !== 3) {
    throw new Error("Veuillez prendre exactement trois photos.");
  }

  const images = await Promise.all(photos.map(loadImage));
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("La préparation des photos n’est pas disponible sur cet appareil.");
  }

  context.fillStyle = "#f8fafc";
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.fillStyle = "#ffffff";

  const slots = [
    { x: 10, y: 10, width: PHOTO_WIDTH, height: PHOTO_HEIGHT },
    { x: 810, y: 10, width: PHOTO_WIDTH, height: PHOTO_HEIGHT },
    { x: 410, y: 610, width: PHOTO_WIDTH, height: PHOTO_HEIGHT },
  ];

  images.forEach((image, index) => {
    const slot = slots[index];
    context.fillRect(slot.x, slot.y, slot.width, slot.height);
    drawContainedImage(
      context,
      image,
      slot.x + 8,
      slot.y + 8,
      slot.width - 16,
      slot.height - 16,
    );
  });

  const blob = await canvasToJpeg(canvas);
  return new File([blob], "signalement-photos.jpg", {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
};

export default composeSignalementPhotos;
