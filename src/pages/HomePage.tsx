import React from "react";
import { useGarden } from "../context/GardenContext";
import { GateEntrance } from "../components/GateEntrance";
import { GardenMap } from "../components/GardenMap";

export const HomePage: React.FC = () => {
  const { gateOpen, setGateOpen } = useGarden();

  return (
    <>
      <GardenMap onCloseGate={() => setGateOpen(false)} />
      <GateEntrance isOpen={gateOpen} onOpen={() => setGateOpen(true)} />
    </>
  );
};
