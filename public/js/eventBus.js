// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// EVENT-DRIVEN: tiny publish/subscribe bus. Parts of the UI talk through
// named events instead of calling each other directly.
const handlers = {};
export const bus = {
  on(name, fn) { (handlers[name] = handlers[name] || []).push(fn); },
  emit(name, data) { (handlers[name] || []).forEach((fn) => fn(data)); },
};
