import * as React from "react";

export function TableCell(props: any) {
  const { className, children, ...propsRest } = props;
  return (
    <td className={className} {...propsRest}>
      {children}
    </td>
  );
}