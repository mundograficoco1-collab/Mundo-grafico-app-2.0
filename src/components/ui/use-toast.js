import { toast as sonnerToast } from "sonner";

export const toast = ({ title, description, variant, ...props }) => {
  if (variant === "destructive") {
    return sonnerToast.error(title, { description, ...props });
  }
  return sonnerToast.success(title, { description, ...props });
};

export function useToast() {
  return {
    toast,
    dismiss: (id) => sonnerToast.dismiss(id),
  };
}
