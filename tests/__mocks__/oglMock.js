// Minimal mock for `ogl` used in tests to avoid WebGL/canvas usage.
class DummyRenderer {
	constructor() {
		// minimal GL-like surface used by the Aurora component in tests
		const canvas = (typeof document !== 'undefined' && document.createElement)
			? document.createElement('canvas')
			: { nodeType: 1 };

		this.gl = {
			canvas,
			clearColor: () => {},
			enable: () => {},
			blendFunc: () => {},
			ONE: 1,
			ONE_MINUS_SRC_ALPHA: 2,
		};
	}

	setSize() {}
	render() {}
}

class DummyProgram {
	constructor() {
		// Provide a uniforms object similar to what the Aurora component expects
		this.uniforms = {
			uTime: { value: 0 },
			uResolution: { value: { x: 0, y: 0 } },
			uColor: { value: { r: 0, g: 0, b: 0 } },
		};
	}
}

class DummyMesh {
	constructor() {
		this.gl = {};
	}
}
class DummyColor {
	constructor(hex) {
		// very small shim to expose r,g,b
		this.r = 0; this.g = 0; this.b = 0;
	}
}
class DummyTriangle {}

module.exports = {
	Renderer: DummyRenderer,
	Program: DummyProgram,
	Mesh: DummyMesh,
	Color: DummyColor,
	Triangle: DummyTriangle,
};
