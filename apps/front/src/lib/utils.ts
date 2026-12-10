import * as React from "react";

export function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}