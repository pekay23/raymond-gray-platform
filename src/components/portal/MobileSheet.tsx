"use client";

import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface MobileSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function MobileSheet({ isOpen, onClose, children }: MobileSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="left"
        className="w-72 p-0 bg-sidebar border-sidebar-border/50 lg:hidden [&>button:last-child]:top-4 [&>button:last-child]:right-4"
      >
        <VisuallyHidden>
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Portal navigation menu</SheetDescription>
        </VisuallyHidden>
        {children}
      </SheetContent>
    </Sheet>
  );
}
