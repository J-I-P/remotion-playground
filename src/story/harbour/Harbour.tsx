import { useFrame, useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { cameraAt, rigAt } from "./rig";
import { SCENE, VERT, WATERCOLOR } from "./shader";

// Drawn at twice the size, so the thin outlines come out smooth.
const SHARP = 2;

const Painting: React.FC<{ frame: number; fps: number; width: number; height: number }> = ({ frame, fps, width, height }) => {
  const gl = useThree((s) => s.gl);
  const kit = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(width * SHARP, height * SHARP, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const make = (fragmentShader: string, names: string[]) =>
      new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, uniforms: Object.fromEntries(names.map((n) => [n, { value: null }])) });
    const scene = make(SCENE, ["uCam", "uView", "uTan", "uAspect", "uTime", "uBody", "uBodyRot", "uSquash", "uHatRot", "uHatLift", "uSh", "uEl", "uWr", "uHand", "uCurl", "uHip", "uAnk", "uFoot", "uFace", "uLook", "uBoat"]);
    const paint = make(WATERCOLOR, ["tColor", "tGeo", "uRes", "uBoil"]);
    paint.uniforms.tColor.value = target.textures[0];
    paint.uniforms.tGeo.value = target.textures[1];
    paint.uniforms.uRes.value = new THREE.Vector2(width, height);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), scene);
    quad.frustumCulled = false;
    return { target, scene, paint, quad, stage: new THREE.Scene().add(quad), camera: new THREE.Camera() };
  }, [width, height]);

  // A priority above 0 hands the drawing over to us.
  useFrame(() => {
    const rig = rigAt(frame);
    const cam = cameraAt(frame);
    const set = (values: Record<string, unknown>) => { for (const [k, v] of Object.entries(values)) kit.scene.uniforms[k].value = v; };
    set({
      uCam: cam.eye, uView: cam.view, uTan: cam.tan, uAspect: width / height, uTime: frame / fps,
      uBody: rig.body, uBodyRot: rig.rot, uSquash: rig.squash, uHatRot: rig.hat, uHatLift: rig.hatLift,
      uSh: rig.arms.map((a) => a.sh), uEl: rig.arms.map((a) => a.el), uWr: rig.arms.map((a) => a.wr), uHand: rig.arms.map((a) => a.hand), uCurl: rig.arms.map((a) => a.curl),
      uHip: rig.legs.map((l) => l.hip), uAnk: rig.legs.map((l) => l.ank), uFoot: rig.legs.map((l) => l.rot),
      uFace: rig.face, uLook: rig.look, uBoat: rig.boat,
    });
    kit.paint.uniforms.uBoil.value = Math.floor(frame / 5) * 0.35; // the outline is redrawn six times a second
    kit.quad.material = kit.scene;
    gl.setRenderTarget(kit.target);
    gl.render(kit.stage, kit.camera);
    kit.quad.material = kit.paint;
    gl.setRenderTarget(null);
    gl.render(kit.stage, kit.camera);
  }, 1);
  return null;
};

export const Harbour: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#FAF4E4" }}>
      <ThreeCanvas width={width} height={height} dpr={SHARP}>
        <Painting frame={frame} fps={fps} width={width} height={height} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
