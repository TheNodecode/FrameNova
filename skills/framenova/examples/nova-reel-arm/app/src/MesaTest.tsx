import { AbsoluteFill } from "remotion";
import { Mesa3D } from "./Mesa3D";
import { useT } from "./comun";
export const MesaTest: React.FC = () => {
  const t = useT();
  return <AbsoluteFill style={{ background: "#000" }}><Mesa3D t={t} /></AbsoluteFill>;
};
