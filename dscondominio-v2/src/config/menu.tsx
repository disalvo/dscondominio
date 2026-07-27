import type { JSX } from "react"
import {
  BoxCubeIcon,
  CalenderIcon,
  GridIcon,
  ListIcon,
  PageIcon,
  PieChartIcon,
  TableIcon,
  UserCircleIcon,
  DollarLineIcon,
} from "../icons"

export interface NavItem {
  name: string
  icon: JSX.Element
  path?: string
  perfis: string[]
  disabled?: boolean
  subItems?: { name: string; path: string; perfis?: string[]; new?: boolean; pro?: boolean }[]
}

const ALL = ["A", "S", "M", "Z", "P"]
const ADM = ["A"]
const ADM_SINDICO = ["A", "S"]
const ADM_SINDICO_ZELADOR = ["A", "S", "Z"]
const MORADOR_SINDICO = ["M", "S"]

export const navItems: NavItem[] = [
  {
    name: "Dashboard",
    icon: <GridIcon />,
    path: "/",
    perfis: ALL,
  },
  {
    name: "Financeiro",
    icon: <PageIcon />,
    path: "/boletos",
    perfis: MORADOR_SINDICO,
    disabled: true,
  },
{
    name: "Documentos",
    icon: <GridIcon />,
    path: "/documentos",
    perfis: ["A", "S", "M"],
  },
  {
    name: "Reservas",
    icon: <CalenderIcon />,
    path: "/reservas",
    perfis: ["A", "S", "M", "Z"],
  },
  {
    name: "Recursos",
    icon: <GridIcon />,
    path: "/recursos",
    perfis: ADM_SINDICO,
  },
  {
    name: "Ocorrências",
    icon: <ListIcon />,
    path: "/ocorrencias",
    perfis: ["A", "S", "M", "Z"],
    disabled: true,
  },
  {
    name: "Enquetes",
    icon: <PieChartIcon />,
    path: "/enquetes",
    perfis: ADM,
  },
  {
    name: "Classificados",
    icon: <BoxCubeIcon />,
    path: "/classificados",
    perfis: ["A", "S", "M"],
    disabled: true,
  },
  {
    name: "Despesas",
    icon: <TableIcon />,
    path: "/despesas",
    perfis: ADM_SINDICO,
  },
  {
    name: "Relatórios",
    icon: <PageIcon />,
    path: "/relatorios",
    perfis: ADM_SINDICO_ZELADOR,
  },
  {
    name: "Condomínios",
    icon: <GridIcon />,
    path: "/condominios",
    perfis: ADM,
  },
  {
    name: "Moradores",
    icon: <UserCircleIcon />,
    path: "/moradores",
    perfis: ADM,
  },
  {
    name: "Categorias",
    icon: <ListIcon />,
    path: "/categorias",
    perfis: ADM_SINDICO,
  },
  {
    name: "Calendário",
    icon: <CalenderIcon />,
    path: "/calendar",
    perfis: ALL,
    disabled: true,
  },
  {
    name: "Planos",
    icon: <DollarLineIcon />,
    path: "/planos",
    perfis: ADM_SINDICO,
  },
  {
    name: "Assinatura",
    icon: <DollarLineIcon />,
    path: "/assinatura",
    perfis: ADM_SINDICO,
  },
  {
    name: "Histórico de Pagamentos",
    icon: <DollarLineIcon />,
    path: "/assinatura/historico-pagamentos",
    perfis: ADM_SINDICO,
  },
  {
    name: "Perfil",
    icon: <UserCircleIcon />,
    path: "/profile",
    perfis: ALL,
  },
]

export function filterMenu(items: NavItem[], perfil: string | null): NavItem[] {
  if (!perfil) return []
  return items.filter((item) => item.perfis.includes(perfil))
}

export function hasAccess(perfil: string | null, allowedPerfis: string[]): boolean {
  return !!perfil && allowedPerfis.includes(perfil)
}
