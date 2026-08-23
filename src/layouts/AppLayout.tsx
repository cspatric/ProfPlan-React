import { Outlet, useLocation } from 'react-router-dom'
import { Nav } from '@/components/Nav'

/**
 * Connects the router to Nav: the child route is passed in as children.
 *
 * The wrapper is keyed on the path so React throws the old subtree away and
 * mounts a new one, which is what lets the fade run again on every navigation
 * rather than only on the first. The bar above stays mounted and does not
 * animate: it is the part of the screen that did not change, and fading it
 * with the content is what made navigation feel like a whole-page reload.
 */
export function AppLayout() {
  const { pathname } = useLocation()

  return (
    <Nav>
      <div key={pathname} className="page-enter">
        <Outlet />
      </div>
    </Nav>
  )
}
