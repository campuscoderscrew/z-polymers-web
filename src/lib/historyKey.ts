/**
 * The router remembers how far down you were on each page by the key of its history entry. A typed address starts
 * without a key, and the router gives all of those the same name, so one page opened at the spot where another was left.
 * This gives each its own key. It has to run before the router starts.
 */
if (!window.history.state?.key) {
  window.history.replaceState({ ...window.history.state, key: Math.random().toString(36).slice(2) }, '');
}
