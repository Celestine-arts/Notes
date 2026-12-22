// Hash routes: #/course/level/item  ->  handler(['course','level','item'])
export function start(handler) {
  const go = () => handler(location.hash.replace(/^#\/?/, '').split('/').filter(Boolean));
  addEventListener('hashchange', go);
  go();
}
