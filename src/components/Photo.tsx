type Props = { src: string; alt: string; className?: string }

export default function Photo({ src, alt, className }: Props) {
  return src
    ? <img className={className} src={src} alt={alt} loading="lazy" decoding="async" />
    : <span className={`${className ?? ''} no-photo`} role="img" aria-label={alt || 'Sin foto'}>★</span>
}
