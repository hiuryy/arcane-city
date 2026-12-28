// Ponto único de entrada da engine: só o que o jogo usa entra no pacote final.
// Exportações nomeadas (não `export *`) para o esbuild descartar o resto do
// Babylon na carga inicial. Ao usar uma classe nova da engine, some aqui.
export {
 Bone, BoundingInfo, Buffer, Camera, CascadedShadowGenerator,
 CharacterSupportedState, Color3, Color4, ColorCurves, Constants,
 CreateBox, CreateCylinder, CreateDisc, CreateGround, CreateIcoSphere,
 CreateLathe, CreatePlane, CreatePolyhedron, CreateSphere, CreateTorus,
 DefaultRenderingPipeline, DirectionalLight, DynamicTexture, Effect, EffectRenderer,
 EffectWrapper, Engine, FreeCamera, Geometry, HDRFiltering, HavokPlugin,
 ImageProcessingConfiguration, LoadAssetContainerAsync, Material,
 MaterialPluginBase, Matrix, Mesh, MirrorTexture, MultiMaterial,
 PBRMaterial, PBRMetallicRoughnessMaterial, ParticleSystem, PhysicsBody,
 PhysicsCharacterController, PhysicsMaterialCombineMode, PhysicsMotionType,
 PhysicsRaycastResult, PhysicsShapeBox, PhysicsShapeCapsule,
 PhysicsShapeContainer, PhysicsShapeConvexHull, PhysicsShapeCylinder,
 PhysicsShapeMesh, PhysicsShapeSphere, Plane, PointLight, PostProcess,
 Quaternion, RawCubeTexture, RawTexture, ReflectionProbe,
 RegisterMaterialPlugin, RenderTargetTexture, Scalar, Scene, ShaderLanguage,
 ShaderMaterial, ShadowGenerator, Skeleton, SphericalHarmonics,
 SphericalPolynomial, StandardMaterial, SubMesh, Texture, TransformNode,
 Vector2, Vector3, Vector4, VertexBuffer, VertexData
} from '@babylonjs/core';
import '@babylonjs/loaders/glTF/2.0/index.js';
