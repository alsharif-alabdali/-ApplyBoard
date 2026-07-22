import { useState } from 'react'
import { getFaviconUrl } from '../../lib/logo'
import { initialsFor } from '../../lib/stats'

interface CompanyAvatarProps {
  company: string
  accentColor: string
  size?: number
}

export function CompanyAvatar({ company, accentColor, size = 36 }: CompanyAvatarProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
        style={{ backgroundColor: accentColor, width: size, height: size }}
      >
        {initialsFor(company)}
      </div>
    )
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-xl bg-surface p-1.5 ring-1 ring-line"
      style={{ width: size, height: size }}
    >
      <img
        src={getFaviconUrl(company)}
        alt=""
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </div>
  )
}
