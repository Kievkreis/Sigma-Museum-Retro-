// Module loader: MUSEUM.load(key) loads the key's dependencies, then <script src=key>, and resolves with its exports.
window.MUSEUM = { mod: {}, deps: {
 "lib/catalog.js": [],
 "lib/exhibits/canon-bj10.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/handheld.js",
  "lib/kit/laptop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/canon-navigator.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/screen.js",
  "lib/kit/desktop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/chess-computer.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/handheld.js",
  "lib/quality.js"
 ],
 "lib/exhibits/citizen-sr260.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js"
 ],
 "lib/exhibits/compaq-slt.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/ds-lite.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/gulipin.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/screen.js",
  "lib/kit/desktop.js",
  "lib/kit/keyboard.js",
  "lib/quality.js"
 ],
 "lib/exhibits/hyundai-neuron.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/ibm-ps2.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/imac-g3.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/imac-g4.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/mobile-phones.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/handheld.js",
  "lib/phones/samsung-e1200.js",
  "lib/phones/htc-desire.js"
 ],
 "lib/exhibits/motorola-advisor.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js"
 ],
 "lib/exhibits/nokia-3310.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/orel-bk08.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/desktop.js",
  "lib/kit/keyboard.js",
  "lib/quality.js"
 ],
 "lib/exhibits/pentium-i.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/screen.js",
  "lib/kit/desktop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/pentium-ii.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/screen.js",
  "lib/kit/desktop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/polaroid-636.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/handheld.js",
  "lib/kit/laptop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/precomputer-1000.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/presario-1245.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/kit/laptop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/razr-v3.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/robik.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/screen.js",
  "lib/kit/desktop.js",
  "lib/kit/keyboard.js",
  "lib/quality.js"
 ],
 "lib/exhibits/satellite-pro-4300.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/kit/laptop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/sega-mega-drive-2.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/handheld.js",
  "lib/kit/laptop.js",
  "lib/quality.js"
 ],
 "lib/exhibits/siemens-a55.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/tamagotchi.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/tetris-apollo.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/thinkpad-380d.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/exhibits/versa-p440.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/kit/laptop.js",
  "lib/quality.js"
 ],
 "lib/kit/core.js": [
  "vendor/three.js",
  "lib/quality.js"
 ],
 "lib/kit/desktop.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/keyboard.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/kit/handheld.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/quality.js"
 ],
 "lib/kit/keyboard.js": [
  "vendor/three.js",
  "lib/quality.js",
  "lib/kit/core.js"
 ],
 "lib/kit/laptop.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/screen.js",
  "lib/quality.js"
 ],
 "lib/kit/phone.js": [],
 "lib/kit/screen.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/quality.js"
 ],
 "lib/phones/htc-desire.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/kit/phone.js",
  "lib/quality.js"
 ],
 "lib/phones/samsung-e1200.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/kit/laptop.js",
  "lib/kit/handheld.js",
  "lib/kit/screen.js",
  "lib/kit/phone.js",
  "lib/quality.js"
 ],
 "lib/quality.js": [],
 "lib/room.js": [
  "vendor/three.js",
  "lib/kit/core.js",
  "lib/catalog.js",
  "lib/quality.js"
 ],
 "app.js": [
  "lib/catalog.js",
  "lib/quality.js"
 ]
} };
(function (M) {
  const pending = {};
  M.load = function load(key) {
    return pending[key] ||= Promise.all((M.deps[key] || []).map(load)).then(() => M.mod[key] || new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = key;
      s.onload = () => res(M.mod[key]);
      s.onerror = () => rej(new Error('failed to load ' + key));
      document.head.appendChild(s);
    }));
  };
})(window.MUSEUM);
