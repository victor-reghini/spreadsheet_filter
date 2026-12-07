/**
 * Lightweight observable store holding the current application UI and domain state.
 */
export class AppStateStore {
  /**
   * @param {object} [initialState]
   * @param {'idle' | 'loading' | 'ready' | 'error'} [initialState.status='idle']
   * @param {import('../../domain/entities/Workbook.js').Workbook | null} [initialState.workbook=null]
   * @param {string | null} [initialState.errorMessage=null]
   * @param {'light' | 'dark'} [initialState.theme='light']
   */
  constructor(initialState = {}) {
    this.state = Object.freeze({
      status: 'idle',
      workbook: null,
      errorMessage: null,
      theme: 'light',
      ...initialState,
    });
    this.listeners = new Set();
  }

  /**
   * Returns an immutable snapshot of the current state.
   */
  getState() {
    return this.state;
  }

  /**
   * Merges partial updates or applies an updater function and notifies subscribers.
   * @param {object | ((prev: object) => object)} updater
   */
  setState(updater) {
    const patch = typeof updater === 'function' ? updater(this.state) : updater;
    const nextState = Object.freeze({
      ...this.state,
      ...patch,
    });
    this.state = nextState;
    for (const listener of this.listeners) {
      listener(nextState);
    }
  }

  /**
   * Subscribes a listener to state changes and returns an unsubscribe callback.
   * @param {(state: object) => void} listener
   * @returns {() => void}
   */
  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}
