import { distantGalaxies } from './layout';

export type Quality = 'high' | 'low';
export interface Painted {
  galaxy: HTMLCanvasElement;
  atmosphere: HTMLCanvasElement;
  sky: HTMLCanvasElement;
  minis: HTMLCanvasElement[];
  haze: HTMLCanvasElement[];
  rays: HTMLCanvasElement;
  glow: HTMLCanvasElement;
  marker: HTMLCanvasElement;
}

async function load(quality: Quality): Promise<Painted> {
  const texture = async (name: string) => {
    const image = new Image();
    image.src = `${import.meta.env.BASE_URL}universe/${quality}/${name}.webp`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    return canvas;
  };
  const [galaxy, atmosphere, sky, minis, haze, rays, glow, marker] = await Promise.all([
    texture('galaxy'), texture('atmosphere'), texture('sky'),
    Promise.all(distantGalaxies().map((_, i) => texture('minis-' + i))),
    Promise.all([0, 1, 2].map(i => texture('haze-' + i))),
    texture('rays'), texture('glow'), texture('marker'),
  ]);
  return { galaxy, atmosphere, sky, minis, haze, rays, glow, marker };
}

const cache = new Map<Quality, Promise<Painted>>();
export function painted(quality: Quality) {
  let textures = cache.get(quality);
  if (!textures) {
    textures = load(quality);
    cache.set(quality, textures);
    textures.catch(() => cache.delete(quality));
  }
  return textures;
}
