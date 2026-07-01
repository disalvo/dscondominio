import { useSearchParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import ResetPasswordView from "../../components/ResetPassword/ResetPasswordView";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  return (
    <>
      <PageMeta
        title="Redefinir Senha | DSCondomínio"
        description="Redefina sua senha de acesso ao sistema"
      />
      <AuthLayout>
        <ResetPasswordView token={token} />
      </AuthLayout>
    </>
  );
}