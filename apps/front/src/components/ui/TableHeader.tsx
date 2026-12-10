import * as React from "react";
import { TableRow, TableCell } from "./TableRow";

export function TableHeader(props: any) {
  return (
    <TableRow className="bg-gray-200 text-gray-700 text-small">
      {React.Children.map(props.children, (child: any) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            className: cn(
              "py-2.5",
              "text-left",
              child.props.className,
            ),
          });
        }
        return null;
      })}
    </TableRow>
  );
}