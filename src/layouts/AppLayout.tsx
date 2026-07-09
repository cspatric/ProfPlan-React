import { Outlet } from 'react-router-dom'
import { Nav } from '@/components/Nav'

/** Liga o router ao Nav: a rota filha entra como children. */
export function AppLayout() {
  return (
    <Nav>
      <Outlet />
    </Nav>
  )
}
