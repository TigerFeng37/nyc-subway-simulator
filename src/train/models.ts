import { Group, Mesh, MeshBasicMaterial, Object3D, type BufferGeometry, type Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { TrainSpec } from './fleet'
import type { Rect } from './geometry'
import { placard, screen } from './printing'

/**
 * Optional authored car models. Drop GLB files in public/models/trains/ and
 * list them in manifest.json:
 *   { "R160": { "cab": "R160-cab.glb", "coach": "R160-coach.glb" } }
 * A class without an entry, or a file that fails to load, keeps the
 * procedural car. Conventions are in public/models/trains/README.md.
 */
export type ModelRole = 'cab'|'coach'
const base = '/models/trains/'
const cache = new Map<string, Group>()
let ready: Promise<void>|undefined

export function preloadTrainModels(): Promise<void> {
  if (ready) return ready
  ready = (async () => {
    let manifest: Record<string, Partial<Record<ModelRole, string>>>
    try {
      const response = await fetch(base + 'manifest.json')
      if (!response.ok) return
      manifest = await response.json()
    } catch { return }
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    await Promise.all(Object.entries(manifest).flatMap(([id, files]) =>
      (['cab', 'coach'] as const).filter(role => files[role]).map(async role => {
        try {
          const gltf = await loader.loadAsync(base + files[role])
          cache.set(id + '/' + role, gltf.scene)
        } catch (error) { console.warn('Train model ' + files[role] + ' not loaded, using the built-in car', error) }
      })))
  })()
  return ready
}

export const hasAuthored=(id:string,role:ModelRole)=>cache.has(id+'/'+role)

/** Leaves that slide with the left or right doors, and their travel direction. */
export interface Leaf { node: Object3D; z: number; dir: number; left: boolean }

/**
 * A copy of the authored car, or undefined if none was loaded. Signs are
 * rebound to this train's printed atlas, door leaves are collected for
 * animation. reverse marks the trailing car, which is turned around.
 */
export function authoredCar(f: TrainSpec, id: string, role: ModelRole, atlas: Texture, display: Texture, reverse: boolean) {
  const source = cache.get(id + '/' + role)
  if (!source) return undefined
  const model = source.clone(true)
  const leaves: Leaf[] = []
  const materials: MeshBasicMaterial[] = []
  const geometries: BufferGeometry[] = []
  const signs: Record<string, [Texture, Rect]> = {
    sign_front_route: [atlas, placard.emblem], sign_front_destination: [atlas, placard.destination],
    sign_front_service: [atlas, placard.service], sign_side_destination: [atlas, placard.destination],
    sign_car_number: [atlas, placard.number], display_door: [display, screen.travel], strip_map: [atlas, placard.map],
  }
  model.traverse(node => {
    const name = node.name.replace(/[._]\d+$/, '')
    if (/^door_[LR]\d+/.test(node.name)) {
      // A leaf slides away from the doorway centre it belongs to.
      const z = node.position.z
      const centre = f.doors.reduce((best, d) => Math.abs(d - z) < Math.abs(best - z) ? d : best, f.doors[0])
      const left = (node.name[5] === 'L') !== reverse
      leaves.push({ node, z, dir: Math.sign(z - centre) || 1, left })
    }
    const sign = signs[name]
    if (sign && node instanceof Mesh && node.geometry.getAttribute('uv')) {
      // Squeeze the sign's 0..1 UVs into its region of the shared print sheet,
      // so the live textures keep updating without copies.
      const [map, [u, v, w, h]] = sign
      const geometry = node.geometry.clone()
      const uv = geometry.getAttribute('uv')
      for (let k = 0; k < uv.count; k++) uv.setXY(k, u + uv.getX(k) * w, 1 - v - h + uv.getY(k) * h)
      uv.needsUpdate = true
      geometries.push(geometry)
      node.geometry = geometry
      const material = new MeshBasicMaterial({ map, toneMapped: false })
      materials.push(material)
      node.material = material
    }
  })
  if (reverse) model.rotation.y = Math.PI
  const travel = f.doorWidth / 2 - .01
  return {
    model,
    setDoors(left: number, right: number) {
      for (const leaf of leaves) leaf.node.position.z = leaf.z + leaf.dir * travel * (leaf.left ? left : right)
    },
    dispose() { for (const material of materials) material.dispose(); for (const geometry of geometries) geometry.dispose() },
  }
}
