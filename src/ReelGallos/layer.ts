import { createContext, useContext, useLayoutEffect, useRef } from "react";
import * as THREE from "three";

// Characters, goals and props cast shadows by default; ground/blob meshes opt out in JSX.
THREE.Mesh.prototype.castShadow = true;

/** Each shot renders its 3D content twice: a blurred background canvas and a sharp,
 * shadowed foreground canvas (fake depth of field, like the series' renders). */
export type Layer = "bg" | "fg" | "all";
export const LayerCtx = createContext<Layer>("all");
export const useLayer = () => useContext(LayerCtx);
export const isFg = (l: Layer) => l !== "bg";
export const isBg = (l: Layer) => l !== "fg";

/** Marks every mesh under the group as a shadow caster (except blob shadows). */
export const useShadowCaster = () => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.name !== "blob") m.castShadow = true;
    });
  });
  return ref;
};
