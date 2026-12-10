import * as React from "react";
import { TableRow, TableCell } from "./TableRow";

export function TableBody(props: any) {
  return (
    <TableRow className="divide-y divide-gray-200">
      {React.Children.map(props.children, (child: any) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            className: cn(
              "last:last:rounded-b-none",
              "px-2",
              "py-3",
              "text-sm",
              "font-medium",
              "transition-colors",
              child.props.className,
            ),
          });
        }
        return null;
      })}
    </TableRow>
  );
}