import { IconBase, type IconProps } from "./IconBase";

export function CopyIcon(props: IconProps) {
  return (
    <IconBase width={38} height={43.75} viewBox="0 0 38 43.75" {...props}>
      <rect
        x="11.75"
        y="11.75"
        width="25.5"
        height="31.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M26.25 7.75V.75H.75V32h7" stroke="currentColor" strokeWidth="1.5" />
    </IconBase>
  );
}
