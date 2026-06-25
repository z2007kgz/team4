import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'

import { router } from './router/router'

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        richColors
        theme="dark"
        toastOptions={{
          style: {
            background: 'rgba(24,24,27,0.85)',
            border: '1px solid rgba(255,255,255,0.10)',
            backdropFilter: 'blur(14px)',
            color: 'rgba(244,244,245,1)',
          },
        }}
      />
    </>
  )
}
