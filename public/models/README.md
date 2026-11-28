# Landmark models

GLB files placed here appear beside the road (see `src/world/landmarks.ts`).
Any that are missing are skipped.

| File | What | Where |
| --- | --- | --- |
| `gantry.glb` | Start/finish arch spanning the road | Just past the start, then every 5 km |
| `windmill.glb` | Farm windmill | Left, every 1.9 km |
| `barn.glb` | Red barn | Right, every 2.3 km |
| `farmhouse.glb` | Farmhouse | Left, every 2.3 km |
| `diner.glb` | Retro roadside diner | Left, every 3.7 km |
| `water-tower.glb` | Water tower | Right, every 4.1 km |
| `gas-station.glb` | Retro gas station | Right, every 4.3 km |
| `silos.glb` | Grain silos | Right, every 3.1 km |
| `covered-bridge.glb` | Covered bridge the road runs through | Every 6 km, from 4 km |

| `geant.glb` | Le Géant du Tourmalet: a steel cyclist out of the saddle on a rock plinth (11k triangles, 0.86 MB) | The Tourmalet's landmark (`monumentAt('geant-tourmalet', ...)`); the code-built statue in `monuments.ts` stands in if the file is missing |
| `rider.glb` | The rider: a rigged cyclist (24-bone skeleton, 14.8k triangles, 0.9 MB, 1.78 m, facing +z) in the navy-and-red kit the kit shader recolours | Every rider on the road, cloned per rider and posed by IK (`world/rider.ts`); the primitive rider stands in if the file is missing |
| `camper.glb` | White camper van (4.4k triangles, 0.4 MB, cab at +x) | The roadside camp's vans on Medium and up, instanced (`campers.ts`); the box vans are used on Low and until it loads |
| `ventoux-summit.glb` | Mont Ventoux's weather station and the red-and-white banded mast (20k triangles, 1 MB) | The Ventoux observatory landmark (`monumentAt('ventoux-observatory', ...)`); the code-built one in `monuments.ts` stands in if the file is missing |
| `raven-keep.glb` | Raven Keep: a ruined three-storey limestone tower with a broken top corner, ivy and an arched door, on its own rocky outcrop (14.4k triangles, 0.51 MB; 14.4 m by 14 m by 20 m as placed) | Kestrel Vale: a `world` landmark on a crag 26 m above the slope, 130 m beyond the outside of hairpin 5 of the Raven Scar climb and some 30 m above it, seen ahead from Scar 2 and Scar 4 (`cragGround` in `worlds/kestrelVale.ts`); door to the zigzag below |
| `kestrel-boathouse.glb` | A small stone boathouse, slate roof, a big arched timber water door in the front gable (12.6k triangles, 0.47 MB; 9.2 m wide, 10.7 deep, 8.5 high as placed) | Kestrel Vale: at the shore of Kestrel Water 110 m before the jetty (lap metre 2,140), the front half over the water line and the door turned 0.6 rad back towards oncoming riders |
| `alpe-village.glb` | The Alpe d'Huez summit village: five stone-and-timber chalets with balconies on a rocky mound (0.56 MB) | The `alpe-village` monument (`MONUMENT_GLB`), just before the Alpe's finish; the code-built village stands in if the file is missing |
| `ski-apartments.glb` | A row of four ski-resort apartment blocks, rendered walls, timber balconies, stone base (0.52 MB) | The `ski-apartments` monument on the Alpe and the Tourmalet (`MONUMENT_GLB`; the code-built clusters, varied by `seed`, stand in if it is missing) |
| `washington-summit.glb` | Mount Washington's summit: a long low stone visitor building, the observatory tower with its guyed mast, a hut, on frosted granite (0.55 MB) | The `washington-summit` monument (`MONUMENT_GLB`) at the top of the Auto Road |
| `diablo-summit.glb` | Mount Diablo's summit: a crenellated sandstone building with a round tower and a glass beacon lantern, on a rocky outcrop (0.51 MB) | The `diablo-summit` monument (`MONUMENT_GLB`) at the summit |
| `hollins-cross-inn.glb` | The Hollins Cross Inn: a two-storey Dales stone pub, slate roof, two chimneys, sash windows, a porch, "THE HOLLINS CROSS INN" board and a hanging sign (12.5k triangles, 0.45 MB; 12.1 m wide, 9.6 deep, 10.5 high as placed) | Kestrel Vale: first building on the left of the high street after the market cross (lap metre 40), its front in line with the terraces' (16.5 m from the centreline) |
| `pass-buildings.glb` | The Stelvio summit hotels: four tall stone-and-timber hotels with balconies and slate roofs on a rocky base (14k triangles, 0.56 MB) | The `pass-buildings` monument (`MONUMENT_GLB`, `scale: 0.8`), twice at the top of the Stelvio |
| `echo-lake-lodge.glb` | The Echo Lake log lodge: a long log building with a green metal roof, a stone chimney and a covered porch on a stone footing (13k triangles, 0.36 MB) | The `log-lodge` monument (`MONUMENT_GLB`) at Echo Lake (Hell of the West stage 3) and the start of Mount Blue Sky. It has no name board of its own: the code-built lodge's board (`lines`) is stood in front of it on two posts (`sign: true`) |
| `vale-church.glb` | An English-style village church: stone nave and battlemented tower, slate roof, a porch, in a walled churchyard with gravestones (14k triangles, 0.45 MB) | The `alpine-church` monument (`MONUMENT_GLB`, `scale: 0.6`) on the Alpe's hairpin 7 and in Kestrel Vale |

