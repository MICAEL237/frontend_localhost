import { Route, Routes } from "react-router";
import Register from "../pages/auth/RegisterPage";
import NavBar from "../features/auth/layouts/NavBar";
import LoginPage from "../pages/auth/LoginPage";
import PageUser from "../pages/auth/DashboardUserPage";
import NavBarUser from "../components/NavBarUser";
import SingPageCreate from "../pages/signalemments/create.sign.page";
import UserPage from "../pages/admin/user";
import PageDashAdmin from "../pages/admin/PageDashboard";
import Protect from "../guards/admin.guad";
import HomePage from "../pages/home/Home.page";
import NavBarHome from "../components/NavBarHome";
import AssignationPage from "../pages/admin/Assignation";
import MesSignPage from "../pages/signalemments/Messignalement";
import SignIdPage from "../pages/signalemments/signalement.id";
import MyCommunePage from "../pages/admin/MyCommune";
import UpdateSignalementStatusPage from "../pages/admin/UpdateSignalementStatus";
import PublicSignalsPage from "../pages/signalemments/PublicSignals";
import AgentsSignalsPage from "../pages/admin/AgentsSignals";
import MyVotesPage from "../pages/votes/MyVotes";
import AgentSignalsPage from "../pages/agent/AssignedSignals";
import { userStore } from "../stores/user.store";
import HelpPage from "../pages/home/Help.page";
// import Redirect from "../features/auth/components/redirect.user";

const HomeLayout = () => {
  const user = userStore((state) => state.user);
  return user ? <NavBarUser /> : <NavBarHome />;
};

const AppRouter = () => {
  return (
    <Routes>
      <Route element={<HomeLayout />}>
        <Route element={<HomePage />} path="/"></Route>
        <Route element={<HelpPage />} path="/aide"></Route>
        <Route element={<PublicSignalsPage />} path="/signalements"></Route>
        <Route element={<SignIdPage />} path="/signalements/:id"></Route>
      </Route>
      <Route element={<NavBar />}>
        <Route element={<LoginPage />} path="/Login"></Route>
        <Route element={<Register />} path="/register"></Route>
      </Route>

      <Route element={<NavBarUser />}>
        <Route element={<PageUser />} path="/DasboardUser"></Route>
        <Route element={<SingPageCreate />} path="/createsign"></Route>
        <Route element={<MesSignPage />} path="/mesign"></Route>
        <Route element={<SignIdPage />} path="/mesign/:id"></Route>
        <Route element={<MyVotesPage />} path="/mesvotes"></Route>
      </Route>

      <Route element={<Protect requiredRole="admin" />}>
        <Route element={<PageDashAdmin />}>
          <Route element={<MyCommunePage />} path="/admin"></Route>
          <Route element={<UserPage />} path="/usercommune"></Route>
          <Route element={<AssignationPage />} path="/assigner"></Route>
          <Route element={<MyCommunePage />} path="/macommune"></Route>
          <Route element={<AgentsSignalsPage />} path="/agentsign"></Route>
          <Route element={<SignIdPage />} path="/admin/sign/:id"></Route>
          <Route
            element={<UpdateSignalementStatusPage />}
            path="/admin/sign/:id/status"
          ></Route>
          <Route> </Route>
        </Route>
      </Route>
      <Route element={<Protect requiredRole="agent_municipale" />}>
        <Route element={<NavBarUser />}>
          <Route element={<AgentSignalsPage />} path="/agent"></Route>
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRouter;
