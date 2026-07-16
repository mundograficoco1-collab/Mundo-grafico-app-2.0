import { toast as sonnerToast } from "sonner";

export function useToast() {
  const toast = ({ title, description, variant, ...props }) => {
    if (variant === "destructive") {
      return sonnerToast.error(title, { description, ...props });
    }
    return sonnerToast.success(title, { description, ...props });
  };

  return {
    toast,
    dismiss: (id) => sonnerToast.dismiss(id),
  };
}
