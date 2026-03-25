"use client";

import { useState, useEffect } from "react";
import {
  ONBOARDING_STEPS,
  isOnboardingDismissed,
  dismissOnboarding,
} from "@/lib/onboarding";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export function OnboardingDialog() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!isOnboardingDismissed()) {
      setOpen(true);
    }
  }, []);

  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;

  const handleClose = () => {
    dismissOnboarding();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-base">{current.title}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 -mx-1 px-1">
          <div className="space-y-3 pb-2">
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {current.description}
            </p>
            {current.example && (
              <div className="rounded-md border border-border bg-muted/30 p-3">
                <p className="text-xs text-foreground/80 leading-relaxed whitespace-pre-line">
                  {current.example}
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter className="flex items-center justify-between sm:justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {step + 1} / {ONBOARDING_STEPS.length}
            </span>
            <button
              onClick={handleClose}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip all
            </button>
          </div>
          <div className="flex gap-2">
            {step > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep(step - 1)}
              >
                Back
              </Button>
            )}
            {isLast ? (
              <Button size="sm" onClick={handleClose}>
                Get Started
              </Button>
            ) : (
              <Button size="sm" onClick={() => setStep(step + 1)}>
                Next
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
