"use client";

/** Submit button that asks for confirmation; can target a different Server Action via formAction. */
export function ConfirmButton({
  children,
  message = "Are you sure?",
  formAction,
  className = "rounded-md px-3 py-2 text-sm font-semibold text-burgundy-600 hover:bg-burgundy-50",
}: {
  children: React.ReactNode;
  message?: string;
  formAction?: (fd: FormData) => void | Promise<void>;
  className?: string;
}) {
  return (
    <button
      type="submit"
      formAction={formAction}
      formNoValidate
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
