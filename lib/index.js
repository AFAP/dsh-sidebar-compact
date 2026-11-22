/**
 * dsh-sidebar-compact · Host half.
 *
 * The plugin only changes the browser-side sidebar layout and stores its
 * settings in localStorage. The Host half stays empty: it exists so the
 * Loader has a package row, which lets dsh-client-modules serve lib/client.js
 * to the Web GUI.
 */
export const name = 'dsh-sidebar-compact';

export function apply() {}
