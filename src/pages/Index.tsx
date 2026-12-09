export default function Index() {
  // Usa a base do Vite (import.meta.env.BASE_URL) para funcionar tanto no
  // preview local quanto no GitHub Pages (/Smart/).
  const src = `${import.meta.env.BASE_URL}smart-tec.html`;
  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      <iframe
        src={src}
        title="Smart Tec - Orçamentos e OS"
        className="w-full h-screen border-0"
      />
    </div>
  )
}