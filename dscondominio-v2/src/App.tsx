import { BrowserRouter as Router, Routes, Route } from "react-router";
import AuthGuard from "./components/auth/AuthGuard";
import DisabledRouteGuard from "./components/auth/DisabledRouteGuard";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import ForgotPassword from "./pages/AuthPages/ForgotPassword";
import ResetPassword from "./pages/AuthPages/ResetPassword";
import RegisterCondominio from "./pages/AuthPages/RegisterCondominio";
import RegisterSuccess from "./pages/AuthPages/RegisterSuccess";
import RegisterMorador from "./pages/AuthPages/RegisterMorador";
import NotFound from "./pages/OtherPage/NotFound";

import UserProfiles from "./pages/UserProfiles";
import BoletosList from "./pages/Boletos/BoletosList";
import UsersList from "./pages/Users/UsersList";
import DocumentosList from "./pages/Documentos/DocumentosList";
import ReservasList from "./pages/Reservas/ReservasList";
import RecursosList from "./pages/Recursos/RecursosList";
import OcorrenciasList from "./pages/Ocorrencias/OcorrenciasList";
import EnquetesList from "./pages/Enquetes/EnquetesList";
import DespesasList from "./pages/Despesas/DespesasList";
import RelatoriosList from "./pages/Relatorios/RelatoriosList";
import ClassificadosList from "./pages/Classificados/ClassificadosList";
import CondominiosList from "./pages/Condominios/CondominiosList";
import CategoriasList from "./pages/Categorias/CategoriasList";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import PlanosList from "./pages/Planos/PlanosList";
import AssinaturaStatus from "./pages/Assinatura/AssinaturaStatus";
import Contratar from "./pages/Assinatura/Contratar";
import HistoricoPagamentos from "./pages/Assinatura/HistoricoPagamentos";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import { Toaster } from "react-hot-toast";

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Dashboard Layout */}
          <Route element={<AuthGuard><AppLayout /></AuthGuard>}>
            <Route index path="/" element={<Home />} />

            {/* Others Page */}
            <Route path="/profile" element={<UserProfiles />} />
            <Route path="/boletos" element={<DisabledRouteGuard path="/boletos"><BoletosList /></DisabledRouteGuard>} />
            <Route path="/moradores" element={<UsersList />} />
            <Route path="/documentos" element={<DocumentosList />} />
            <Route path="/reservas" element={<ReservasList />} />
            <Route path="/recursos" element={<RecursosList />} />
            <Route path="/ocorrencias" element={<DisabledRouteGuard path="/ocorrencias"><OcorrenciasList /></DisabledRouteGuard>} />
            <Route path="/enquetes" element={<EnquetesList />} />
            <Route path="/despesas" element={<DespesasList />} />
            <Route path="/relatorios" element={<RelatoriosList />} />
            <Route path="/classificados" element={<DisabledRouteGuard path="/classificados"><ClassificadosList /></DisabledRouteGuard>} />
            <Route path="/condominios" element={<CondominiosList />} />
            <Route path="/categorias" element={<CategoriasList />} />
            <Route path="/planos" element={<PlanosList />} />
            <Route path="/assinatura" element={<AssinaturaStatus />} />
            <Route path="/assinatura/contratar/:planoId" element={<Contratar />} />
            <Route path="/assinatura/historico-pagamentos" element={<HistoricoPagamentos />} />
            <Route path="/calendar" element={<DisabledRouteGuard path="/calendar"><Calendar /></DisabledRouteGuard>} />
            <Route path="/blank" element={<Blank />} />

            {/* Forms */}
            <Route path="/form-elements" element={<FormElements />} />

            {/* Tables */}
            <Route path="/basic-tables" element={<BasicTables />} />

            {/* Ui Elements */}
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/avatars" element={<Avatars />} />
            <Route path="/badge" element={<Badges />} />
            <Route path="/buttons" element={<Buttons />} />
            <Route path="/images" element={<Images />} />
            <Route path="/videos" element={<Videos />} />

            {/* Charts */}
            <Route path="/line-chart" element={<LineChart />} />
            <Route path="/bar-chart" element={<BarChart />} />
          </Route>

          {/* Auth Layout */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register-condominio" element={<RegisterCondominio />} />
          <Route path="/register-success" element={<RegisterSuccess />} />
          <Route path="/register-morador/:token" element={<RegisterMorador />} />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} containerStyle={{ zIndex: 99999 }} />
    </>
  );
}
