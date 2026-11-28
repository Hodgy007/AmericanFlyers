import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { describe, expect, it } from 'vitest';
import { STAGES, type LandmarkKind } from '../../src/stages';
import { MONUMENT_GLB, glbKind, normalise, stand } from '../../src/world/landmarks';
import { buildMonument, type MonumentId } from '../../src/world/monuments';

// Catches a modelled monument (MONUMENT_GLB) that comes out far too big or small beside the code-built one it
// replaces: both are sized exactly as landmarks.ts does (normalise / stand), then their footprints are compared.

/** Loads a .glb in node: its textures are cut out (no image decoding without a DOM); the geometry is what is measured. */
async function loadGeometryOnly(file: string): Promise<THREE.Object3D> {
  const buf = readFileSync(join(__dirname, '../../public/models', file));
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const strip = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      if (k.endsWith('Texture')) delete (o as Record<string, unknown>)[k];
      else strip((o as Record<string, unknown>)[k]);
    }
  };
  delete json.textures; delete json.images; delete json.samplers;
  strip(json.materials);
  const drop = (a?: string[]) => a?.filter((e) => e !== 'EXT_texture_webp');
  json.extensionsUsed = drop(json.extensionsUsed);
  if (json.extensionsRequired) json.extensionsRequired = drop(json.extensionsRequired);
  let text = JSON.stringify(json);
  while (text.length % 4) text += ' ';
  const rest = buf.subarray(20 + jsonLen); // the BIN chunk
  const head = Buffer.alloc(20);
  head.write('glTF', 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + text.length + rest.length, 8);
  head.writeUInt32LE(text.length, 12); head.write('JSON', 16);
  const glb = Buffer.concat([head.subarray(0, 20), Buffer.from(text), rest]);
  const ab = glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength) as ArrayBuffer;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(ab, '');
  return gltf.scene;
}

const extent = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());

/** Every kind in the stages that uses each modelled monument (one per distinct size/side/span). */
function kindsByModel(): Map<MonumentId, LandmarkKind[]> {
  const out = new Map<MonumentId, LandmarkKind[]>();
  for (const stage of STAGES) {
    for (const kind of stage.landmarks) {
      if (!kind.model || !MONUMENT_GLB[kind.model]) continue;
      const list = out.get(kind.model) ?? [];
      if (!list.some((k) => k.size === kind.size && k.side === kind.side && k.span === kind.span)) list.push(kind);
      out.set(kind.model, list);
    }
  }
  return out;
}

const DEFAULT: [number, number] = [0.5, 1.6];
/**
 * Models that are knowingly outside the usual band, with the (wider) band they were measured in so a further
 * change still fails. The code-built village, apartments and Washington summit are long clusters stood up to
 * the same height, so the single-block models beside them come out smaller; the church comes with its walled
 * churchyard (scale 0.6 already) and is wider than the code-built church tower.
 */
const ACCEPTED: Partial<Record<MonumentId, { along?: [number, number]; area?: [number, number] }>> = {
  'alpe-village': { along: [0.35, 1.6] },
  'ski-apartments': { along: [0.3, 1.6], area: [0.35, 1.6] },
  'alpine-church': { along: [0.5, 1.95], area: [0.5, 2.5] },
};

describe('modelled monuments (MONUMENT_GLB)', () => {
  const kinds = kindsByModel();
  const ratios: string[] = [];

  for (const id of Object.keys(MONUMENT_GLB) as MonumentId[]) {
    it(`${id}: the model's footprint is 0.5x to 1.6x the code-built one's`, async () => {
      const glb = MONUMENT_GLB[id]!;
      const used = kinds.get(id);
      expect(used?.length, `a stage uses ${id}`).toBeGreaterThan(0);
      const scene = await loadGeometryOnly(glb.file);
      for (const kind of used!) {
        const turn = new THREE.Group();
        turn.rotation.y = glb.yaw;
        turn.add(normalise(scene.clone(true), glbKind(kind, glb.scale)));
        const model = extent(turn);
        const built = extent(stand(buildMonument(id, kind.options), kind));
        const along = Math.max(model.x, model.z) / Math.max(built.x, built.z);
        const area = Math.sqrt((model.x * model.z) / (built.x * built.z));
        ratios.push(`${id} size ${kind.size}: model ${model.x.toFixed(1)}x${model.y.toFixed(1)}x${model.z.toFixed(1)}, built ${built.x.toFixed(1)}x${built.y.toFixed(1)}x${built.z.toFixed(1)}, longest ${along.toFixed(2)}, area ${area.toFixed(2)}`);
        const [aLo, aHi] = ACCEPTED[id]?.along ?? DEFAULT;
        const [fLo, fHi] = ACCEPTED[id]?.area ?? DEFAULT;
        expect(along, `${id} longest side`).toBeGreaterThanOrEqual(aLo);
        expect(along, `${id} longest side`).toBeLessThanOrEqual(aHi);
        expect(area, `${id} footprint`).toBeGreaterThanOrEqual(fLo);
        expect(area, `${id} footprint`).toBeLessThanOrEqual(fHi);
      }
    });
  }

  it('reports the ratios', () => { console.info(ratios.join('\n')); expect(ratios.length).toBeGreaterThanOrEqual(Object.keys(MONUMENT_GLB).length); });
});
