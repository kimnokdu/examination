import { remade, sceneProblems } from './figureChecks'; // Stage 를 모형으로 바꾸므로 맨 먼저 부른다
import { useState } from 'react';
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshBasicMaterial } from 'three';
import { expect, it } from 'vitest';
import { Stage, type StageProps } from '../../stage/Stage';
import type { View } from '../../stage/types';
import { Guide, useGuide } from '../Guide';

const VIEW: View = { az: 0, el: 0, dist: 9 };
const scene = async () => ({ default: () => ({ view: VIEW, object: new Group(), update() {} }) });

it('그릴 때마다 새로 만든 장면과 보는 자리를 알아챈다', () => {
  const Good = () => <Stage scene={scene} params={{}} view={VIEW} label="" />;
  const Scene = () => <Stage scene={async () => scene()} params={{}} label="" />;
  // 둘째 단계에서만 틀렸다
  const Later = () => { const [at, go] = useGuide(2); useState(0); return <><Stage scene={scene} params={{}} view={at ? { ...VIEW } : VIEW} label="" /><Guide steps={[{ title: '가', text: '' }, { title: '나', text: '' }]} at={at} onGo={go} /></>; };
  expect(remade(Good)).toEqual([]);
  expect(remade(Scene)).toEqual([expect.stringContaining('scene')]);
  expect(remade(Later)).toEqual([expect.stringContaining('view')]);
});

it('꼭짓점과 늘어놓은 자리의 NaN 을 알아챈다', () => {
  const geo = () => new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  const mesh = new Mesh(geo(), new MeshBasicMaterial());
  const many = new InstancedMesh(geo(), new MeshBasicMaterial(), 1);
  const look = () => sceneProblems({ view: VIEW, object: new Group().add(mesh, many), update() {} }, { params: {} } as StageProps<unknown>, 0);
  expect(look()).toEqual([]);
  mesh.geometry.attributes.position.setX(1, Number.NaN);
  mesh.geometry.attributes.position.needsUpdate = true;
  many.instanceMatrix.array[12] = Number.NaN;
  many.instanceMatrix.needsUpdate = true;
  expect(look()).toEqual([expect.stringContaining('꼭짓점'), expect.stringContaining('늘어놓은')]);
});
