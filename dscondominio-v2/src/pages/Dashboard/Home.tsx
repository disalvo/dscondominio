import PageMeta from "../../components/common/PageMeta";
import { useAuthStore } from "../../stores/authStore";
import UpgradeBanner from "../../components/assinatura/UpgradeBanner";

export default function Home() {
  const user = useAuthStore((s) => s.user);
  const userNome = user?.nome ?? "Usuário";
  const userCondominio = user?.condominio_nome ?? "Condomínio não identificado";
  const showUpgradeBanner = user?.perfil === "S";

  // This component is behind AuthGuard, so user should always exist
  // but TypeScript doesn't know that
  if (!user) return null;

  return (
    <>
      <PageMeta
        title="Painel Principal | DSCondomínio"
        description="Painel de controle principal do condomínio integrando backend em Laravel com frontend em React."
      />

      {showUpgradeBanner && <UpgradeBanner />}
      
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-12">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 lg:p-10">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                    Bem-vindo(a), {userNome}! 👋
                </h3>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Você está acessando o painel de: <strong>{userCondominio}</strong>.
                </p>
                

            </div>
        </div>
      </div>
    </>
  );
}
