import { useEffect } from "react"
import { useNavigate } from "react-router"
import { navItems } from "../../config/menu"

export default function DisabledRouteGuard({ children, path }: { children: React.ReactNode; path: string }) {
  const navigate = useNavigate()
  const item = navItems.find((n) => n.path === path)

  useEffect(() => {
    if (item?.disabled) {
      navigate("/", { replace: true })
    }
  }, [navigate, item])

  return <>{item?.disabled ? null : children}</>
}
