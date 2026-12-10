import * as React from "react";
import { TableRow, TableCell } from "./TableRow";

export function TableFooter(props: any) {
  return (
    <TableRow className="bg-gray-50">
      {React.Children.map(props.children, (child: any) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            className: cn(
              "py-2.5",
              "text-right",
              "px-3",
              child.props.className,
            ),
          });
        }
        return null;
      })}
    </TableRow>
  );
}