import * as React from "react";
import { TableHead } from "./TableHead";
import { TableBody } from "./TableBody";
import { TableFooter } from "./TableFooter";
import { TableHeader } from "./TableHeader";
import { TableRow } from "./TableRow";
import { TableCell } from "./TableCell";

const Table = React.forwardRef<HTMLTableElement, any>(function Table(
  { className, ...propsRest },
  ref,
) {
  return (
    <table ref={ref} className={className} {...propsRest}>
      <TableHead />
      <TableBody />
      <TableFooter />
    </table>
  );
});

export default Table;
export { TableHead, TableBody, TableFooter, TableHeader, TableRow, TableCell };