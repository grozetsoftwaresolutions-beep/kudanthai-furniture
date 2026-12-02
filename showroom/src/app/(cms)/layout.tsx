import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import type { ServerFunctionClient } from 'payload'
import '@payloadcms/next/css'
import '../brand-fonts'
import '../brand.css'
import './admin.css'
import config from '@payload-config'
import { importMap } from './admin/importMap'
export default function Layout({ children }: { children: React.ReactNode }) {
  const serverFunction: ServerFunctionClient = async (args) => {
    'use server'
    return handleServerFunctions({ ...args, config, importMap })
  }
  return (
    <RootLayout
      config={config}
      importMap={importMap}
      serverFunction={serverFunction}
      htmlProps={{ className: 'showroom-admin' }}
    >
      {children}
    </RootLayout>
  )
}
