import * as React from "react";
import { cn } from "@/lib/utils";

export function TableRow(props: any) {
  const { className, children, ...propsRest } = props;
  return (
    <tr className={cn("odd:bg-white even:bg-gray-50", className)} {...propsRest}>
      {children}
    </tr>
  );
}