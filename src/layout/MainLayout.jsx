import { Outlet } from "react-router-dom";
import NavBar from "./NavBar";
import Fotter from "./Fotter";
import AgenticBuild from "../components/AgenticBuild";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <NavBar />
      <AgenticBuild />

      <main className="flex-grow pt-28 md:pt-32 px-4 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>

      <Fotter />
    </div>
  );
};

export default MainLayout;