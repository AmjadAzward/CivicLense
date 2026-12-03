// import Link from 'next/link'
// import { Landmark } from 'lucide-react'

// type CivicLensLogoProps = {
//   className: string
// }

// export function CivicLensLogo({ className }: CivicLensLogoProps) {
//   return (
//     <Link href="/" className={`civic-lens-logo ${className}`} aria-label="CivicLens home">
//       <span className="civic-lens-logo-mark" aria-hidden="true">
//         <Landmark size={20} strokeWidth={2.1} />
//       </span>
//       <span className="civic-lens-logo-wordmark">
//         civic<span>lens</span>
//         <small>YOUR GUIDE TO PUBLIC ACCESS</small>
//       </span>
//     </Link>
//   )
// }


import Link from 'next/link'
import Image from 'next/image'
import logo from '@/app/logo.svg'

type CivicLensLogoProps = {
  className: string
}

export function CivicLensLogo({ className }: CivicLensLogoProps) {
  return (
    <Link href="/" className={`civic-lens-logo ${className}`} aria-label="CivicLens home">
      <Image
        src={logo}
        alt="CivicLens"
        width={150}
        height={30}
        priority
        unoptimized
        style={{
          width: 'auto',
          height: '70px',
          padding: 0,
          margin: 0,
          objectFit: 'contain',
        }}
      />
    </Link>
  )
}
