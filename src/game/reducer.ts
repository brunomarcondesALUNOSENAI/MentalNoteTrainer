import type { AppAction, AppState } from "../types";

export const initialState: AppState = { screen: "setup" };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "START":
      return { screen: "running", session: action.session };
    case "ANSWER": {
      if (state.screen !== "running") return state;
      const session = {
        ...state.session,
        answers: [...state.session.answers, {
          note: state.session.notes[state.session.currentIndex],
          elapsedMs: action.elapsedMs,
        }],
        currentIndex: state.session.currentIndex + 1,
        noteStartedAt: performance.now(),
      };
      return session.currentIndex >= session.notes.length
        ? { screen: "results", session }
        : { screen: "running", session };
    }
    case "OPEN_STATS":
      return state.screen === "stats" ? state : { screen: "stats", previous: state };
    case "CLOSE_STATS":
      return state.screen === "stats" ? state.previous : state;
    case "ABORT":
    case "RESET":
      return { screen: "setup" };
    default:
      return state;
  }
}
