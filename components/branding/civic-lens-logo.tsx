import Link from 'next/link'
import Image from 'next/image'
import logo from '@/app/uyashas-logo.png'

type CivicLensLogoProps = {
  className: string
}

export function CivicLensLogo({ className }: CivicLensLogoProps) {
  return (
    <Link href="/" className={`civic-lens-logo ${className}`} aria-label="CivicLens home">
      <Image
        src={logo}
        alt="CivicLens"
        width={1536}
        height={728}
        priority
        unoptimized
        className="civic-lens-logo-image"
      />
    </Link>
  )
}
