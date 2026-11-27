import * as THREE from 'three';

export class GameCamera {
  constructor(renderer) {
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    this.target = new THREE.Vector3(0, 0, 0);
    this.offset = new THREE.Vector3(0, 18, 14); // Isometric top-down angle
    this.currentPos = new THREE.Vector3().copy(this.offset);
    this.shakeIntensity = 0;
    this.shakeDuration = 0;

    this.zoom = 1.0;
    this.minZoom = 0.7;
    this.maxZoom = 1.5;

    this.updatePosition(0);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    });

    window.addEventListener('wheel', (e) => {
      this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom + e.deltaY * 0.001));
    }, { passive: true });
  }

  shake(intensity = 0.4, duration = 0.25) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  follow(targetPos, delta = 0.016) {
    this.target.lerp(targetPos, 8.0 * delta);

    if (this.shakeDuration > 0) {
      this.shakeDuration -= delta;
      const offsetX = (Math.random() * 2 - 1) * this.shakeIntensity;
      const offsetZ = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.camera.position.x += offsetX;
      this.camera.position.z += offsetZ;
      if (this.shakeDuration <= 0) {
        this.shakeIntensity = 0;
      }
    }

    this.updatePosition(delta);
  }

  updatePosition(delta) {
    const desiredOffset = this.offset.clone().multiplyScalar(this.zoom);
    const desiredPos = this.target.clone().add(desiredOffset);
    this.camera.position.lerp(desiredPos, delta ? Math.min(1.0, 10.0 * delta) : 1.0);
    this.camera.lookAt(this.target.x, this.target.y + 0.5, this.target.z);
  }
}
