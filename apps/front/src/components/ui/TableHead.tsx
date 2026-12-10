import * as React from "react";
import { TableRow } from "./TableRow";

export function TableHead(props: any) {
  return <TableRow className="table-header" {...props} />;
}