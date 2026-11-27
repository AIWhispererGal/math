import type { ModuleProps } from "../registry";
export default function Stub({ onHome }: ModuleProps) {
  return <button onClick={onHome}>home</button>;
}
