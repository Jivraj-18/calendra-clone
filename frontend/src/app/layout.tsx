import './globals.css'

export const metadata = {
  title: 'Google Calendar Clone',
  description: 'A high-fidelity Google Calendar clone built with Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="h-full bg-white">{children}</body>
    </html>
  )
}
