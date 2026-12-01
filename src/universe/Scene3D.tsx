import { useEffect, useState } from 'react';
import UniverseCanvas, { type UniverseCanvasProps } from './UniverseCanvas';
import { painted, type Painted } from './assets';

/** Loads the baked textures, then mounts the WebGL scene. */
export default function Scene3D(props: Omit<UniverseCanvasProps, 'art'>) {
  const [art, setArt] = useState<Painted | null>(null);
  const [failure, setFailure] = useState<Error | null>(null);
  useEffect(() => {
    let alive = true;
    painted(props.quality).then(a => { if (alive) setArt(a); }).catch(error => {
      if (alive) setFailure(error instanceof Error ? error : new Error(String(error)));
    });
    return () => { alive = false; };
  }, [props.quality]);
  if (failure) throw failure;
  return art ? <UniverseCanvas {...props} art={art}/> : null;
}
