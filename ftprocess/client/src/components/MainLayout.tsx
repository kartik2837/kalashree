import Navbar from "../components/Navbar";
import FtProcess from "../pages/FtProcess";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <>
      <Navbar />
      <Outlet />
      <FtProcess />
    </>
  );
};

export default MainLayout;