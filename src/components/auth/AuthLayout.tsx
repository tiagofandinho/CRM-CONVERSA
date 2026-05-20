import type { ReactNode } from 'react'

const CHECK_ICON = (
  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

interface AuthLayoutProps {
  children: ReactNode
  brandTitle: string
  brandDescription: string
  brandHighlights?: string[]
}

export function AuthLayout({ children, brandTitle, brandDescription, brandHighlights }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-[40%] flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">{children}</div>
      </div>

      <div className="hidden lg:flex lg:w-[60%] bg-gradient-to-br from-[#155B9C] to-[#2AA876] items-center justify-center p-12">
        <div className="max-w-lg text-white">
          <h2 className="text-4xl font-bold mb-4">{brandTitle}</h2>
          <p className="text-xl text-blue-100 leading-relaxed mb-8">{brandDescription}</p>
          {brandHighlights && (
            <div className="space-y-4 text-sm">
              {brandHighlights.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    {CHECK_ICON}
                  </div>
                  <span className="text-blue-100">{item}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
