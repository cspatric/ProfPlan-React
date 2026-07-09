import { Outlet } from 'react-router-dom'
import { Nav } from '@/components/Nav'

/** Connects the router to Nav: the child route is passed in as children. */
export function AppLayout() {
  return (
    <Nav>
      <Outlet />
    </Nav>
  )
}
