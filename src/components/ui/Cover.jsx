export default function Cover({ src, alt = 'Book cover', className = '' }) {
  return (
    <div
      className={`rounded-lg bg-zinc-800 bg-cover bg-center ${className}`}
      style={{
        backgroundImage: src ? `url(${src})` : 'linear-gradient(135deg, #1f2937, #0f172a)',
      }}
      role="img"
      aria-label={alt}
    />
  )
}

