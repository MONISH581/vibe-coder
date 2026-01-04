import * as React from "react";
import type {
  ToastActionElement,
  ToastProps,
} from "@/components/ui/toast";

/* ---------------- Config ---------------- */

const TOAST_LIMIT = 1;
const TOAST_REMOVE_DELAY = 6000; // 6s feels natural

/* ---------------- Types ---------------- */

type PromptCraftToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
};

interface ToastState {
  toasts: PromptCraftToast[];
}

type ToastAction =
  | { type: "ADD"; toast: PromptCraftToast }
  | { type: "UPDATE"; toast: Partial<PromptCraftToast> }
  | { type: "DISMISS"; toastId?: string }
  | { type: "REMOVE"; toastId?: string };

/* ---------------- Utils ---------------- */

let idCounter = 0;
const genId = () => (++idCounter).toString();

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

/* ---------------- Reducer ---------------- */

function reducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case "ADD":
      return {
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      };

    case "UPDATE":
      return {
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      };

    case "DISMISS": {
      const ids = action.toastId
        ? [action.toastId]
        : state.toasts.map((t) => t.id);

      ids.forEach(queueRemove);

      return {
        toasts: state.toasts.map((t) =>
          !action.toastId || t.id === action.toastId
            ? { ...t, open: false }
            : t
        ),
      };
    }

    case "REMOVE":
      return {
        toasts: action.toastId
          ? state.toasts.filter((t) => t.id !== action.toastId)
          : [],
      };
  }
}

/* ---------------- Store ---------------- */

let memoryState: ToastState = { toasts: [] };
const listeners: Array<(state: ToastState) => void> = [];

function dispatch(action: ToastAction) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((l) => l(memoryState));
}

/* ---------------- Helpers ---------------- */

function queueRemove(id: string) {
  if (toastTimeouts.has(id)) return;

  const timeout = setTimeout(() => {
    toastTimeouts.delete(id);
    dispatch({ type: "REMOVE", toastId: id });
  }, TOAST_REMOVE_DELAY);

  toastTimeouts.set(id, timeout);
}

/* ---------------- Public API ---------------- */

type ToastInput = Omit<PromptCraftToast, "id">;

function toast(props: ToastInput) {
  const id = genId();

  dispatch({
    type: "ADD",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dispatch({ type: "DISMISS", toastId: id });
      },
    },
  });

  return {
    id,
    dismiss: () => dispatch({ type: "DISMISS", toastId: id }),
    update: (props: Partial<PromptCraftToast>) =>
      dispatch({ type: "UPDATE", toast: { ...props, id } }),
  };
}

function useToast() {
  const [state, setState] = React.useState(memoryState);

  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const i = listeners.indexOf(setState);
      if (i > -1) listeners.splice(i, 1);
    };
  }, []);

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) =>
      dispatch({ type: "DISMISS", toastId }),
  };
}

export { toast, useToast };
