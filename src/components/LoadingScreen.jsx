export default function LoadingScreen({ round, total }) {
  const messages = [
    'Consultando los archivos secretos...',
    'Interrogando a los sospechosos...',
    'Descifrando el expediente...',
    'Buscando en los registros históricos...',
    'Preparando la trampa mental...',
  ]
  const msg = messages[(round - 1) % messages.length]

  return (
    <div className="screen loading-screen">
      <div className="loading-round">Ronda {round} / {total}</div>
      <div className="loading-spinner">
        <div className="spinner-ring" />
        <div className="spinner-ring delay1" />
        <div className="spinner-ring delay2" />
      </div>
      <p className="loading-message">{msg}</p>
    </div>
  )
}