`rider.glb` was designed as front, side and back views with Higgsfield (GPT Image), built from all four views with Tripo H3.1 multiview (detailed), turned to face +z and scaled to 1.78 m, rigged with Meshy's humanoid rigging (the same bone names as before), then shrunk with `npx @gltf-transform/cli resize` (1024) and `webp`, its metal/roughness map dropped for a matte roughness 0.8 like the old model. `geant.glb`, `camper.glb` and `ventoux-summit.glb` were generated with Higgsfield (Tripo meshes) and shrunk with `npx @gltf-transform/cli resize` (textures to 1024 and 512, 512 for the Géant's roughness map); at that time the app's `GLTFLoader` had no mesh decoder. `ventoux-summit.glb` was also run through `simplify` (1.99M triangles to 20k).

`raven-keep.glb`, `kestrel-boathouse.glb` and `hollins-cross-inn.glb` were made for Kestrel Vale (milestone 5 of its plan) with Higgsfield: a GPT Image 2.5 front view of each on a plain background (0.25 credits each), turned into a mesh with Tripo H3.1 image-to-3D (standard geometry, face limit 15k; 9 credits each; 27.75 credits in all), then shrunk with `npx @gltf-transform/cli resize 1024`, `webp --quality 82` and `meshopt --level medium` (the same packing as above). Tripo's models come out facing +x; each was **turned -90 degrees about y in its file** (one `rotation` on the root node, so the front faces +z as the app's landmarks expect and `yaw` and `side` work as they do for every other model) with the glTF-Transform API, which keeps the Meshopt and WebP packing.

`alpe-village.glb`, `ski-apartments.glb`, `washington-summit.glb` and `diablo-summit.glb` replace code-built summit monuments (`MONUMENT_GLB` in `src/world/landmarks.ts`, `yaw: 0`). The same pipeline: a GPT Image 2.5 front view at medium quality (0.5 credits each), Tripo H3.1 image-to-3D (standard geometry, face limit 15k; 9 credits each; 38 credits in all), the -90 degree turn about y in the file, then `resize 1024`, `webp --quality 82` and `meshopt --level medium`.

`pass-buildings.glb`, `echo-lake-lodge.glb` and `vale-church.glb` (made from Tripo's `pass-buildings`, `log-lodge` and `alpine-church`) are three more code-built monuments replaced the same way: a GPT Image 2.5 front view at 0.5 credits each, Tripo H3.1 image-to-3D (face limit 15k; 9 credits each; 28.5 credits in all), turned -90 degrees about y (all three faced +x, the side shown in the source image), then `resize 1024`, `webp --quality 82` and `meshopt --level medium`. None needed `simplify` (about 14k triangles each). The church and the hotels come with a wide base (the churchyard wall, the rock), so they are about twice as long as they are tall: `MONUMENT_GLB`'s optional `scale` shrinks the kind's size for them (0.4 and 0.8; the church was 0.6 until `tests/unit/landmarkModels.test.ts` showed it 1.8 times as long as the code-built one) so the footprint stays clear of the road.

`simpson-memorial.glb`, `chalet.glb`, `virginia-capitol.glb` and `market-cross.glb` replace four more code-built monuments the same way (0.5 credits for each front view, 9 for each mesh; 38 credits in all), turned -90 degrees about y, then `resize 1024`, `webp --quality 82` and `meshopt --level medium` (about 0.35 to 0.5 MB each). `tests/unit/landmarkModels.test.ts` checks every modelled monument's footprint against the code-built one it replaces (0.5 to 1.6 times, with wider bands for the known outliers).

Not everything is a GLB: the other summit buildings, memorials, village church, summit signs
and the Flatirons are built in code from primitives (see `src/world/monuments.ts`), so no file
here belongs to them. The modelled monuments above keep their code-built version as the fallback.

Models are scaled automatically (height for buildings, width for the gantry),
so any units work. Keep each under ~15k triangles for smooth riding.

## Compression

Every model except `rider.glb` is packed with Meshopt and WebP textures, which roughly halves it (the twelve files went from 9.4 MB to 4.1 MB):

```bash
npx @gltf-transform/cli webp in.glb tmp.glb --quality 82
npx @gltf-transform/cli meshopt tmp.glb out.glb --level medium
```

The app loads every `.glb` through `gltfLoader()` in `src/world/gltf.ts`, which has the Meshopt decoder, so packed and plain files both work. `rider.glb` is left unpacked: Meshopt quantizes texture coordinates, and the kit shader that draws the jersey and the stars on the shorts reads them raw.
